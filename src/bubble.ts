import { pixelCircle, pixelRect, toView, viewRadius } from "./pixelart.js";
import { pick, randFloat, randInt } from "./random.js";
import {
  BUBBLE_PALETTES,
  CLICK_SLOP,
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

// A bubble body never changes after spawning. Caching one small sprite per
// size/colour keeps the render loop to a single drawImage per bubble instead
// of three full pixel circles (~100 fillRect calls) every frame.
const spriteCache = new Map<string, HTMLCanvasElement>();

function bodySprite(radius: number, palette: Palette): HTMLCanvasElement {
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
  const sc = sprite.getContext("2d")!;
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

  constructor(speed = 1) {
    this.radius = randInt(MIN_RADIUS, MAX_RADIUS);
    this.x = randFloat(this.radius, WIDTH - this.radius);
    this.y = -this.radius;
    this.vx = randFloat(-MAX_DRIFT, MAX_DRIFT);
    this.vy = randFloat(MIN_SPEED, MAX_SPEED) * speed;
    this.palette = pick(BUBBLE_PALETTES);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const x = toView(this.x);
    const y = toView(this.y);
    const sprite = bodySprite(this.radius, this.palette);
    const center = Math.floor(sprite.width / 2);
    ctx.drawImage(sprite, x - center, y - center);
  }

  clicked(mx: number, my: number): boolean {
    const reach = this.radius + CLICK_SLOP;
    return this.distanceSquared(mx, my) <= reach * reach;
  }

  distanceSquared(mx: number, my: number): number {
    const dx = this.x - mx;
    const dy = this.y - my;
    return dx * dx + dy * dy;
  }

  offscreen(): boolean {
    return this.y - this.radius > HEIGHT;
  }
}
