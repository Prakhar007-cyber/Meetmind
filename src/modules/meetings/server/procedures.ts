import { db } from "@/db";
import { meetings, agents, actionItems } from "@/db/schema";
import { createTRPCRouter, premiumProcedure, protectedProcedure } from "@/trpc/init";
import z from "zod";
import { and, count, desc, eq, getTableColumns, ilike, sql } from "drizzle-orm";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, MIN_PAGE_SIZE } from "@/constants";
import { TRPCError } from "@trpc/server";
import { meetingsInsertSchema, meetingsUpdateSchema } from "../schema";
import { MeetingStatus } from "../types";
import { inngest } from "@/inngest/client";
import { streamVideo } from "@/lib/stream-video";
import { streamChat } from "@/lib/stream-chat";
import { generateAvatarUri } from "@/lib/avatar";
import { getTranscriptWithSpeakers } from "./transcript";

// After this long in "processing", the UI says the summary is running late.
const SUMMARY_LATE_AFTER_MS = 60_000;

export const meetingsRouter = createTRPCRouter({
    // Feature: export a meeting (summary, action items, transcript) as a Markdown file.
    export: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ input, ctx }) => {
            const [existingMeeting] = await db
                .select({
                    ...getTableColumns(meetings),
                    agentName: agents.name,
                })
                .from(meetings)
                .innerJoin(agents, eq(meetings.agentId, agents.id))
                .where(
                    and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id))
                );

            if (!existingMeeting) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
            }

            if (existingMeeting.status !== "completed") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Only completed meetings can be exported",
                });
            }

            const [items, transcript] = await Promise.all([
                db
                    .select({ text: actionItems.text, completed: actionItems.completed })
                    .from(actionItems)
                    .where(eq(actionItems.meetingId, existingMeeting.id))
                    .orderBy(actionItems.createdAt, actionItems.id),
                existingMeeting.transcriptUrl
                    ? getTranscriptWithSpeakers(existingMeeting.transcriptUrl)
                    : Promise.resolve([]),
            ]);

            const formatTimestamp = (ms: number) => {
                const totalSeconds = Math.floor(ms / 1000);
                const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
                const seconds = String(totalSeconds % 60).padStart(2, "0");
                return `${minutes}:${seconds}`;
            };

            const lines = [
                `# ${existingMeeting.name}`,
                "",
                `- **Agent:** ${existingMeeting.agentName}`,
                existingMeeting.startedAt
                    ? `- **Date:** ${existingMeeting.startedAt.toISOString().slice(0, 10)}`
                    : "",
                "",
                "## Summary",
                "",
                existingMeeting.summary ?? "_No summary available._",
                "",
                "## Action items",
                "",
                ...(items.length
                    ? items.map((item) => `- [${item.completed ? "x" : " "}] ${item.text}`)
                    : ["_No action items._"]),
                "",
                "## Transcript",
                "",
                ...(transcript.length
                    ? transcript.map(
                        (item) => `**${item.user.name}** (${formatTimestamp(item.start_ts)}): ${item.text}`
                    )
                    : ["_No transcript available._"]),
                "",
            ];

            const safeName = existingMeeting.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "meeting";

            return {
                filename: `${safeName}.md`,
                // Join lines, collapsing repeated blank lines into one.
                content: lines
                    .filter((line, index) => line !== "" || lines[index - 1] !== "")
                    .join("\n"),
            };
        }),
    getTranscript: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ input, ctx }) => {
            const [existingMeeting] = await db
                .select()
                .from(meetings)
                .where(
                    and(eq(meetings.id, input.id), eq(meetings.userId, ctx.auth.user.id))
                );

            if (!existingMeeting) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Meeting not found"
                })
            }

            if (!existingMeeting.transcriptUrl) {
                return [];
            }

            return getTranscriptWithSpeakers(existingMeeting.transcriptUrl);

        }),
    generateChatToken: protectedProcedure.mutation(async ({ ctx }) => {
        await streamChat.upsertUsers([
            {
                id: ctx.auth.user.id,
                name: ctx.auth.user.name,
                role: "admin",
                image:
                    ctx.auth.user.image ??
                    generateAvatarUri({ seed: ctx.auth.user.name, variant: "initials" }),
            },
        ]);

        return streamChat.generateUserToken({ user_id: ctx.auth.user.id });
    }),
    generateToken: protectedProcedure.mutation(async ({ ctx }) => {
        await streamVideo.upsertUsers([
            {
                id: ctx.auth.user.id,
                name: ctx.auth.user.name,
                role: "admin",
                image:
                    ctx.auth.user.image ??
                    generateAvatarUri({ seed: ctx.auth.user.name, variant: "initials" }),
            }

        ])

        const expirationTime = Math.floor(Date.now() / 1000) + 3600
        const issuedAt = Math.floor(Date.now() / 1000) - 60

        const token = streamVideo.generateUserToken({
            user_id: ctx.auth.user.id,
            exp: expirationTime,
            validity_in_seconds: issuedAt,
        })

        return token;
    }),

    remove: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const [removedMeeting] = await db
                .delete(meetings)
                .where(
                    and(
                        eq(meetings.id, input.id),
                        eq(meetings.userId, ctx.auth.user.id),
                    )
                )
                .returning();

            if (!removedMeeting) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Meeting not found",
                });
            }

            return removedMeeting;
        }),

    cancel: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            // Only a meeting that hasn't started yet can be cancelled.
            const [cancelledMeeting] = await db
                .update(meetings)
                .set({ status: "cancelled" })
                .where(
                    and(
                        eq(meetings.id, input.id),
                        eq(meetings.userId, ctx.auth.user.id),
                        eq(meetings.status, "upcoming"),
                    )
                )
                .returning();

            if (!cancelledMeeting) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Only upcoming meetings can be cancelled",
                });
            }

            return cancelledMeeting;
        }),

    retrySummary: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            // Checks and changes the status in one query, so of two simultaneous
            // clicks only one can match "failed" and start a job.
            const [retriedMeeting] = await db
                .update(meetings)
                .set({ status: "processing", processingStartedAt: new Date() })
                .where(
                    and(
                        eq(meetings.id, input.id),
                        eq(meetings.userId, ctx.auth.user.id),
                        eq(meetings.status, "failed"),
                    )
                )
                .returning();

            if (!retriedMeeting) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Only failed summaries can be retried",
                });
            }

            try {
                await inngest.send({
                    name: "meetings/processing",
                    data: {
                        meetingId: retriedMeeting.id,
                        transcriptUrl: retriedMeeting.transcriptUrl,
                    },
                });
            } catch (err) {
                console.error("Failed to queue summary retry", err);
                // No job was started: let the user try again.
                await db
                    .update(meetings)
                    .set({ status: "failed" })
                    .where(and(eq(meetings.id, retriedMeeting.id), eq(meetings.status, "processing")));
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Could not restart the summary. Please try again.",
                });
            }

            return { status: "processing" as const };
        }),

    update: protectedProcedure
        .input(meetingsUpdateSchema)
        .mutation(async ({ ctx, input }) => {
            const [updateMeeting] = await db
                .update(meetings)
                .set(input)
                .where(
                    and(
                        eq(meetings.id, input.id),
                        eq(meetings.userId, ctx.auth.user.id),
                    )
                )
                .returning();

            if (!updateMeeting) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Meeting not found",
                });
            }

            return updateMeeting;
        })
    ,

    create: premiumProcedure("meetings")
        .input(meetingsInsertSchema)
        .mutation(async ({ input, ctx }) => {
            const [createdMeeting] = await db
                .insert(meetings)
                .values({
                    ...input,
                    userId: ctx.auth.user.id,
                })
                .returning();

            const call = streamVideo.video.call("default", createdMeeting.id);
            await call.create({
                data: {
                    created_by_id: ctx.auth.user.id,
                    custom: {
                        meetingId: createdMeeting.id,
                        meetingName: createdMeeting.name
                    },
                    settings_override: {
                        transcription: {
                            language: "en",
                            mode: "auto-on",
                            closed_caption_mode: "auto-on"
                        },
                        recording: {
                            mode: "auto-on",
                            quality: "1080p"
                        },
                    },
                }
            })


            const [existingAgent] = await db
                .select()
                .from(agents)
                .where(eq(agents.id, createdMeeting.agentId));

            if (!existingAgent) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Agent not found",
                });
            }

            await streamVideo.upsertUsers([
                {
                    id: existingAgent.id,
                    name: existingAgent.name,
                    role: "user",
                    image: generateAvatarUri({
                        seed: existingAgent.name,
                        variant: "botttsNeutral",
                    }),
                },
            ]);
            return createdMeeting;
        }),

    getOne: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ input, ctx }) => {
        const [existingMeeting] = await db
            .select({
                ...getTableColumns(meetings),
                agent: agents,
                duration: sql<number>`EXTRACT(EPOCH FROM (ended_at - started_at))`.as("duration"),
            })
            .from(meetings)
            .innerJoin(agents, eq(meetings.agentId, agents.id))
            .where(and(
                eq(meetings.id, input.id),
                eq(meetings.userId, ctx.auth.user.id),

            ))

        if (!existingMeeting) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not Found" });
        }

        // Computed here so a page refresh or a wrong device clock can't affect it.
        // endedAt covers meetings from before processingStartedAt existed.
        const processingSince = existingMeeting.processingStartedAt ?? existingMeeting.endedAt;
        const isSummaryLate =
            existingMeeting.status === "processing" &&
            processingSince !== null &&
            Date.now() - processingSince.getTime() > SUMMARY_LATE_AFTER_MS;

        return { ...existingMeeting, isSummaryLate };
    }),

    getMany: protectedProcedure
        .input(z.object({
            page: z.number().default(DEFAULT_PAGE),
            pageSize: z
                .number()
                .min(MIN_PAGE_SIZE)
                .max(MAX_PAGE_SIZE)
                .default(DEFAULT_PAGE_SIZE),
            search: z.string().nullish(),
            agentId: z.string().nullish(),
            status: z
                .enum([
                    MeetingStatus.Upcoming,
                    MeetingStatus.Active,
                    MeetingStatus.Completed,
                    MeetingStatus.Processing,
                    MeetingStatus.Cancelled,
                    MeetingStatus.Failed,
                ])
                .nullish(),

        }))
        .query(async ({ ctx, input }) => {
            const { search, page, pageSize, status, agentId } = input;

            const data = await db
                .select({
                    ...getTableColumns(meetings),
                    agent: agents,
                    duration: sql<number>`EXTRACT(EPOCH FROM (ended_at - started_at))`.as("duration"),
                })
                .from(meetings)
                .innerJoin(agents, eq(meetings.agentId, agents.id))
                .where(
                    and(
                        eq(meetings.userId, ctx.auth.user.id),
                        search ? ilike(meetings.name, `%${search}%`) : undefined,
                        status ? eq(meetings.status, status) : undefined,
                        agentId ? eq(meetings.agentId, agentId) : undefined,

                    )
                )
                .orderBy(desc(meetings.createdAt), desc(meetings.id))
                .limit(pageSize)
                .offset((page - 1) * pageSize)

            const [total] = await db
                .select({ count: count() })
                .from(meetings)
                .innerJoin(agents, eq(meetings.agentId, agents.id))
                .where(
                    and(
                        eq(meetings.userId, ctx.auth.user.id),
                        search ? ilike(meetings.name, `%${search}%`) : undefined,
                        status ? eq(meetings.status, status) : undefined,
                        agentId ? eq(meetings.agentId, agentId) : undefined,
                    )
                );

            const totalPages = Math.ceil(total.count / pageSize);

            return {
                items: data,
                total: total.count,
                totalPages,
            };
        })
})