"""Falling bubbles and their pixel faces."""

import random

import pygame

from pixelart import pixel_circle, pixel_rect, to_view, view_radius
from settings import (
    BUBBLE_PALETTES,
    CLICK_SLOP,
    FACE_COLOR,
    HEIGHT,
    MAX_DRIFT,
    MAX_RADIUS,
    MAX_SPEED,
    MIN_RADIUS,
    MIN_SPEED,
    OUTLINE_COLOR,
    WIDTH,
)

BLINK_PERIOD = 260
BLINK_LENGTH = 8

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
        self.face_clock = random.uniform(0, BLINK_PERIOD)

    def update(self, dt):
        self.face_clock = (self.face_clock + dt) % BLINK_PERIOD

    def draw(self, surface, pointer=None):
        x, y = to_view(self.x, self.y)
        sprite = body_sprite(self.radius, self.palette)
        surface.blit(sprite, (x - sprite.get_width() // 2, y - sprite.get_height() // 2))
        self._draw_face(surface, x, y, view_radius(self.radius), pointer)

    def _draw_face(self, surface, x, y, radius, pointer):
        hovered = pointer is not None and self.clicked(*pointer)
        eye_y = y + max(0, radius // 6)
        gap = max(2, radius // 3)
        eyes = (x - gap, x + gap - 2)

        if hovered:
            look_x = (pointer[0] > self.x) - (pointer[0] < self.x)
            look_y = (pointer[1] > self.y) - (pointer[1] < self.y)
            for eye_x in eyes:
                pixel_rect(surface, self.palette[2], eye_x, eye_y, 2, 3)
                pixel_rect(surface, FACE_COLOR, eye_x + max(0, look_x), eye_y + max(0, look_y), 1, 2)
            pixel_rect(surface, self.palette[1], eyes[0] - 1, eye_y - 2, 2, 1)
            pixel_rect(surface, self.palette[1], eyes[1] + 1, eye_y - 2, 2, 1)
            pixel_rect(surface, FACE_COLOR, x - 1, y + max(2, radius // 2), 2, 2)
            return

        if self.face_clock < BLINK_LENGTH:
            for eye_x in eyes:
                pixel_rect(surface, FACE_COLOR, eye_x, eye_y + 1, 2, 1)
            return

        for eye_x in eyes:
            pixel_rect(surface, FACE_COLOR, eye_x, eye_y, 2, 2)
            pixel_rect(surface, self.palette[2], eye_x, eye_y, 1, 1)

    def clicked(self, mx, my):
        reach = self.radius + CLICK_SLOP
        return self.distance_squared(mx, my) <= reach * reach

    def distance_squared(self, mx, my):
        dx = self.x - mx
        dy = self.y - my
        return dx * dx + dy * dy

    def offscreen(self):
        return self.y - self.radius > HEIGHT
