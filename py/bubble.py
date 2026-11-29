"""Falling bubbles."""

import random

import pygame

from pixelart import pixel_circle, pixel_rect, to_view, view_radius
from settings import (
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
)

# One sprite per size/colour: drawing three pixel circles per bubble every
# frame was the main source of frame drops.
_SPRITE_CACHE = {}


def body_sprite(radius, palette):
    key = (radius, palette)
    sprite = _SPRITE_CACHE.get(key)
    if sprite is None:
        view = view_radius(radius)
        size = view * 2 + 3
        sprite = pygame.Surface((size, size), pygame.SRCALPHA)
        center = size // 2
        base, shade, light = palette
        pixel_circle(sprite, OUTLINE_COLOR, (center, center), view)
        pixel_circle(sprite, shade, (center, center), view - 1)
        pixel_circle(sprite, base, (center - 1, center - 1), view - 2)
        shine_x = center - view // 2
        shine_y = center - view // 2
        pixel_rect(sprite, light, shine_x, shine_y, 3, 1)
        pixel_rect(sprite, light, shine_x - 1, shine_y + 1, 1, 1)
        _SPRITE_CACHE[key] = sprite
    return sprite


class Bubble:
    def __init__(self, speed=1.0):
        self.radius = random.randint(MIN_RADIUS, MAX_RADIUS)
        self.x = float(random.randint(self.radius, WIDTH - self.radius))
        self.y = float(-self.radius)
        self.vx = random.uniform(-MAX_DRIFT, MAX_DRIFT)
        self.vy = random.uniform(MIN_SPEED, MAX_SPEED) * speed
        self.palette = random.choice(BUBBLE_PALETTES)

    def draw(self, surface):
        x, y = to_view(self.x, self.y)
        sprite = body_sprite(self.radius, self.palette)
        surface.blit(sprite, (x - sprite.get_width() // 2, y - sprite.get_height() // 2))

    def clicked(self, mx, my):
        reach = self.radius + CLICK_SLOP
        return self.distance_squared(mx, my) <= reach * reach

    def distance_squared(self, mx, my):
        dx = self.x - mx
        dy = self.y - my
        return dx * dx + dy * dy

    def offscreen(self):
        return self.y - self.radius > HEIGHT
