import JSONL from "jsonl-parse-stringify"
import { NonRetriableError } from "inngest";
import { inngest } from "@/inngest/client";
import { StreamTranscriptItem } from "@/modules/meetings/types";
import { and, eq, inArray } from "drizzle-orm";
import { actionItems, agents, meetings, user } from "@/db/schema";
import { db } from "@/db";
import { GoogleGenAI, Type, type Content } from "@google/genai";
import { streamChat } from "@/lib/stream-chat";
import { generateAvatarUri } from "@/lib/avatar";

const SUMMARIZER_PROMPT = `You are an expert summarizer. You write readable, concise, simple content. You are given a transcript of a meeting and you need to summarize it.

Use the following markdown structure for every output:

### Overview
Provide a detailed, engaging summary of the session's content. Focus on major features, user workflows, and any key takeaways. Write in a narrative style, using full sentences. Highlight unique or powerful aspects of the product, platform, or discussion.

### Notes
Break down key content into thematic sections with timestamp ranges. Each section should summarize key points, actions, or demos in bullet format.

Example:
#### Section Name
- Main point or demo shown here
- Another key insight or interaction
- Follow-up tool or explanation provided

#### Next Section
- Feature X automatically does Y
- Mention of integration with Z`.trim();

// Models available on the current key (gemini-2.5-* are closed to new keys,
// Pro models need billing). Google often returns 503 "high demand", so we
// rotate through these.
const SUMMARIZER_MODELS = ["gemini-3.6-flash", "gemini-3.8-flash", "gemini-3.5-flash"];
const SUMMARIZER_MAX_ROUNDS = 3;

const genai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { apiVersion: "v1beta" },
});

const generateSummary = async (model: string, transcript: string) => {
  try {
    const response = await genai.models.generateContent({
      model,
      contents: "summarize the following transcript: " + transcript,
      config: { systemInstruction: SUMMARIZER_PROMPT },
    });
    if (!response.text) throw new Error("Gemini returned an empty summary");
    return response.text;
  } catch (err) {
    // Non-retriable: otherwise Inngest retries this same model (with backoff)
    // before we get the chance to move on to the next one.
    throw new NonRetriableError(`${model} failed to summarize`, { cause: err });
  }
};

export const meetingsProcessing = inngest.createFunction(
  // Inngest v4: triggers go in the options object, not as a second argument.
  {
    id: "meetings/processing",
    triggers: { event: "meetings/processing" },
    // Runs once the function has given up for good.
    onFailure: async ({ event, step }) => {
      const { meetingId } = event.data.event.data;
      await step.run("mark-failed", async () => {
        await db
          .update(meetings)
          .set({ status: "failed" })
          // Never overwrite a summary that another run managed to save.
          .where(and(eq(meetings.id, meetingId), eq(meetings.status, "processing")));
      });
    },
  },
  async ({ event, step }) => {
    const response = await step.run("fetch-transcript", async () => {
      return fetch(event.data.transcriptUrl).then((res) => res.text())
    });

    const transcript = await step.run("parse-transcript", async () => {
      return JSONL.parse<StreamTranscriptItem>(response);
    });

    const transcriptWithSpeaker = await step.run("add-speakers", async () => {
      const speakerIds = [
        ...new Set(transcript.map((item) => item.speaker_id))
      ];

      const userSpeakers = await db
        .select()
        .from(user)
        .where(inArray(user.id, speakerIds))
        .then((users) =>
          users.map((user) => ({
            ...user,
          }))
        );

      const agentSpeakers = await db
        .select()
        .from(agents)
        .where(inArray(agents.id, speakerIds))
        .then((agents) =>
          agents.map((agent) => ({
            ...agent,
          }))
        );

      const speakers = [...userSpeakers, ...agentSpeakers];

      return transcript.map((item) => {
        const speaker = speakers.find(
          (speaker) => speaker.id === item.speaker_id
        );

        if (!speaker) {
          return {
            ...item,
            user: {
              name: "Unknown",
            },
          };
        }

        return {
          ...item,
          user: {
            name: speaker.name,
          },
        }
      })
    })

    // Stream produces an empty transcript when nobody spoke (or the call was very
    // short). Don't ask Gemini to summarize nothing: it replies "you forgot the transcript".
    if (transcriptWithSpeaker.length === 0) {
      await step.run("save-empty-summary", async () => {
        await db
          .update(meetings)
          .set({
            summary: "No conversation was transcribed in this meeting, so there is nothing to summarize.",
            status: "completed",
          })
          .where(eq(meetings.id, event.data.meetingId))
      })
      return;
    }

    const transcriptJson = JSON.stringify(transcriptWithSpeaker);
    let summary: string | undefined;
    let lastError: unknown;
    for (let round = 0; round < SUMMARIZER_MAX_ROUNDS && !summary; round++) {
      // Every model failed once (usually Gemini 503 "high demand"): wait before the next round.
      if (round > 0) await step.sleep(`summarizer-round-wait-${round}`, "20s");

      for (const model of SUMMARIZER_MODELS) {
        try {
          // Inngest saves each step's result by ID, errors included, so every attempt needs its own ID.
          summary = await step.run(`summarizer-${round}-${model}`, () =>
            generateSummary(model, transcriptJson)
          );
          break;
        } catch (err) {
          lastError = err;
        }
      }
    }
    if (!summary) {
      throw new NonRetriableError("All summarizer models failed", { cause: lastError });
    }

    await step.run("save-summary", async () => {
      await db
        .update(meetings)
        .set({
          summary,
          status: "completed"
        })
        .where(eq(meetings.id, event.data.meetingId))
    })

    // Feature: AI action items. Extracted by a separate function so a Gemini
    // failure there can never block the summary.
    await step.sendEvent("request-action-items", {
      name: "meetings/action-items",
      data: { meetingId: event.data.meetingId },
    });
  },
)

