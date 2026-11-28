import { Bubble } from "./bubble.js";
import { Burst, drawBursts, updateBursts } from "./effects.js";
import { createMenu } from "./menu.js";
import { updateBubbles } from "./physics.js";
import { css } from "./pixelart.js";
import { BACKGROUND, DEFAULT_SPEED_INDEX, FPS, HEIGHT, MAX_BUBBLES, MAX_FRAME_STEP, POINTS_PER_CLICK, SPAWN_FRAMES, SPEED_PRESETS, VIEW_HEIGHT, VIEW_WIDTH, WIDTH, } from "./settings.js";
import { initAudio, playPop, setAudioPaused } from "./sound.js";
const SPEED_KEY = "gravity-bubble-speed";
function getContext(canvas) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
        throw new Error("Canvas 2D is not available");
    }
    return ctx;
}
const canvas = document.getElementById("canvas");
const ctx = getContext(canvas);
ctx.imageSmoothingEnabled = false;
const bubbles = [];
const bursts = [];
let state = "menu";
let score = 0;
let spawnTimer = 0;
let lastFrame = 0;
let pointer = null;
function loadSpeedIndex() {
    try {
        const raw = localStorage.getItem(SPEED_KEY);
        if (raw !== null) {
            const saved = Number(raw);
            if (SPEED_PRESETS[saved]) {
                return saved;
            }
        }
    }
    catch {
        // Storage may be disabled; fall back to the default speed.
    }
    return DEFAULT_SPEED_INDEX;
}
let speedIndex = loadSpeedIndex();
function speedFactor() {
    return SPEED_PRESETS[speedIndex].factor;
}
function updateSpeedLabels() {
    const preset = SPEED_PRESETS[speedIndex];
    menu.setSpeed(`${preset.name} ${preset.factor}x`);
}
function setState(next) {
    if (state === next) {
        return;
    }
    state = next;
    menu.show(next);
    setAudioPaused(next === "paused");
}
function start() {
    initAudio();
    bubbles.length = 0;
    bursts.length = 0;
    score = 0;
    spawnTimer = 0;
    pointer = null;
    menu.setScore(score);
    setState("playing");
}
function cycleSpeed() {
    const previous = speedFactor();
    speedIndex = (speedIndex + 1) % SPEED_PRESETS.length;
    for (const bubble of bubbles) {
        bubble.vy *= speedFactor() / previous;
    }
    updateSpeedLabels();
    try {
        localStorage.setItem(SPEED_KEY, String(speedIndex));
    }
    catch {
        // Losing the saved speed is harmless.
    }
}
const menu = createMenu({
    start,
    restart: start,
    pause: () => setState("paused"),
    resume: () => setState("playing"),
    home: () => setState("menu"),
    cycleSpeed,
});
function eventToPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((event.clientX - rect.left) / rect.width) * WIDTH,
        y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
    };
}
function popAt(point) {
    for (let i = 0; i < bubbles.length; i++) {
        const bubble = bubbles[i];
        if (bubble.clicked(point.x, point.y)) {
            bubbles.splice(i, 1);
            bursts.push(new Burst(bubble));
            playPop();
            score += POINTS_PER_CLICK;
            menu.setScore(score);
            return;
        }
    }
}
canvas.addEventListener("pointermove", (event) => {
    pointer = eventToPoint(event);
});
canvas.addEventListener("pointerleave", () => {
    pointer = null;
});
canvas.addEventListener("pointerdown", (event) => {
    if (state !== "playing") {
        return;
    }
    event.preventDefault();
    pointer = eventToPoint(event);
    popAt(pointer);
});
window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
        return;
    }
    if (state === "playing") {
        setState("paused");
    }
    else if (state === "paused") {
        setState("playing");
    }
});
document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") {
        setState("paused");
    }
});
function render() {
    ctx.fillStyle = css(BACKGROUND);
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    for (const bubble of bubbles) {
        bubble.draw(ctx, state === "playing" ? pointer : null);
    }
    drawBursts(ctx, bursts);
}
function frame(now) {
    const elapsed = lastFrame === 0 ? 1000 / FPS : now - lastFrame;
    lastFrame = now;
    const dt = Math.max(0, Math.min((elapsed * FPS) / 1000, MAX_FRAME_STEP));
    if (state === "playing" && dt > 0) {
        spawnTimer += dt;
        if (spawnTimer >= SPAWN_FRAMES) {
            spawnTimer -= SPAWN_FRAMES;
            if (bubbles.length < MAX_BUBBLES) {
                bubbles.push(new Bubble(speedFactor()));
            }
        }
        updateBubbles(bubbles, dt, speedFactor());
        for (let i = bubbles.length - 1; i >= 0; i--) {
            const bubble = bubbles[i];
            if (bubble.offscreen()) {
                bubbles.splice(i, 1);
            }
            else {
                bubble.update(dt);
            }
        }
        updateBursts(bursts, dt);
    }
    render();
    requestAnimationFrame(frame);
}
menu.setScore(score);
updateSpeedLabels();
menu.show(state);
requestAnimationFrame(frame);
