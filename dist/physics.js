import { COLLISION_BOUNCE, GRAVITY, MAX_FALL_SPEED, WALL_BOUNCE, WIDTH } from "./settings.js";
export function updateBubbles(bubbles, dt, gravityScale = 1) {
    for (const bubble of bubbles) {
        bubble.vy += GRAVITY * gravityScale * dt;
        bubble.vy = Math.min(bubble.vy, MAX_FALL_SPEED * Math.max(1, gravityScale));
        bubble.x += bubble.vx * dt;
        bubble.y += bubble.vy * dt;
        if (bubble.x - bubble.radius < 0) {
            bubble.x = bubble.radius;
            bubble.vx = Math.abs(bubble.vx) * WALL_BOUNCE;
        }
        else if (bubble.x + bubble.radius > WIDTH) {
            bubble.x = WIDTH - bubble.radius;
            bubble.vx = -Math.abs(bubble.vx) * WALL_BOUNCE;
        }
    }
    for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
            collide(bubbles[i], bubbles[j]);
        }
    }
    // Collision separation can push a bubble past a wall; keep it in view.
    for (const bubble of bubbles) {
        bubble.x = Math.max(bubble.radius, Math.min(WIDTH - bubble.radius, bubble.x));
    }
}
function collide(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const reach = a.radius + b.radius;
    if (Math.abs(dx) > reach || Math.abs(dy) > reach) {
        return;
    }
    const dist = Math.hypot(dx, dy);
    if (dist === 0 || dist >= reach) {
        return;
    }
    const nx = dx / dist;
    const ny = dy / dist;
    const push = (reach - dist) / 2;
    a.x -= nx * push;
    a.y -= ny * push;
    b.x += nx * push;
    b.y += ny * push;
    const av = a.vx * nx + a.vy * ny;
    const bv = b.vx * nx + b.vy * ny;
    if (bv - av >= 0) {
        return;
    }
    const kick = (bv - av) * COLLISION_BOUNCE;
    a.vx += kick * nx;
    a.vy += kick * ny;
    b.vx -= kick * nx;
    b.vy -= kick * ny;
}
