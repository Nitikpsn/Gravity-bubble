"""Falling bubbles and their pixel faces."""

import random

from pixelart import pixel_circle, pixel_rect, to_view, view_radius
from settings import (
    BUBBLE_PALETTES,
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
        radius = view_radius(self.radius)
        base, shade, light = self.palette

        pixel_circle(surface, OUTLINE_COLOR, (x, y), radius)
        pixel_circle(surface, shade, (x, y), radius - 1)
        pixel_circle(surface, base, (x - 1, y - 1), radius - 2)
        shine_x = x - radius // 2
        shine_y = y - radius // 2
        pixel_rect(surface, light, shine_x, shine_y, 3, 1)
        pixel_rect(surface, light, shine_x - 1, shine_y + 1, 1, 1)

        self._draw_face(surface, x, y, radius, pointer)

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
        dx = self.x - mx
        dy = self.y - my
        return dx * dx + dy * dy <= self.radius ** 2

    def offscreen(self):
        return self.y - self.radius > HEIGHT
