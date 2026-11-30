import "server-only";

import JSONL from "jsonl-parse-stringify";
import { inArray } from "drizzle-orm";

import { db } from "@/db";
import { agents, user } from "@/db/schema";
import { generateAvatarUri } from "@/lib/avatar";

import { StreamTranscriptItem } from "../types";

/** Downloads a Stream transcript (JSONL) and attaches each line's speaker name and avatar. */
export const getTranscriptWithSpeakers = async (transcriptUrl: string) => {
    const transcript = await fetch(transcriptUrl)
        .then((res) => res.text())
        .then((text) => JSONL.parse<StreamTranscriptItem>(text))
        .catch(() => {
            return []
        });

    const speakerIds = [
        ...new Set(transcript.map((item) => item.speaker_id))
    ]

    const userSpeakers = await db
        .select()
        .from(user)
        .where(inArray(user.id, speakerIds))
        .then((users) =>
            users.map((user) => ({
                ...user,
                image:
                    user.image ??
                    generateAvatarUri({ seed: user.name, variant: "initials" }),
            }))
        );


    const agentSpeakers = await db
        .select()
        .from(agents)
        .where(inArray(agents.id, speakerIds))
        .then((agents) =>
            agents.map((agent) => ({
                ...agent,
                image: generateAvatarUri({
                    seed: agent.name,
                    variant: "botttsNeutral",
                }),
            }))
        );

    const speakers = [...userSpeakers, ...agentSpeakers];

    const transcriptWithSpeaker = transcript.map((item) => {
        const speaker = speakers.find(
            (speaker) => speaker.id === item.speaker_id
        );

        if (!speaker) {
            return {
                ...item,
                user: {
                    name: "Unknown",
                    image: generateAvatarUri({
                        seed: "Unknown",
                        variant: "initials"
                    })
                }
            }
        }

        return {
            ...item,
            user: {
                name: speaker.name,
                image: speaker.image,
            }
        }
    })

    return transcriptWithSpeaker;
};
