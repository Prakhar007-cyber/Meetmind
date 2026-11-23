import { wrtc } from "./polyfills";

import {
    EndSensitivity,
    GoogleGenAI,
    Modality,
    StartSensitivity,
    type LiveServerMessage,
    type Session,
} from "@google/genai";
import { StreamClient } from "@stream-io/node-sdk";
import {
    SfuModels,
    StreamVideoClient,
    type Call,
    type StreamVideoParticipant,
} from "@stream-io/video-client";

import {
    GEMINI_INPUT_RATE,
    InputMixer,
    OutputPacer,
    base64ToInt16,
    int16ToBase64,
    resample,
    toMono,
} from "./audio";

export type StartSessionInput = {
    meetingId: string;
    agentUserId: string;
    agentName: string;
    instructions: string;
};

type SinkData = { samples: Int16Array; sampleRate: number; channelCount?: number };
type AudioSink = { stop(): void; ondata: ((data: SinkData) => void) | null };

const STREAM_API_KEY = process.env.NEXT_PUBLIC_STREAM_VIDEO_API_KEY!;
const STREAM_SECRET = process.env.STREAM_VIDEO_SECRET_KEY!;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const GEMINI_MODEL = process.env.GEMINI_LIVE_MODEL ?? "gemini-2.5-flash-native-audio-preview-09-2025";
const GEMINI_VOICE = process.env.GEMINI_VOICE; // e.g. "Puck", "Kore"; optional
// How long a pause counts as "done talking". Lower = snappier, but may cut people off mid-sentence.
const GEMINI_SILENCE_MS = Number(process.env.GEMINI_SILENCE_MS ?? 500);

const streamServer = new StreamClient(STREAM_API_KEY, STREAM_SECRET);
// The Live API is served on v1beta; the SDK's default (v1) returns 404.
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });

/**
 * One AI agent in one meeting: joins the Stream call as the agent user,
 * streams everyone's audio to Gemini Live, and plays Gemini's voice back.
 */
export class AgentSession {
    private client?: StreamVideoClient;
    private call?: Call;
    private gemini?: Session;
    private resumptionHandle?: string;
    private closed = false;
    private geminiReady = false; // true once a Gemini session has connected
    private lastSpeechAt = 0; // last time we sent non-silent audio to Gemini
    private awaitingReply = false;
    private sinks = new Map<string, AudioSink>();
    private unsubscribeParticipants?: () => void;
    private emptySince?: number;
    private emptyCheck?: NodeJS.Timeout;

    private readonly audioSource = new wrtc.nonstandard.RTCAudioSource();
    private readonly pacer = new OutputPacer(this.audioSource);
    private readonly mixer = new InputMixer((chunk) => this.sendToGemini(chunk));

    constructor(
        private readonly input: StartSessionInput,
        private readonly onEnded: () => void,
    ) {}

    private log(...args: unknown[]) {
        console.log(`[agent ${this.input.meetingId}]`, ...args);
    }

    async start() {
        const { meetingId, agentUserId, agentName } = this.input;

        await streamServer.upsertUsers([{ id: agentUserId, name: agentName, role: "user" }]);
        const token = streamServer.generateUserToken({
            user_id: agentUserId,
            validity_in_seconds: 60 * 60 * 6,
        });

        await this.connectGemini();

        this.client = new StreamVideoClient({
            apiKey: STREAM_API_KEY,
            user: { id: agentUserId, name: agentName },
            token,
        });
        this.call = this.client.call("default", meetingId);
        // No camera/mic on a server. Marking them disabled before join stops Stream
        // from applying "camera/mic on by default" and calling getUserMedia.
        await this.call.camera.disable().catch(() => {});
        await this.call.microphone.disable().catch(() => {});
        await this.call.join();
        this.log("joined call");

        const track = this.audioSource.createTrack();
        await this.call.publish(
            new wrtc.MediaStream([track]) as unknown as MediaStream,
            SfuModels.TrackType.AUDIO,
        );
        this.pacer.start();
        this.mixer.start();

        const sub = this.call.state.participants$.subscribe((participants) =>
            this.syncSinks(participants),
        );
        this.unsubscribeParticipants = () => sub.unsubscribe();

        this.call.on("call.ended", () => {
            this.log("call ended");
            void this.stop();
        });

        // Leave if the agent has been alone for 30s.
        this.emptyCheck = setInterval(() => {
            const others = this.call?.state.remoteParticipants.length ?? 0;
            if (others > 0) {
                this.emptySince = undefined;
            } else {
                this.emptySince ??= Date.now();
                if (Date.now() - this.emptySince > 30_000) {
                    this.log("alone in call, leaving");
                    void this.stop();
                }
            }
        }, 5_000);
    }

