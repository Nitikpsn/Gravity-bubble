import type { Bubble } from "./bubble.js";
import { drawPopFace, faded, pixelRect, toView, viewRadius } from "./pixelart.js";
import { pick, randFloat } from "./random.js";
import {
  BURST_DRAG,
  BURST_GRAVITY,
  BURST_LIFETIME,
  BURST_PARTICLES,
  BURST_SPEED_MAX,
  BURST_SPEED_MIN,
  FACE_COLOR,
  FLASH_COLOR,
  FLASH_LIFETIME,
  POP_FACE_LIFETIME,
  RING_DOTS,
  RING_GROWTH,
  RING_LIFETIME,
  type Color,
} from "./settings.js";

class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  readonly maxLife: number;
  readonly color: Color;
  readonly size: number;

  constructor(x: number, y: number, angle: number, speed: number, color: Color, size: number) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = randFloat(BURST_LIFETIME * 0.6, BURST_LIFETIME);
    this.maxLife = this.life;
    this.color = color;
    this.size = size;
  }

  update(dt: number): void {
    const drag = BURST_DRAG ** dt;
    this.vx *= drag;
    this.vy = this.vy * drag + BURST_GRAVITY * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.life <= 0) {
      return;
    }
    const amount = this.life / this.maxLife;
    const size = Math.max(1, Math.floor(this.size * (0.4 + 0.6 * amount)));
    const x = toView(this.x);
    const y = toView(this.y);
    pixelRect(ctx, faded(this.color, amount), x - Math.floor(size / 2), y - Math.floor(size / 2), size, size);
  }
}

export class Burst {
  private readonly x: number;
  private readonly y: number;
  private readonly startRadius: number;
  private readonly lightColor: Color;
  private readonly shadeColor: Color;
  private readonly particles: Particle[] = [];
  private ringLife = RING_LIFETIME;
  private flashLife = FLASH_LIFETIME;

  constructor(bubble: Bubble) {
    this.x = toView(bubble.x);
    this.y = toView(bubble.y);
    this.startRadius = viewRadius(bubble.radius);
    this.lightColor = bubble.palette[2];
    this.shadeColor = bubble.palette[1];

    for (let i = 0; i < BURST_PARTICLES; i++) {
      const angle = randFloat(0, 2 * Math.PI);
      const distance = bubble.radius * randFloat(0.2, 0.9);
      const color = pick([bubble.palette[0], this.lightColor, this.shadeColor]);
      this.particles.push(
        new Particle(
          bubble.x + Math.cos(angle) * distance,
          bubble.y + Math.sin(angle) * distance,
          angle,
          randFloat(BURST_SPEED_MIN, BURST_SPEED_MAX),
          color,
          pick([1, 1, 2, 2, 3]),
        ),
      );
    }
  }

  update(dt: number): void {
    this.ringLife -= dt;
    this.flashLife -= dt;
    for (const particle of this.particles) {
      particle.update(dt);
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.ringLife > 0) {
      const amount = this.ringLife / RING_LIFETIME;
      const grown = this.startRadius * (1 + (1 - amount) * (RING_GROWTH - 1));
      const radius = Math.floor(Math.floor(grown) / 2) * 2;
      const color = faded(this.lightColor, amount);
      for (let i = 0; i < RING_DOTS; i++) {
        const angle = (2 * Math.PI * i) / RING_DOTS;
        pixelRect(ctx, color, this.x + Math.round(Math.cos(angle) * radius), this.y + Math.round(Math.sin(angle) * radius), 1, 1);
      }
    }

    if (this.flashLife > 0) {
      const amount = this.flashLife / FLASH_LIFETIME;
      const size = Math.max(2, Math.floor(this.startRadius * (0.5 + 0.5 * amount)));
      pixelRect(ctx, faded(FLASH_COLOR, amount), this.x - Math.floor(size / 2), this.y - Math.floor(size / 2), size, size);
      if (this.flashLife > FLASH_LIFETIME - POP_FACE_LIFETIME) {
        drawPopFace(ctx, this.x, this.y, size, FACE_COLOR);
      }
    }

    for (const particle of this.particles) {
      particle.draw(ctx);
    }
  }

  done(): boolean {
    return this.ringLife <= 0 && this.particles.every((particle) => particle.life <= 0);
  }
}

export function updateBursts(bursts: Burst[], dt: number): void {
  for (const burst of bursts) {
    burst.update(dt);
  }
  for (let i = bursts.length - 1; i >= 0; i--) {
    if (bursts[i].done()) {
      bursts.splice(i, 1);
    }
  }
}

export function drawBursts(ctx: CanvasRenderingContext2D, bursts: Burst[]): void {
  for (const burst of bursts) {
    burst.draw(ctx);
  }
}
