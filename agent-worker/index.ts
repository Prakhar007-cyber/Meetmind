// Gemini Live agent worker.
// A long-running process (separate from Next.js) that holds the WebRTC + Gemini
// connections for each active meeting. The webhook tells it when to join/leave.
//
// Run: npm run agent:dev
import "dotenv/config";
import "./polyfills";

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";

import { AgentSession, type StartSessionInput } from "./session";

const PORT = Number(process.env.AGENT_WORKER_PORT ?? 8787);
const SECRET = process.env.AGENT_WORKER_SECRET;

for (const key of ["GEMINI_API_KEY", "NEXT_PUBLIC_STREAM_VIDEO_API_KEY", "STREAM_VIDEO_SECRET_KEY", "AGENT_WORKER_SECRET"]) {
    if (!process.env[key]) {
        console.error(`Missing env var ${key}`);
        process.exit(1);
    }
}

const sessions = new Map<string, AgentSession>();

function authorized(req: IncomingMessage): boolean {
    const header = req.headers.authorization ?? "";
    const expected = Buffer.from(`Bearer ${SECRET}`);
    const got = Buffer.from(header);
    return got.length === expected.length && timingSafeEqual(got, expected);
}

async function readJson(req: IncomingMessage): Promise<unknown> {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function send(res: ServerResponse, status: number, body: unknown) {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
    try {
        if (req.method === "GET" && req.url === "/health") {
            return send(res, 200, { ok: true, sessions: sessions.size });
        }
        if (!authorized(req)) return send(res, 401, { error: "Unauthorized" });

        // POST /sessions  { meetingId, agentUserId, agentName, instructions }
        if (req.method === "POST" && req.url === "/sessions") {
            const body = (await readJson(req)) as Partial<StartSessionInput>;
            if (!body.meetingId || !body.agentUserId) {
                return send(res, 400, { error: "meetingId and agentUserId are required" });
            }
            if (sessions.has(body.meetingId)) return send(res, 200, { status: "already_running" });

            const input: StartSessionInput = {
                meetingId: body.meetingId,
                agentUserId: body.agentUserId,
                agentName: body.agentName ?? "AI Agent",
                instructions: body.instructions ?? "",
            };
            const session = new AgentSession(input, () => sessions.delete(input.meetingId));
            sessions.set(input.meetingId, session);

            // Respond right away so the webhook doesn't time out; join in background.
            session.start().catch((err) => {
                console.error(`[agent ${input.meetingId}] failed to start`, err);
                void session.stop();
            });
            return send(res, 202, { status: "starting" });
        }

        // DELETE /sessions/:meetingId
        const match = req.url?.match(/^\/sessions\/([^/]+)$/);
        if (req.method === "DELETE" && match) {
            const session = sessions.get(decodeURIComponent(match[1]));
            if (session) await session.stop();
            return send(res, 200, { status: "stopped" });
        }

        send(res, 404, { error: "Not found" });
    } catch (err) {
        console.error(err);
        send(res, 500, { error: "Internal error" });
    }
});

server.listen(PORT, () => console.log(`Gemini agent worker listening on :${PORT}`));

async function shutdown() {
    await Promise.all([...sessions.values()].map((s) => s.stop()));
    process.exit(0);
}
// A stray WebRTC/SDK callback error shouldn't take down every meeting's agent.
process.on("uncaughtException", (err) => console.error("[worker] uncaught exception", err));
process.on("unhandledRejection", (err) => console.error("[worker] unhandled rejection", err));

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
