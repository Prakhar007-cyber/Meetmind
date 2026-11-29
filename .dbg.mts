import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { StreamClient } from "@stream-io/node-sdk";
import { GoogleGenAI } from "@google/genai";
import JSONLmod from "jsonl-parse-stringify";
const JSONL: any = (JSONLmod as any).default ?? JSONLmod;
const sql = neon(process.env.DATABASE_URL!);
const ok = (b: boolean) => (b ? "OK  " : "FAIL");
const USER = "2eGAHUsmEktGpAadPhqiTcM912k5AuVT";
const done = await sql`select id, name, transcript_url, summary is not null as has_summary from meetings where user_id = ${USER} and status = 'completed'`;
for (const d of done) {
  let lines = "no url";
  if (d.transcript_url) { const t = await fetch(d.transcript_url).then((r) => r.text()); lines = String(JSONL.parse(t).length) + " lines"; }
  console.log("INFO completed meeting:", d.name, "| transcript:", lines, "| summary:", d.has_summary ? "yes" : "no");
}
const chat = new StreamClient(process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY!, process.env.STREAM_CHAT_SECRET_KEY!);
const app = await chat.getApp();
const chatHook = app.app.event_hooks.find((h: any) => h.product === "chat" && h.enabled);
console.log(ok(!!chatHook?.event_types.includes("message.new")), "Stream chat webhook sends message.new ->", chatHook?.webhook_url);
const videoHook = app.app.event_hooks.find((h: any) => h.product === "video" && h.enabled);
console.log(ok(["call.session_started", "call.transcription_ready", "call.recording_ready", "call.session_ended"].every((e) => videoHook?.event_types.includes(e))), "Stream video webhook has the call events");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });
let gem = "all busy right now";
for (const model of ["gemini-3.6-flash", "gemini-3.8-flash", "gemini-3.5-flash"]) {
  try { await ai.models.generateContent({ model, contents: "Say OK" }); gem = model; break; } catch {}
}
console.log(ok(!gem.startsWith("all")), "Gemini text models reachable:", gem);
