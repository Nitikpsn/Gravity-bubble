"""Start menu shown before the first run."""

from pixelart import draw_text, pixel_rect, to_view
from settings import (
    FACE_COLOR,
    MENU_BUTTON_COLOR,
    MENU_BUTTON_HOVER,
    MENU_SHADOW_COLOR,
    OUTLINE_COLOR,
    TEXT_COLOR,
    VIEW_HEIGHT,
    VIEW_WIDTH,
)

BUTTON_X = VIEW_WIDTH // 2 - 32
BUTTON_Y = VIEW_HEIGHT // 2 + 13
BUTTON_WIDTH = 64
BUTTON_HEIGHT = 20


class Menu:
    def start_clicked(self, pointer):
        x, y = to_view(*pointer)
        return (
            BUTTON_X <= x < BUTTON_X + BUTTON_WIDTH
            and BUTTON_Y <= y < BUTTON_Y + BUTTON_HEIGHT
        )

    def draw(self, surface, pointer):
        """Draw the title, hint and button on the pixel-art surface."""
        hovered = pointer is not None and self.start_clicked(pointer)

        draw_text(surface, "GRAVITY", (VIEW_WIDTH // 2 - 42, 60), TEXT_COLOR, 2)
        draw_text(surface, "BUBBLE", (VIEW_WIDTH // 2 - 36, 82), TEXT_COLOR, 2)
        draw_text(surface, "CLICK TO POP", (VIEW_WIDTH // 2 - 36, 112), TEXT_COLOR)

        pixel_rect(
            surface, MENU_SHADOW_COLOR,
            BUTTON_X + 2, BUTTON_Y + 3, BUTTON_WIDTH, BUTTON_HEIGHT,
        )
        pixel_rect(
            surface, OUTLINE_COLOR,
            BUTTON_X - 1, BUTTON_Y - 1, BUTTON_WIDTH + 2, BUTTON_HEIGHT + 2,
        )
        pixel_rect(
            surface, MENU_BUTTON_HOVER if hovered else MENU_BUTTON_COLOR,
            BUTTON_X, BUTTON_Y, BUTTON_WIDTH, BUTTON_HEIGHT,
        )
        draw_text(
            surface, "START", (BUTTON_X + 17, BUTTON_Y + 6), FACE_COLOR
        )
