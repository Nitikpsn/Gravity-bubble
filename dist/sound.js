import { MUSIC_BPM, MUSIC_VOLUME, POP_DURATION, POP_VOLUME } from "./settings.js";
let context = null;
let pops = [];
let musicBuffer = null;
let musicSource = null;
let musicGain = null;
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
        musicBuffer = buildMusic(audio);
        context = audio;
    }
    catch {
        context = null;
        pops = [];
        musicBuffer = null;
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
    }
}
function noteFreq(semitone) {
    return 440 * Math.pow(2, semitone / 12);
}
function buildMusic(ctx) {
    const beat = 60 / MUSIC_BPM;
    const steps = 32;
    const stepDur = beat / 2;
    const duration = steps * stepDur;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Simple chiptune loop: [melody semitone from C5, bass semitone from C3], -100 = rest
    const melody = [
        0, -100, 3, -100, 7, -100, 3, -100,
        0, -100, 5, -100, 7, -100, 5, -100,
        -2, -100, 3, -100, 7, -100, 3, -100,
        -2, -100, 2, -100, 5, -100, 2, -100,
    ];
    const bass = [
        -24, -100, -24, -100, -24, -100, -24, -100,
        -20, -100, -20, -100, -20, -100, -20, -100,
        -26, -100, -26, -100, -26, -100, -26, -100,
        -22, -100, -22, -100, -22, -100, -22, -100,
    ];
    for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        const step = Math.floor(t / stepDur) % steps;
        const stepT = t - Math.floor(t / stepDur) * stepDur;
        let sample = 0;
        const m = melody[step];
        if (m > -100) {
            const env = Math.exp(-stepT * 6) * Math.min(1, stepT * 120);
            const freq = noteFreq(m);
            const phase = 2 * Math.PI * freq * t;
            sample += (Math.sign(Math.sin(phase)) * 0.55 + Math.sin(phase * 2) * 0.15) * env * 0.45;
        }
        const b = bass[step];
        if (b > -100) {
            const env = Math.exp(-stepT * 5) * Math.min(1, stepT * 100);
            const freq = noteFreq(b);
            const phase = 2 * Math.PI * freq * t;
            sample += (Math.sin(phase) > 0 ? 0.4 : -0.4) * env * 0.35;
        }
        // Light percussion tick on every 4th step
        if (step % 4 === 0 && stepT < 0.03) {
            sample += (Math.random() * 2 - 1) * (1 - stepT / 0.03) * 0.08;
        }
        data[i] = Math.max(-1, Math.min(1, sample)) * MUSIC_VOLUME;
    }
    return buffer;
}
export function startMusic() {
    if (!context || !musicBuffer || musicSource) {
        return;
    }
    try {
        const gain = context.createGain();
        gain.gain.value = 1;
        gain.connect(context.destination);
        const source = context.createBufferSource();
        source.buffer = musicBuffer;
        source.loop = true;
        source.connect(gain);
        source.start();
        musicSource = source;
        musicGain = gain;
    }
    catch {
        musicSource = null;
        musicGain = null;
    }
}
export function stopMusic() {
    if (!musicSource) {
        return;
    }
    try {
        musicSource.stop();
        musicSource.disconnect();
    }
    catch {
        // Source may already be stopped.
    }
    if (musicGain) {
        try {
            musicGain.disconnect();
        }
        catch {
            // Gain may already be disconnected.
        }
    }
    musicSource = null;
    musicGain = null;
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
