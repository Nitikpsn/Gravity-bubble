import math

from settings import COLLISION_BOUNCE, GRAVITY, MAX_FALL_SPEED, WALL_BOUNCE, WIDTH


def update_bubbles(bubbles, dt=1.0, gravity_scale=1.0):
    for bubble in bubbles:
        bubble.vy += GRAVITY * gravity_scale * dt
        bubble.vy = min(bubble.vy, MAX_FALL_SPEED * max(1.0, gravity_scale))
        bubble.x += bubble.vx * dt
        bubble.y += bubble.vy * dt

        if bubble.x - bubble.radius < 0:
            bubble.x = bubble.radius
            bubble.vx = abs(bubble.vx) * WALL_BOUNCE
        elif bubble.x + bubble.radius > WIDTH:
            bubble.x = WIDTH - bubble.radius
            bubble.vx = -abs(bubble.vx) * WALL_BOUNCE

    for i in range(len(bubbles)):
        for j in range(i + 1, len(bubbles)):
            collide(bubbles[i], bubbles[j])
    for bubble in bubbles:
        bubble.x = max(bubble.radius, min(WIDTH - bubble.radius, bubble.x))


def collide(a, b):
    dx = b.x - a.x
    dy = b.y - a.y
    reach = a.radius + b.radius
    if abs(dx) > reach or abs(dy) > reach:
        return

    dist = math.hypot(dx, dy)
    if dist == 0 or dist >= reach:
        return

    nx = dx / dist
    ny = dy / dist
    push = (reach - dist) / 2
    a.x -= nx * push
    a.y -= ny * push
    b.x += nx * push
    b.y += ny * push

    av = a.vx * nx + a.vy * ny
    bv = b.vx * nx + b.vy * ny
    if bv - av >= 0:
        return

    kick = (bv - av) * COLLISION_BOUNCE
    a.vx += kick * nx
    a.vy += kick * ny
    b.vx -= kick * nx
    b.vy -= kick * ny
