"""Falling bubbles: pixel art, simple expressions and hit testing."""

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
    def __init__(self):
        self.radius = random.randint(MIN_RADIUS, MAX_RADIUS)
        self.x = float(random.randint(self.radius, WIDTH - self.radius))
        self.y = float(-self.radius)
        self.vx = random.uniform(-MAX_DRIFT, MAX_DRIFT)
        self.vy = random.uniform(MIN_SPEED, MAX_SPEED)

        self.palette = random.choice(BUBBLE_PALETTES)
        self.color = self.palette[0]
        self.face_clock = random.uniform(0, BLINK_PERIOD)

    def update(self, dt):
        """Advance the blink timer (movement lives in ``physics.py``)."""
        self.face_clock = (self.face_clock + dt) % BLINK_PERIOD

    def draw(self, surface, pointer=None):
        """Draw the bubble; ``pointer`` is in screen coordinates."""
        x, y = to_view(self.x, self.y)
        radius = view_radius(self.radius)
        base, shade, light = self.palette

        # Offset the lit side to give a rounded, hand-drawn pixel look.
        pixel_circle(surface, OUTLINE_COLOR, (x, y), radius)
        pixel_circle(surface, shade, (x, y), radius - 1)
        pixel_circle(surface, base, (x - 1, y - 1), radius - 2)
        pixel_rect(surface, light, x - radius // 2, y - radius // 2, 3, 1)
        pixel_rect(surface, light, x - radius // 2 - 1, y - radius // 2 + 1, 1, 1)

        self._draw_face(surface, x, y, radius, pointer)

    def _draw_face(self, surface, x, y, radius, pointer):
        hovered = pointer is not None and self.clicked(*pointer)
        eye_y = y + max(0, radius // 6)
        gap = max(2, radius // 3)
        eyes = (x - gap, x + gap - 2)
        blinking = self.face_clock < BLINK_LENGTH and not hovered

        if blinking:
            for eye_x in eyes:
                pixel_rect(surface, FACE_COLOR, eye_x, eye_y + 1, 2, 1)
        elif hovered:
            look_x = 0 if pointer[0] == self.x else (1 if pointer[0] > self.x else -1)
            look_y = 0 if pointer[1] == self.y else (1 if pointer[1] > self.y else -1)
            for eye_x in eyes:
                pixel_rect(surface, self.palette[2], eye_x, eye_y, 2, 3)
                pixel_rect(
                    surface,
                    FACE_COLOR,
                    eye_x + (1 if look_x > 0 else 0),
                    eye_y + (1 if look_y > 0 else 0),
                    1,
                    2,
                )
            pixel_rect(surface, self.palette[1], eyes[0] - 1, eye_y - 2, 2, 1)
            pixel_rect(surface, self.palette[1], eyes[1] + 1, eye_y - 2, 2, 1)
        else:
            for eye_x in eyes:
                pixel_rect(surface, FACE_COLOR, eye_x, eye_y, 2, 2)
                pixel_rect(surface, self.palette[2], eye_x, eye_y, 1, 1)

        # Idle bubbles have no mouth; only the pointer reaction opens one.
        if hovered:
            mouth_y = y + max(2, radius // 2)
            pixel_rect(surface, FACE_COLOR, x - 1, mouth_y, 2, 2)

    def clicked(self, mx, my):
        """Circle hit test against a click in screen coordinates."""
        dx = self.x - mx
        dy = self.y - my
        return dx * dx + dy * dy <= self.radius ** 2

    def offscreen(self):
        """True once the bubble has fallen fully below the play area."""
        return self.y - self.radius > HEIGHT
