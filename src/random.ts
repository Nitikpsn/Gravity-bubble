export function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function randFloat(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function pick<T>(values: readonly T[]): T {
  return values[Math.floor(Math.random() * values.length)];
}
