export const WIDTH = 600;
export const HEIGHT = 500;
export const PIXEL_SCALE = 2;
export const VIEW_WIDTH = WIDTH / PIXEL_SCALE;
export const VIEW_HEIGHT = HEIGHT / PIXEL_SCALE;

export const FPS = 60;
export const MAX_FRAME_STEP = 3;

export const GRAVITY = 0.06;
export const WALL_BOUNCE = 0.85;
export const FLOOR_BOUNCE = 0.7;
export const COLLISION_BOUNCE = 0.9;
export const COLLISION_PASSES = 3;
export const REST_SPEED = 0.15;
export const SPAWN_FRAMES = 30;
export const MAX_BUBBLES = 40;
export const MIN_RADIUS = 24;
export const MAX_RADIUS = 44;
export const MIN_SPEED = 0.35;
export const MAX_SPEED = 1.9;
export const MAX_DRIFT = 1.5;
export const MAX_FALL_SPEED = 12;
export const CLICK_SLOP = 10;
export const POINTS_PER_CLICK = 1;

export const MAX_HEALTH = 3;
export const MISSES_PER_HEALTH = 5;

export const SPEED_PRESETS = [
  { name: "SLOW", factor: 0.65 },
  { name: "NORMAL", factor: 1 },
  { name: "FAST", factor: 1.4 },
] as const;
export const DEFAULT_SPEED_INDEX = 1;

export const MAX_BURSTS = 8;
export const BURST_PARTICLES = 20;
export const BURST_SPEED_MIN = 1.5;
export const BURST_SPEED_MAX = 4.5;
export const BURST_LIFETIME = 30;
export const BURST_GRAVITY = 0.12;
export const BURST_DRAG = 0.93;
export const RING_LIFETIME = 20;
export const RING_GROWTH = 2;
export const RING_DOTS = 16;
export const FLASH_LIFETIME = 10;

export const POP_DURATION = 0.12;
export const POP_VOLUME = 0.35;

export const MUSIC_VOLUME = 0.18;
export const MUSIC_BPM = 112;

export type Color = readonly [number, number, number];
export type Palette = readonly [Color, Color, Color];

export const BACKGROUND: Color = [0, 0, 0];
export const OUTLINE_COLOR: Color = [20, 20, 28];
export const FACE_COLOR: Color = [24, 22, 32];
export const FLASH_COLOR: Color = [255, 250, 220];

export const BUBBLE_PALETTES: readonly Palette[] = [
  [[96, 200, 216], [36, 106, 132], [206, 248, 252]], // cyan
  [[236, 124, 152], [146, 48, 82], [255, 210, 222]],  // pink
  [[242, 196, 84], [154, 106, 24], [255, 244, 186]],  // yellow
  [[138, 188, 104], [54, 106, 62], [214, 244, 188]],  // green
  [[168, 136, 218], [88, 58, 148], [230, 214, 255]],  // purple
  [[238, 148, 88], [150, 68, 32], [255, 220, 178]],   // orange
];
