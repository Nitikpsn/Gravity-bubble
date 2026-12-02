import { Bubble } from "./bubble.js";
import { Burst, drawBursts, updateBursts } from "./effects.js";
import { createMenu } from "./menu.js";
import { updateBubbles } from "./physics.js";
import { css } from "./pixelart.js";
import { BACKGROUND, DEFAULT_SPEED_INDEX, FPS, HEIGHT, MAX_BUBBLES, MAX_BURSTS, MAX_FRAME_STEP, MAX_HEALTH, MISSES_PER_HEALTH, POINTS_PER_CLICK, SPAWN_FRAMES, SPEED_PRESETS, VIEW_HEIGHT, VIEW_WIDTH, WIDTH, } from "./settings.js";
import { initAudio, playPop, setAudioPaused, startMusic, stopMusic } from "./sound.js";
const SPEED_KEY = "gravity-bubble-speed";
const STEP_MS = 1000 / FPS;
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
let health = MAX_HEALTH;
let misses = 0;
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
    if (next === "playing") {
        startMusic();
    }
    else if (next === "menu" || next === "gameover") {
        stopMusic();
    }
    setAudioPaused(next === "paused");
}
function start() {
    initAudio();
    bubbles.length = 0;
    bursts.length = 0;
    score = 0;
    health = MAX_HEALTH;
    misses = 0;
    spawnTimer = 0;
    pointer = null;
    menu.setScore(score);
    menu.setHealth(health);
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
    // The rect includes the CSS border; the drawing area (clientWidth/Height)
    // is what the 300x250 canvas is scaled into. Skipping the border offsets
    // every click by a few world pixels, which is enough to miss small bubbles.
    const borderX = (rect.width - canvas.clientWidth) / 2;
    const borderY = (rect.height - canvas.clientHeight) / 2;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    return {
        x: ((event.clientX - rect.left - borderX) / width) * WIDTH,
        y: ((event.clientY - rect.top - borderY) / height) * HEIGHT,
    };
}
function popAt(point) {
    // The click belongs to the bubble it is most centred on. Taking the first
    // match let a big bubble behind a small one steal the click.
    let target = -1;
    let best = Infinity;
    for (let i = bubbles.length - 1; i >= 0; i--) {
        const bubble = bubbles[i];
        if (!bubble.clicked(point.x, point.y)) {
            continue;
        }
        const score = bubble.distanceSquared(point.x, point.y) / (bubble.radius * bubble.radius);
        if (score < best) {
            best = score;
            target = i;
        }
    }
    if (target < 0) {
        return;
    }
    const [bubble] = bubbles.splice(target, 1);
    if (bursts.length >= MAX_BURSTS) {
        bursts.shift();
    }
    bursts.push(new Burst(bubble));
    playPop();
    score += POINTS_PER_CLICK;
    menu.setScore(score);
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
        bubble.draw(ctx);
    }
    drawBursts(ctx, bursts);
}
function update(dt) {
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
            misses += 1;
            if (misses >= MISSES_PER_HEALTH) {
                misses = 0;
                health -= 1;
                menu.setHealth(health);
                if (health <= 0) {
                    setState("gameover");
                    return;
                }
            }
        }
    }
    updateBursts(bursts, dt);
}
// Fixed 60 Hz simulation steps keep collisions stable when frames are slow.
// Without this a single large dt makes bubbles tunnel through each other and
// leaves the game feeling laggy after a stutter.
let accumulator = 0;
function frame(now) {
    const elapsed = lastFrame === 0 ? STEP_MS : now - lastFrame;
    lastFrame = now;
    accumulator = Math.min(accumulator + elapsed, STEP_MS * MAX_FRAME_STEP);
    if (state === "playing") {
        while (accumulator >= STEP_MS && state === "playing") {
            update(1);
            accumulator -= STEP_MS;
        }
    }
    else {
        accumulator = 0;
    }
    render();
    requestAnimationFrame(frame);
}
menu.setScore(score);
menu.setHealth(health);
updateSpeedLabels();
menu.show(state);
requestAnimationFrame(frame);
