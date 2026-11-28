import type { Color } from "./settings.js";
import { PIXEL_SCALE } from "./settings.js";

const FONT_ADVANCE = 6;

const FONT: Record<string, readonly string[]> = {
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "#....", "####.", "....#", "....#", "####."],
  "6": ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#...#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
};

const colorCache = new Map<number, string>();

export function css(color: Color): string {
  const [r, g, b] = color;
  const key = (r << 16) | (g << 8) | b;
  let value = colorCache.get(key);
  if (value === undefined) {
    value = `rgb(${r},${g},${b})`;
    colorCache.set(key, value);
  }
  return value;
}

export function toView(value: number): number {
  return Math.round(value / PIXEL_SCALE);
}

export function viewRadius(radius: number): number {
  return Math.max(1, Math.round(radius / PIXEL_SCALE));
}

export function pixelRect(
  ctx: CanvasRenderingContext2D,
  color: Color,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  ctx.fillStyle = css(color);
  ctx.fillRect(
    Math.round(x),
    Math.round(y),
    Math.max(1, Math.round(width)),
    Math.max(1, Math.round(height)),
  );
}

export function pixelCircle(
  ctx: CanvasRenderingContext2D,
  color: Color,
  cx: number,
  cy: number,
  radius: number,
): void {
  const r = Math.max(1, Math.round(radius));
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  ctx.fillStyle = css(color);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(ix - half, iy + dy, half * 2 + 1, 1);
  }
}

export function faded(color: Color, amount: number, steps = 4): Color {
  const level = Math.max(0, Math.min(steps - 1, Math.floor(amount * steps)));
  const factor = level / (steps - 1);
  return [
    Math.floor(color[0] * factor),
    Math.floor(color[1] * factor),
    Math.floor(color[2] * factor),
  ];
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  value: string | number,
  x: number,
  y: number,
  color: Color,
  scale = 1,
): void {
  let cursor = x;
  for (const char of String(value).toUpperCase()) {
    const glyph = FONT[char] ?? FONT["?"];
    for (let row = 0; row < glyph.length; row++) {
      for (let column = 0; column < glyph[row].length; column++) {
        if (glyph[row][column] === "#") {
          pixelRect(ctx, color, cursor + column * scale, y + row * scale, scale, scale);
        }
      }
    }
    cursor += FONT_ADVANCE * scale;
  }
}

export function drawPopFace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: Color,
): void {
  const gap = Math.max(2, Math.floor(size / 2));
  const eyeY = y - Math.max(1, Math.floor(size / 4));
  for (const eyeX of [x - gap, x + gap - 3]) {
    for (let i = 0; i < 3; i++) {
      pixelRect(ctx, color, eyeX + i, eyeY + i, 1, 1);
      pixelRect(ctx, color, eyeX + 2 - i, eyeY + i, 1, 1);
    }
  }
  pixelRect(ctx, color, x - 1, y + Math.max(1, Math.floor(size / 3)), 2, 2);
}