    private async connectGemini() {
        this.gemini = await ai.live.connect({
            model: GEMINI_MODEL,
            config: {
                responseModalities: [Modality.AUDIO],
                systemInstruction: this.input.instructions,
                ...(GEMINI_VOICE && {
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_VOICE } } },
                }),
                realtimeInputConfig: {
                    automaticActivityDetection: {
                        startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_HIGH,
                        endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_HIGH,
                        prefixPaddingMs: 100,
                        silenceDurationMs: GEMINI_SILENCE_MS,
                    },
                },
                // Lets sessions run past Gemini's per-connection limits.
                sessionResumption: { handle: this.resumptionHandle },
                contextWindowCompression: { slidingWindow: {} },
            },
            callbacks: {
                onopen: () => this.log("gemini connected"),
                onmessage: (msg) => this.onGeminiMessage(msg),
                onerror: (e) => this.log("gemini error", e.message),
                onclose: (e) => {
                    this.log("gemini closed", e.code, e.reason);
                    // Only auto-reconnect a session that was working; initial failures surface via start().
                    if (!this.closed && this.geminiReady) void this.reconnectGemini();
                },
            },
        });
        this.geminiReady = true;
    }

    private async reconnectGemini() {
        this.gemini = undefined;
        for (let attempt = 1; attempt <= 5 && !this.closed; attempt++) {
            try {
                await new Promise((r) => setTimeout(r, 500 * attempt));
                await this.connectGemini();
                return;
            } catch (err) {
                this.log(`gemini reconnect attempt ${attempt} failed`, err);
            }
        }
        if (!this.closed) {
            this.log("giving up on gemini");
            void this.stop();
        }
    }

    private onGeminiMessage(msg: LiveServerMessage) {
        if (msg.sessionResumptionUpdate?.resumable && msg.sessionResumptionUpdate.newHandle) {
            this.resumptionHandle = msg.sessionResumptionUpdate.newHandle;
        }
        const content = msg.serverContent;
        if (!content) return;
        if (content.interrupted) {
            this.pacer.clear();
            return;
        }
        for (const part of content.modelTurn?.parts ?? []) {
            const data = part.inlineData;
            if (data?.data && data.mimeType?.startsWith("audio/pcm")) {
                if (this.awaitingReply) {
                    this.awaitingReply = false;
                    this.log(`reply latency ${Date.now() - this.lastSpeechAt}ms (end of speech -> first audio)`);
                }
                this.pacer.enqueue(base64ToInt16(data.data));
            }
        }
    }

    private sendToGemini(chunk: Int16Array) {
        if (!this.gemini || this.closed) return;
        // Track when someone was last actually speaking, for the latency log.
        let energy = 0;
        for (let i = 0; i < chunk.length; i++) energy += chunk[i] * chunk[i];
        if (Math.sqrt(energy / chunk.length) > 500) {
            this.lastSpeechAt = Date.now();
            this.awaitingReply = true;
        }
        try {
            this.gemini.sendRealtimeInput({
                audio: { data: int16ToBase64(chunk), mimeType: `audio/pcm;rate=${GEMINI_INPUT_RATE}` },
            });
        } catch {
            // Socket is closing; reconnect logic handles it.
        }
    }

    /** Attach an audio sink to every remote participant's audio track. */
    private syncSinks(participants: StreamVideoParticipant[]) {
        const seen = new Set<string>();
        for (const p of participants) {
            if (p.isLocalParticipant || p.userId === this.input.agentUserId) continue;
            const track = p.audioStream?.getAudioTracks()[0];
            if (!track) continue;
            const key = `${p.sessionId}:${track.id}`;
            seen.add(key);
            if (this.sinks.has(key)) continue;

            const sink = new wrtc.nonstandard.RTCAudioSink(
                track as unknown as ConstructorParameters<typeof wrtc.nonstandard.RTCAudioSink>[0],
            ) as unknown as AudioSink;
            sink.ondata = ({ samples, sampleRate, channelCount }) => {
                const mono = toMono(samples, channelCount ?? 1);
                this.mixer.push(key, resample(mono, sampleRate, GEMINI_INPUT_RATE));
            };
            this.sinks.set(key, sink);
            this.log("listening to", p.name || p.userId);
        }
        for (const [key, sink] of this.sinks) {
            if (!seen.has(key)) {
                sink.stop();
                this.sinks.delete(key);
                this.mixer.remove(key);
            }
        }
    }

    async stop() {
        if (this.closed) return;
        this.closed = true;
        clearInterval(this.emptyCheck);
        this.unsubscribeParticipants?.();
        for (const sink of this.sinks.values()) sink.stop();
        this.sinks.clear();
        this.mixer.stop();
        this.pacer.stop();
        try {
            this.gemini?.close();
        } catch {}
        try {
            await this.call?.leave();
        } catch {}
        try {
            await this.client?.disconnectUser();
        } catch {}
        this.log("stopped");
        this.onEnded();
    }
}
