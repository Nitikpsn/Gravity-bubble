"""Intro, pause and HUD buttons drawn on the pixel-art surface."""

from pixelart import draw_text, pixel_rect, to_view
from settings import (
    BACKGROUND,
    FACE_COLOR,
    MENU_BUTTON_COLOR,
    MENU_BUTTON_HOVER,
    MENU_SHADOW_COLOR,
    OUTLINE_COLOR,
    TEXT_COLOR,
    VIEW_HEIGHT,
    VIEW_WIDTH,
)

BUTTON_WIDTH = 64
BUTTON_HEIGHT = 20
CENTER_X = VIEW_WIDTH // 2 - BUTTON_WIDTH // 2
SPEED_WIDTH = 110
SPEED_X = VIEW_WIDTH // 2 - SPEED_WIDTH // 2

START_BUTTON = (CENTER_X, VIEW_HEIGHT // 2 + 13, BUTTON_WIDTH, BUTTON_HEIGHT)
SPEED_MENU_BUTTON = (SPEED_X, 161, SPEED_WIDTH, BUTTON_HEIGHT)
SPEED_HUD_BUTTON = (VIEW_WIDTH - 79, 3, 62, 10)
PAUSE_HUD_BUTTON = (VIEW_WIDTH - 15, 3, 12, 10)
RESUME_BUTTON = (CENTER_X, 106, BUTTON_WIDTH, BUTTON_HEIGHT)
RESTART_BUTTON = (CENTER_X, 134, BUTTON_WIDTH, BUTTON_HEIGHT)
SPEED_PAUSE_BUTTON = (SPEED_X, 190, SPEED_WIDTH, BUTTON_HEIGHT)
HOME_BUTTON = (CENTER_X, 218, BUTTON_WIDTH, BUTTON_HEIGHT)

BUTTONS = {
    "start": START_BUTTON,
    "speed_menu": SPEED_MENU_BUTTON,
    "speed_hud": SPEED_HUD_BUTTON,
    "pause": PAUSE_HUD_BUTTON,
    "resume": RESUME_BUTTON,
    "restart": RESTART_BUTTON,
    "speed_pause": SPEED_PAUSE_BUTTON,
    "home": HOME_BUTTON,
}


def hit(rect, pointer):
    if pointer is None:
        return False
    x, y = to_view(*pointer)
    rx, ry, width, height = rect
    return rx <= x < rx + width and ry <= y < ry + height


def button_at(pointer, names):
    for name in names:
        if hit(BUTTONS[name], pointer):
            return name
    return None


def _draw_button(surface, rect, label, pointer):
    x, y, width, height = rect
    hovered = hit(rect, pointer)
    pixel_rect(surface, MENU_SHADOW_COLOR, x + 2, y + 3, width, height)
    pixel_rect(surface, OUTLINE_COLOR, x - 1, y - 1, width + 2, height + 2)
    pixel_rect(surface, MENU_BUTTON_HOVER if hovered else MENU_BUTTON_COLOR, x, y, width, height)
    draw_text(surface, label, (x + (width - len(label) * 6) // 2, y + 6), FACE_COLOR)


def _draw_hud_button(surface, rect, label, pointer):
    x, y, width, height = rect
    hovered = hit(rect, pointer)
    pixel_rect(surface, OUTLINE_COLOR, x - 1, y - 1, width + 2, height + 2)
    pixel_rect(surface, MENU_BUTTON_HOVER if hovered else MENU_BUTTON_COLOR, x, y, width, height)
    draw_text(surface, label, (x + (width - len(label) * 6) // 2, y + 2), FACE_COLOR)


def draw_intro(surface, pointer, speed_label="SPEED: NORMAL 1X"):
    draw_text(surface, "GRAVITY", (VIEW_WIDTH // 2 - 42, 60), TEXT_COLOR, 2)
    draw_text(surface, "BUBBLE", (VIEW_WIDTH // 2 - 36, 82), TEXT_COLOR, 2)
    draw_text(surface, "CLICK TO POP", (VIEW_WIDTH // 2 - 36, 112), TEXT_COLOR)
    _draw_button(surface, START_BUTTON, "START", pointer)
    _draw_button(surface, SPEED_MENU_BUTTON, speed_label, pointer)


def draw_pause(surface, pointer, speed_label="SPEED: NORMAL 1X"):
    surface.fill(BACKGROUND)
    draw_text(surface, "PAUSED", (VIEW_WIDTH // 2 - 42, 60), TEXT_COLOR, 2)
    _draw_button(surface, RESUME_BUTTON, "RESUME", pointer)
    _draw_button(surface, RESTART_BUTTON, "RESTART", pointer)
    _draw_button(surface, SPEED_PAUSE_BUTTON, speed_label, pointer)
    _draw_button(surface, HOME_BUTTON, "MENU", pointer)


def draw_hud(surface, pointer, speed_label):
    _draw_hud_button(surface, SPEED_HUD_BUTTON, speed_label, pointer)
    _draw_hud_button(surface, PAUSE_HUD_BUTTON, "II", pointer)
