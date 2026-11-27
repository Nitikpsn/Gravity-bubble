"""Pixel-art explosion: square shards, a stepped ring and a brief flash."""

import math
import random

from pixelart import (
    draw_pop_face,
    faded,
    pixel_rect,
    to_view,
    view_radius,
)
from settings import (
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
)


class Particle:
    """A square pixel shard thrown out by a pop."""

    def __init__(self, x, y, angle, speed, color, size):
        self.x = x
        self.y = y
        self.color = color
        self.size = size
        self.vx = math.cos(angle) * speed
        self.vy = math.sin(angle) * speed
        self.life = random.uniform(BURST_LIFETIME * 0.6, BURST_LIFETIME)
        self.max_life = self.life

    def update(self, dt):
        drag = BURST_DRAG ** dt
        self.vx *= drag
        self.vy = self.vy * drag + BURST_GRAVITY * dt
        self.x += self.vx * dt
        self.y += self.vy * dt
        self.life -= dt

    def draw(self, surface):
        if self.life <= 0:
            return
        amount = self.life / self.max_life
        size = max(1, int(self.size * (0.4 + 0.6 * amount)))
        x, y = to_view(self.x, self.y)
        pixel_rect(
            surface,
            faded(self.color, amount),
            x - size // 2,
            y - size // 2,
            size,
            size,
        )


class Burst:
    """A chunky pixel explosion left behind by a popped bubble."""

    def __init__(self, bubble):
        self.x, self.y = to_view(bubble.x, bubble.y)
        self.base_color = bubble.color
        self.light_color = bubble.palette[2]
        self.shade_color = bubble.palette[1]
        self.start_radius = view_radius(bubble.radius)
        self.ring_life = RING_LIFETIME
        self.flash_life = FLASH_LIFETIME
        self.particles = []

        for _ in range(BURST_PARTICLES):
            angle = random.uniform(0, 2 * math.pi)
            distance = bubble.radius * random.uniform(0.2, 0.9)
            color = random.choice(
                (self.base_color, self.light_color, self.shade_color)
            )
            self.particles.append(
                Particle(
                    bubble.x + math.cos(angle) * distance,
                    bubble.y + math.sin(angle) * distance,
                    angle,
                    random.uniform(BURST_SPEED_MIN, BURST_SPEED_MAX),
                    color,
                    random.choice((1, 1, 2, 2, 3)),
                )
            )

    def update(self, dt):
        self.ring_life -= dt
        self.flash_life -= dt
        for particle in self.particles:
            particle.update(dt)

    def draw(self, surface):
        if self.ring_life > 0:
            amount = self.ring_life / RING_LIFETIME
            radius = int(
                self.start_radius * (1 + (1 - amount) * (RING_GROWTH - 1))
            )
            radius = (radius // 2) * 2  # the shockwave expands in steps
            color = faded(self.light_color, amount)
            for i in range(RING_DOTS):
                angle = 2 * math.pi * i / RING_DOTS
                pixel_rect(
                    surface,
                    color,
                    self.x + round(math.cos(angle) * radius),
                    self.y + round(math.sin(angle) * radius),
                    1,
                    1,
                )

        if self.flash_life > 0:
            amount = self.flash_life / FLASH_LIFETIME
            size = max(2, int(self.start_radius * (0.5 + 0.5 * amount)))
            pixel_rect(
                surface,
                faded(FLASH_COLOR, amount),
                self.x - size // 2,
                self.y - size // 2,
                size,
                size,
            )
            if self.flash_life > FLASH_LIFETIME - POP_FACE_LIFETIME:
                draw_pop_face(surface, self.x, self.y, size, FACE_COLOR)

        for particle in self.particles:
            particle.draw(surface)

    def done(self):
        return self.ring_life <= 0 and all(p.life <= 0 for p in self.particles)


def update_bursts(bursts, dt):
    for burst in bursts:
        burst.update(dt)
    bursts[:] = [burst for burst in bursts if not burst.done()]


def draw_bursts(surface, bursts):
    for burst in bursts:
        burst.draw(surface)
