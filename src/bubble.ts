import { pixelCircle, pixelRect, toView, viewRadius } from "./pixelart.js";
import { pick, randFloat, randInt } from "./random.js";
import {
  BUBBLE_PALETTES,
  FACE_COLOR,
  HEIGHT,
  MAX_DRIFT,
  MAX_RADIUS,
  MAX_SPEED,
  MIN_RADIUS,
  MIN_SPEED,
  OUTLINE_COLOR,
  WIDTH,
  type Palette,
} from "./settings.js";

const BLINK_PERIOD = 260;
const BLINK_LENGTH = 8;

export interface Point {
  x: number;
  y: number;
}

export class Bubble {
  readonly radius: number;
  readonly palette: Palette;
  x: number;
  y: number;
  vx: number;
  vy: number;
  faceClock: number;

  constructor(speed = 1) {
    this.radius = randInt(MIN_RADIUS, MAX_RADIUS);
    this.x = randFloat(this.radius, WIDTH - this.radius);
    this.y = -this.radius;
    this.vx = randFloat(-MAX_DRIFT, MAX_DRIFT);
    this.vy = randFloat(MIN_SPEED, MAX_SPEED) * speed;
    this.palette = pick(BUBBLE_PALETTES);
    this.faceClock = Math.random() * BLINK_PERIOD;
  }

  update(dt: number): void {
    this.faceClock = (this.faceClock + dt) % BLINK_PERIOD;
  }

  draw(ctx: CanvasRenderingContext2D, pointer: Point | null): void {
    const x = toView(this.x);
    const y = toView(this.y);
    const radius = viewRadius(this.radius);
    const [base, shade, light] = this.palette;

    pixelCircle(ctx, OUTLINE_COLOR, x, y, radius);
    pixelCircle(ctx, shade, x, y, radius - 1);
    pixelCircle(ctx, base, x - 1, y - 1, radius - 2);
    const shineX = x - Math.floor(radius / 2);
    const shineY = y - Math.floor(radius / 2);
    pixelRect(ctx, light, shineX, shineY, 3, 1);
    pixelRect(ctx, light, shineX - 1, shineY + 1, 1, 1);

    this.drawFace(ctx, x, y, radius, pointer);
  }

  private drawFace(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    pointer: Point | null,
  ): void {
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

  clicked(mx: number, my: number): boolean {
    const dx = this.x - mx;
    const dy = this.y - my;
    return dx * dx + dy * dy <= this.radius ** 2;
  }

  offscreen(): boolean {
    return this.y - this.radius > HEIGHT;
  }
}
