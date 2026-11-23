// Must be imported before @stream-io/video-client.
// Gives Node the browser WebRTC globals the Stream client expects.
import wrtc from "@roamhq/wrtc";

const g = globalThis as Record<string, unknown>;

// Every WebRTC class wrtc provides (RTCPeerConnection, MediaStream,
// RTCPeerConnectionIceErrorEvent, ...). The Stream client uses some of them
// in `instanceof` checks, so a missing one crashes at runtime.
for (const [name, value] of Object.entries(wrtc)) {
    if (name === "nonstandard" || name === "getUserMedia" || name === "mediaDevices") continue;
    g[name] ??= value;
}

export { wrtc };
