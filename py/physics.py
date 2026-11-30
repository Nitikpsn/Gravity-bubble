import math

from settings import (
    COLLISION_BOUNCE,
    COLLISION_PASSES,
    FLOOR_BOUNCE,
    GRAVITY,
    HEIGHT,
    MAX_FALL_SPEED,
    REST_SPEED,
    WALL_BOUNCE,
    WIDTH,
)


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

        if bubble.y + bubble.radius > HEIGHT:
            bubble.y = HEIGHT - bubble.radius
            if bubble.vy > REST_SPEED:
                bubble.vy = -bubble.vy * FLOOR_BOUNCE
            else:
                bubble.vy = 0

    for _ in range(COLLISION_PASSES):
        for i in range(len(bubbles)):
            for j in range(i + 1, len(bubbles)):
                collide(bubbles[i], bubbles[j])

    for bubble in bubbles:
        bubble.x = max(bubble.radius, min(WIDTH - bubble.radius, bubble.x))
        if bubble.y + bubble.radius > HEIGHT:
            bubble.y = HEIGHT - bubble.radius


def collide(a, b):
    dx = b.x - a.x
    dy = b.y - a.y
    reach = a.radius + b.radius
    if abs(dx) > reach or abs(dy) > reach:
        return

    dist = math.hypot(dx, dy)
    if dist >= reach:
        return
    if dist == 0:
        dx = 0.01
        dy = 0.01
        dist = math.hypot(dx, dy)

    nx = dx / dist
    ny = dy / dist
    mass_a = a.radius * a.radius
    mass_b = b.radius * b.radius
    total = mass_a + mass_b
    push = reach - dist

    a.x -= nx * push * (mass_b / total)
    a.y -= ny * push * (mass_b / total)
    b.x += nx * push * (mass_a / total)
    b.y += ny * push * (mass_a / total)

    approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
    if approach >= 0:
        return

    bounce = 0 if -approach < REST_SPEED else COLLISION_BOUNCE
    impulse = -(1 + bounce) * approach / (1 / mass_a + 1 / mass_b)
    a.vx -= impulse * nx / mass_a
    a.vy -= impulse * ny / mass_a
    b.vx += impulse * nx / mass_b
    b.vy += impulse * ny / mass_b
