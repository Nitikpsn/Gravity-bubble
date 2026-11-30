import { COLLISION_BOUNCE, COLLISION_PASSES, FLOOR_BOUNCE, GRAVITY, HEIGHT, MAX_FALL_SPEED, REST_SPEED, WALL_BOUNCE, WIDTH, } from "./settings.js";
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
        if (bubble.y + bubble.radius > HEIGHT) {
            bubble.y = HEIGHT - bubble.radius;
            if (bubble.vy > REST_SPEED) {
                bubble.vy = -bubble.vy * FLOOR_BOUNCE;
            }
            else {
                bubble.vy = 0;
            }
        }
    }
    for (let pass = 0; pass < COLLISION_PASSES; pass++) {
        for (let i = 0; i < bubbles.length; i++) {
            for (let j = i + 1; j < bubbles.length; j++) {
                collide(bubbles[i], bubbles[j]);
            }
        }
    }
    for (const bubble of bubbles) {
        bubble.x = Math.max(bubble.radius, Math.min(WIDTH - bubble.radius, bubble.x));
        if (bubble.y + bubble.radius > HEIGHT) {
            bubble.y = HEIGHT - bubble.radius;
        }
    }
}
function collide(a, b) {
    let dx = b.x - a.x;
    let dy = b.y - a.y;
    const reach = a.radius + b.radius;
    if (Math.abs(dx) > reach || Math.abs(dy) > reach) {
        return;
    }
    let dist = Math.hypot(dx, dy);
    if (dist >= reach) {
        return;
    }
    if (dist === 0) {
        dx = 0.01;
        dy = 0.01;
        dist = Math.hypot(dx, dy);
    }
    const nx = dx / dist;
    const ny = dy / dist;
    const massA = a.radius * a.radius;
    const massB = b.radius * b.radius;
    const total = massA + massB;
    const push = reach - dist;
    a.x -= nx * push * (massB / total);
    a.y -= ny * push * (massB / total);
    b.x += nx * push * (massA / total);
    b.y += ny * push * (massA / total);
    const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (approach >= 0) {
        return;
    }
    const bounce = -approach < REST_SPEED ? 0 : COLLISION_BOUNCE;
    const impulse = -(1 + bounce) * approach / (1 / massA + 1 / massB);
    a.vx -= impulse * nx / massA;
    a.vy -= impulse * ny / massA;
    b.vx += impulse * nx / massB;
    b.vy += impulse * ny / massB;
}