// ---------------------------------------------------------------------------
// "Ask AI" chat: answers questions about a completed meeting, as the agent.
// ---------------------------------------------------------------------------

const buildChatInstructions = (summary: string, agentInstructions: string) => `
You are an AI assistant helping the user revisit a recently completed meeting.
Below is a summary of the meeting, generated from the transcript:

${summary}

The following are your original instructions from the live meeting assistant. Please continue to follow these behavioral guidelines as you assist the user:

${agentInstructions}

The user may ask questions about the meeting, request clarifications, or ask for follow-up actions.
Always base your responses on the meeting summary above.

You also have access to the recent conversation history between you and the user. Use the context of previous messages to provide relevant, coherent, and helpful responses. If the user's question refers to something discussed earlier, make sure to take that into account and maintain continuity in the conversation.

If the summary does not contain enough information to answer a question, politely let the user know.

Be concise, helpful, and focus on providing accurate information from the meeting and the ongoing conversation.
`.trim();

export const meetingsChatReply = inngest.createFunction(
  { id: "meetings/chat-reply", triggers: { event: "meetings/chat-reply" } },
  async ({ event, step }) => {
    const context = await step.run("load-meeting", async () => {
      const [meeting] = await db
        .select()
        .from(meetings)
        .where(eq(meetings.id, event.data.meetingId));
      if (!meeting) throw new Error("Meeting not found");

      const [agent] = await db.select().from(agents).where(eq(agents.id, meeting.agentId));
      if (!agent) throw new Error("Agent not found");

      return {
        meetingId: meeting.id,
        summary: meeting.summary ?? "",
        agentId: agent.id,
        agentName: agent.name,
        agentInstructions: agent.instructions,
      };
    });

    // Last few messages of the chat (the user's new question is the newest one).
    const history = await step.run("load-history", async () => {
      const channel = streamChat.chat.channel("messaging", context.meetingId);
      const state = await channel.getOrCreate({
        data: { created_by_id: context.agentId },
        // state: true is required, otherwise no messages are returned
        state: true,
        messages: { limit: 10 },
      });

      const contents: Content[] = state.messages
        .filter((message) => message.text && message.text.trim() !== "")
        .map((message) => ({
          role: message.user?.id === context.agentId ? "model" : "user",
          parts: [{ text: message.text }],
        }));

      // Gemini expects the conversation to start with the user.
      while (contents.length > 0 && contents[0].role === "model") contents.shift();
      return contents;
    });

    if (history.length === 0) return;

    const reply = await step.run("generate-reply", async () => {
      // Try each model in turn; Gemini often answers 503 "high demand".
      // If all fail, the step throws and Inngest retries it with backoff.
      let lastError: unknown;
      for (const model of SUMMARIZER_MODELS) {
        try {
          const response = await genai.models.generateContent({
            model,
            contents: history,
            config: {
              systemInstruction: buildChatInstructions(context.summary, context.agentInstructions),
            },
          });
          if (response.text) return response.text;
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError ?? new Error("Gemini returned an empty reply");
    });

    await step.run("send-reply", async () => {
      const image = generateAvatarUri({ seed: context.agentName, variant: "botttsNeutral" });

      await streamChat.upsertUsers([
        { id: context.agentId, name: context.agentName, role: "user", image },
      ]);

      await streamChat.chat.channel("messaging", context.meetingId).sendMessage({
        message: { text: reply, user_id: context.agentId },
      });
    });
  },
);

// ---------------------------------------------------------------------------
// Action items: follow-up tasks extracted from a completed meeting.
// Triggered after the summary is saved, or from the "Generate" button.
// ---------------------------------------------------------------------------

const ACTION_ITEMS_PROMPT = `You extract action items from a meeting.
An action item is a concrete follow-up task someone agreed to do or should do next
(e.g. "Send the budget draft to Rahul by Friday", "Practice 10 algebra problems").
Rules:
- Only include tasks that are actually supported by the meeting content.
- Write each item as one short imperative sentence (max ~15 words).
- Return at most 10 items. Return an empty list if there are no real action items.`;

export const meetingsActionItems = inngest.createFunction(
  { id: "meetings/action-items", triggers: { event: "meetings/action-items" } },
  async ({ event, step }) => {
    const meeting = await step.run("load-meeting", async () => {
      const [existing] = await db
        .select({
          id: meetings.id,
          userId: meetings.userId,
          summary: meetings.summary,
          transcriptUrl: meetings.transcriptUrl,
        })
        .from(meetings)
        .where(eq(meetings.id, event.data.meetingId));
      if (!existing) throw new Error("Meeting not found");
      return existing;
    });

    const transcriptText = await step.run("load-transcript", async () => {
      if (!meeting.transcriptUrl) return "";
      const text = await fetch(meeting.transcriptUrl).then((res) => res.text());
      return JSONL.parse<StreamTranscriptItem>(text)
        .map((item) => item.text)
        .join("\n")
        .slice(0, 30_000);
    });

    // Nothing was said: nothing to extract (same rule as the summary).
    if (!transcriptText.trim()) return { count: 0 };

    const items = await step.run("extract-action-items", async () => {
      // Rotate models on Gemini's frequent 503s; if all fail, Inngest retries the step.
      let lastError: unknown;
      for (const model of SUMMARIZER_MODELS) {
        try {
          const response = await genai.models.generateContent({
            model,
            contents: `Meeting summary:\n${meeting.summary ?? ""}\n\nTranscript:\n${transcriptText}`,
            config: {
              systemInstruction: ACTION_ITEMS_PROMPT,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { text: { type: Type.STRING } },
                  required: ["text"],
                },
              },
            },
          });
          const parsed = JSON.parse(response.text ?? "[]") as { text: string }[];
          return parsed
            .map((item) => item.text?.trim())
            .filter((text): text is string => !!text)
            .slice(0, 10);
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError ?? new Error("Gemini returned no action items");
    });

    await step.run("save-action-items", async () => {
      // Regenerating replaces the previous list.
      await db.delete(actionItems).where(eq(actionItems.meetingId, meeting.id));
      if (items.length > 0) {
        await db.insert(actionItems).values(
          items.map((text) => ({ meetingId: meeting.id, userId: meeting.userId, text })),
        );
      }
    });

    return { count: items.length };
  },
);
