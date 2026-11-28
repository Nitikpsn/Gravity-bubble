import { pixelCircle, pixelRect, toView, viewRadius } from "./pixelart.js";
import { pick, randFloat, randInt } from "./random.js";
import { BUBBLE_PALETTES, CLICK_SLOP, FACE_COLOR, HEIGHT, MAX_DRIFT, MAX_RADIUS, MAX_SPEED, MIN_RADIUS, MIN_SPEED, OUTLINE_COLOR, WIDTH, } from "./settings.js";
const BLINK_PERIOD = 260;
const BLINK_LENGTH = 8;
// A bubble body never changes after spawning. Caching one small sprite per
// size/colour keeps the render loop to a single drawImage per bubble instead
// of three full pixel circles (~100 fillRect calls) every frame.
const spriteCache = new Map();
function bodySprite(radius, palette) {
    const key = `${radius}|${palette[0].join(",")}|${palette[1].join(",")}|${palette[2].join(",")}`;
    const cached = spriteCache.get(key);
    if (cached) {
        return cached;
    }
    const view = viewRadius(radius);
    const size = view * 2 + 3;
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const sc = sprite.getContext("2d");
    const center = Math.floor(size / 2);
    const [base, shade, light] = palette;
    pixelCircle(sc, OUTLINE_COLOR, center, center, view);
    pixelCircle(sc, shade, center, center, view - 1);
    pixelCircle(sc, base, center - 1, center - 1, view - 2);
    const shineX = center - Math.floor(view / 2);
    const shineY = center - Math.floor(view / 2);
    pixelRect(sc, light, shineX, shineY, 3, 1);
    pixelRect(sc, light, shineX - 1, shineY + 1, 1, 1);
    spriteCache.set(key, sprite);
    return sprite;
}
export class Bubble {
    constructor(speed = 1) {
        this.radius = randInt(MIN_RADIUS, MAX_RADIUS);
        this.x = randFloat(this.radius, WIDTH - this.radius);
        this.y = -this.radius;
        this.vx = randFloat(-MAX_DRIFT, MAX_DRIFT);
        this.vy = randFloat(MIN_SPEED, MAX_SPEED) * speed;
        this.palette = pick(BUBBLE_PALETTES);
        this.faceClock = Math.random() * BLINK_PERIOD;
    }
    update(dt) {
        this.faceClock = (this.faceClock + dt) % BLINK_PERIOD;
    }
    draw(ctx, pointer) {
        const x = toView(this.x);
        const y = toView(this.y);
        const sprite = bodySprite(this.radius, this.palette);
        const center = Math.floor(sprite.width / 2);
        ctx.drawImage(sprite, x - center, y - center);
        this.drawFace(ctx, x, y, viewRadius(this.radius), pointer);
    }
    drawFace(ctx, x, y, radius, pointer) {
        const hovered = pointer !== null && this.clicked(pointer.x, pointer.y);
        const eyeY = y + Math.max(0, Math.floor(radius / 6));
        const gap = Math.max(2, Math.floor(radius / 3));
        const eyes = [x - gap, x + gap - 2];
        if (hovered && pointer) {
            const lookX = Math.sign(pointer.x - this.x);
            const lookY = Math.sign(pointer.y - this.y);
            for (const eyeX of eyes) {
                pixelRect(ctx, this.palette[2], eyeX, eyeY, 2, 3);
                pixelRect(ctx, FACE_COLOR, eyeX + Math.max(0, lookX), eyeY + Math.max(0, lookY), 1, 2);
            }
            pixelRect(ctx, this.palette[1], eyes[0] - 1, eyeY - 2, 2, 1);
            pixelRect(ctx, this.palette[1], eyes[1] + 1, eyeY - 2, 2, 1);
            pixelRect(ctx, FACE_COLOR, x - 1, y + Math.max(2, Math.floor(radius / 2)), 2, 2);
            return;
        }
        if (this.faceClock < BLINK_LENGTH) {
            for (const eyeX of eyes) {
                pixelRect(ctx, FACE_COLOR, eyeX, eyeY + 1, 2, 1);
            }
            return;
        }
        for (const eyeX of eyes) {
            pixelRect(ctx, FACE_COLOR, eyeX, eyeY, 2, 2);
            pixelRect(ctx, this.palette[2], eyeX, eyeY, 1, 1);
        }
    }
    clicked(mx, my) {
        const reach = this.radius + CLICK_SLOP;
        return this.distanceSquared(mx, my) <= reach * reach;
    }
    distanceSquared(mx, my) {
        const dx = this.x - mx;
        const dy = this.y - my;
        return dx * dx + dy * dy;
    }
    offscreen() {
        return this.y - this.radius > HEIGHT;
    }
}
