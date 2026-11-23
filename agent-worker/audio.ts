// PCM16 helpers for bridging WebRTC audio <-> Gemini Live.
// Gemini Live input: 16 kHz mono PCM16. Output: 24 kHz mono PCM16.

export const GEMINI_INPUT_RATE = 16000;
export const GEMINI_OUTPUT_RATE = 24000;

/** Downmix interleaved PCM16 to mono. */
export function toMono(samples: Int16Array, channels: number): Int16Array {
    if (channels <= 1) return samples;
    const frames = Math.floor(samples.length / channels);
    const out = new Int16Array(frames);
    for (let i = 0; i < frames; i++) {
        let sum = 0;
        for (let c = 0; c < channels; c++) sum += samples[i * channels + c];
        out[i] = sum / channels;
    }
    return out;
}

/** Resample mono PCM16 (box filter for integer downsampling, linear otherwise). */
export function resample(input: Int16Array, from: number, to: number): Int16Array {
    if (from === to) return input;
    const ratio = from / to;
    const outLength = Math.floor(input.length / ratio);
    const out = new Int16Array(outLength);
    if (Number.isInteger(ratio)) {
        for (let i = 0; i < outLength; i++) {
            let sum = 0;
            for (let j = 0; j < ratio; j++) sum += input[i * ratio + j];
            out[i] = sum / ratio;
        }
        return out;
    }
    for (let i = 0; i < outLength; i++) {
        const pos = i * ratio;
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const a = input[idx] ?? 0;
        const b = input[idx + 1] ?? a;
        out[i] = a + (b - a) * frac;
    }
    return out;
}

export function int16ToBase64(samples: Int16Array): string {
    return Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength).toString("base64");
}

export function base64ToInt16(data: string): Int16Array {
    const buf = Buffer.from(data, "base64");
    // Copy into an aligned buffer.
    const out = new Int16Array(Math.floor(buf.length / 2));
    for (let i = 0; i < out.length; i++) out[i] = buf.readInt16LE(i * 2);
    return out;
}

/**
 * Mixes several speakers' 16 kHz mono streams into one, so Gemini receives a
 * single continuous stream instead of interleaved chunks.
 */
export class InputMixer {
    private queues = new Map<string, Int16Array[]>();
    private timer?: NodeJS.Timeout;

    constructor(
        private readonly onChunk: (chunk: Int16Array) => void,
        private readonly chunkMs = 20,
    ) {}

    push(sourceId: string, samples: Int16Array) {
        const q = this.queues.get(sourceId) ?? [];
        q.push(samples);
        // Drop backlog over ~1s so a stalled source can't build latency.
        let total = q.reduce((n, s) => n + s.length, 0);
        while (total > GEMINI_INPUT_RATE && q.length > 1) total -= q.shift()!.length;
        this.queues.set(sourceId, q);
    }

    remove(sourceId: string) {
        this.queues.delete(sourceId);
    }

    start() {
        const size = (GEMINI_INPUT_RATE * this.chunkMs) / 1000;
        // Always send a chunk, silent or not. WebRTC stops delivering packets when
        // nobody talks, and Gemini detects end-of-speech from silence: if we stop
        // sending, it waits instead of replying.
        this.timer = setInterval(() => {
            const mix = new Int32Array(size);
            for (const q of this.queues.values()) {
                let filled = 0;
                while (filled < size && q.length > 0) {
                    const head = q[0];
                    const take = Math.min(size - filled, head.length);
                    for (let i = 0; i < take; i++) mix[filled + i] += head[i];
                    filled += take;
                    if (take === head.length) q.shift();
                    else q[0] = head.subarray(take);
                }
            }
            const out = new Int16Array(size);
            for (let i = 0; i < size; i++) out[i] = Math.max(-32768, Math.min(32767, mix[i]));
            this.onChunk(out);
        }, this.chunkMs);
    }

    stop() {
        clearInterval(this.timer);
        this.queues.clear();
    }
}

type AudioSourceLike = {
    onData(data: { samples: Int16Array; sampleRate: number; bitsPerSample?: number; channelCount?: number; numberOfFrames?: number }): void;
};

/**
 * Feeds Gemini's 24 kHz output into an RTCAudioSource in exact 10 ms frames,
 * paced in real time. Sends silence when idle to keep the track alive.
 */
export class OutputPacer {
    private queue: Int16Array[] = [];
    private timer?: NodeJS.Timeout;
    private nextAt = 0;
    private readonly frameSize = GEMINI_OUTPUT_RATE / 100;
    private readonly silence = new Int16Array(GEMINI_OUTPUT_RATE / 100);

    constructor(private readonly source: AudioSourceLike) {}

    enqueue(samples: Int16Array) {
        this.queue.push(samples);
    }

    /** Drop buffered speech (used when the user interrupts the agent). */
    clear() {
        this.queue = [];
    }

    start() {
        this.nextAt = Date.now();
        this.timer = setInterval(() => {
            const now = Date.now();
            // Catch up on frames due since the last tick (setInterval drifts).
            while (this.nextAt <= now) {
                this.source.onData({
                    samples: this.nextFrame(),
                    sampleRate: GEMINI_OUTPUT_RATE,
                    bitsPerSample: 16,
                    channelCount: 1,
                    numberOfFrames: this.frameSize,
                });
                this.nextAt += 10;
            }
        }, 5);
    }

    private nextFrame(): Int16Array {
        const frame = new Int16Array(this.frameSize);
        let filled = 0;
        while (filled < this.frameSize && this.queue.length > 0) {
            const head = this.queue[0];
            const take = Math.min(this.frameSize - filled, head.length);
            frame.set(head.subarray(0, take), filled);
            filled += take;
            if (take === head.length) this.queue.shift();
            else this.queue[0] = head.subarray(take);
        }
        return filled === 0 ? this.silence : frame;
    }

    stop() {
        clearInterval(this.timer);
        this.queue = [];
    }
}
