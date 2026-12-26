import { gunzipSync } from "node:zlib";
import { and, eq, not } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import {
    CallSessionEndedEvent,
    CallTranscriptionReadyEvent,
    CallSessionParticipantLeftEvent,
    CallRecordingReadyEvent,
    CallSessionStartedEvent,
    MessageNewEvent,
} from "@stream-io/node-sdk";

import { db } from "@/db";
import { agents, meetings } from "@/db/schema";
import { streamVideo } from "@/lib/stream-video";
import { streamChat } from "@/lib/stream-chat";
import { inngest } from "@/inngest/client";

function verifySignatureWithSDK(body: string, signature: string): boolean {
    // Video events are signed with the video secret, chat events with the chat secret.
    return (
        streamVideo.verifyWebhook(body, signature) ||
        streamChat.verifyWebhook(body, signature)
    );
}

export async function POST(req: NextRequest) {
    const signature = req.headers.get("x-signature");
    const apiKey = req.headers.get("x-api-key");

    if (!signature || !apiKey) {
        return NextResponse.json(
            { error: "Missing signature or API key" },
            { status: 400 }
        );
    }

    // Stream gzips webhook bodies but signs the uncompressed JSON.
    const rawBody = Buffer.from(await req.arrayBuffer());
    const body = req.headers.get("content-encoding")?.includes("gzip")
        ? gunzipSync(rawBody).toString("utf8")
        : rawBody.toString("utf8");

    if (!verifySignatureWithSDK(body, signature)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }


    let payload: unknown;
    try {
        payload = JSON.parse(body) as Record<string, unknown>;
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
    }

    const eventType = (payload as Record<string, unknown>)?.type;

    if (eventType === "call.session_started") {
        const event = payload as CallSessionStartedEvent;
        const meetingId = event.call.custom?.meetingId;

        if (!meetingId) {
            return NextResponse.json({ error: "Missing meetingId" }, { status: 400 });
        }

        const [existingMeeting] = await db
            .select()
            .from(meetings)
            .where(
                and(
                    eq(meetings.id, meetingId),
                    not(eq(meetings.status, "completed")),
                    not(eq(meetings.status, "active")),
                    not(eq(meetings.status, "cancelled")),
                    not(eq(meetings.status, "processing")),
                    not(eq(meetings.status, "failed"))

                )
            );

        if (!existingMeeting) {
            return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
        }

        await db
            .update(meetings)
            .set({
                status: "active",
                startedAt: new Date(),
            })
            .where(eq(meetings.id, existingMeeting.id));

        const [existingAgent] = await db
            .select()
            .from(agents)
            .where(eq(agents.id, existingMeeting.agentId))

        if (!existingAgent) {
            return NextResponse.json({ error: "Agent not found" }, { status: 404 });
        }

        // Ask the Gemini Live agent worker (agent-worker/) to join the call.
        const workerRes = await fetch(`${process.env.AGENT_WORKER_URL}/sessions`, {
            method: "POST",
            headers: {
                "content-type": "application/json",
                authorization: `Bearer ${process.env.AGENT_WORKER_SECRET}`,
            },
            body: JSON.stringify({
                meetingId,
                agentUserId: existingAgent.id,
                agentName: existingAgent.name,
                instructions: existingAgent.instructions,
            }),
        }).catch((err) => {
            console.error("Agent worker unreachable", err);
            return null;
        });

        if (!workerRes?.ok) {
            console.error("Agent worker failed to start session", workerRes?.status);
        }
    } else if (eventType === "call.session_participant_left") {
        const event = payload as CallSessionParticipantLeftEvent;
        const meetingId = event.call_cid.split(":")[1];

        if (!meetingId) {
            return NextResponse.json({ error: "Missing meetingId" }, { status: 400 })
        }

        const call = streamVideo.video.call("default", meetingId);
        await call.end();
    } else if (eventType === "call.session_ended") {
        const event = payload as CallSessionEndedEvent;
        const meetingId = event.call.custom?.meetingId;

        if (!meetingId) {
            return NextResponse.json({ error: "Missing meetingId" }, { status: 400 })
        }

        const endedAt = new Date();

        await db
            .update(meetings)
            .set({
                status: "processing",
                endedAt,
                processingStartedAt: endedAt,
            })
            .where(and(eq(meetings.id, meetingId), eq(meetings.status, "active")));
    } else if (eventType === "call.transcription_ready") {
        const event = payload as CallTranscriptionReadyEvent;
        const meetingId = event.call_cid.split(":")[1];

        const [updatedMeeting] = await db
            .update(meetings)
            .set({
                transcriptUrl: event.call_transcription.url,
            })
            .where(eq(meetings.id, meetingId))
            .returning();

        if (!updatedMeeting) {
            return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
        }

        await inngest.send({
            name: "meetings/processing",
            data: {
                meetingId: updatedMeeting.id,
                transcriptUrl: updatedMeeting.transcriptUrl,
            },
        })
    } else if (eventType === "call.recording_ready") {
        const event = payload as CallRecordingReadyEvent;
        const meetingId = event.call_cid.split(":")[1];

        await db
            .update(meetings)
            .set({
                recordingUrl: event.call_recording.url,
            })
            .where(eq(meetings.id, meetingId))

    } else if (eventType === "message.new") {
        const event = payload as MessageNewEvent;

        const userId = event.message?.user?.id;
        const channelId = event.channel_id;
        const text = event.message?.text;

        if (!userId || !channelId || !text) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // The chat channel id is the meeting id. Only completed meetings have "Ask AI".
        const [existingMeeting] = await db
            .select()
            .from(meetings)
            .where(and(eq(meetings.id, channelId), eq(meetings.status, "completed")));

        if (!existingMeeting) {
            return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
        }

        // The agent's own replies also arrive as message.new: ignore them, or it would answer itself forever.
        if (userId !== existingMeeting.agentId) {
            // Gemini can take a while (or be busy), longer than Stream waits for a webhook
            // response, so the reply is generated by an Inngest function in the background.
            await inngest.send({
                // Same id = same event: Stream's webhook retries won't trigger a second reply.
                id: `chat-reply-${event.message.id}`,
                name: "meetings/chat-reply",
                data: {
                    meetingId: existingMeeting.id,
                    messageId: event.message.id,
                },
            });
        }
    }

    return NextResponse.json({ status: "ok" });
}