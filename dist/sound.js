import { POP_DURATION, POP_VOLUME } from "./settings.js";
let context = null;
let pops = [];
export function initAudio() {
    if (context) {
        if (context.state === "suspended") {
            void context.resume();
        }
        return;
    }
    try {
        const audio = new AudioContext();
        pops = [760, 880, 1000].map((frequency) => buildPop(audio, frequency));
        context = audio;
    }
    catch {
        context = null;
        pops = [];
    }
}
function buildPop(ctx, baseFrequency) {
    const count = Math.floor(ctx.sampleRate * POP_DURATION);
    const buffer = ctx.createBuffer(1, count, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let phase = 0;
    for (let i = 0; i < count; i++) {
        const t = i / ctx.sampleRate;
        const envelope = Math.exp(-t * 42);
        const frequency = 140 + baseFrequency * Math.exp(-t * 22);
        phase += (2 * Math.PI * frequency) / ctx.sampleRate;
        let value = Math.sin(phase) * envelope * 0.8;
        if (t < 0.006) {
            value += (Math.random() * 2 - 1) * (1 - t / 0.006) * 0.35;
        }
        samples[i] = Math.max(-1, Math.min(1, value)) * POP_VOLUME;
    }
    return buffer;
}
export function playPop() {
    if (!context || pops.length === 0) {
        return;
    }
    try {
        const source = context.createBufferSource();
        source.buffer = pops[Math.floor(Math.random() * pops.length)];
        source.connect(context.destination);
        source.start();
    }
    catch {
        // Audio is optional; a failure here must not interrupt the loop.
    }
}
export function setAudioPaused(paused) {
    if (!context) {
        return;
    }
    if (paused && context.state === "running") {
        void context.suspend();
    }
    else if (!paused && context.state === "suspended") {
        void context.resume();
    }
}
