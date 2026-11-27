"""Small pixel-art primitives shared by the game objects.

Everything is drawn on a low-resolution surface and scaled up by ``game.py``,
so the chunky pixels are real pixels rather than a filter on top of artwork.
"""

import pygame

from settings import PIXEL_SCALE

FONT_ADVANCE = 6  # 5 pixels per glyph plus one pixel of spacing


# 5x7 bitmap font, modelled after the tiny type used in early arcade games.
_FONT = {
    " ": (".....", ".....", ".....", ".....", ".....", ".....", "....."),
    "?": (".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."),
    ":": (".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."),
    "0": (".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."),
    "1": ("..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."),
    "2": (".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"),
    "3": ("####.", "....#", "....#", ".###.", "....#", "....#", "####."),
    "4": ("...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."),
    "5": ("#####", "#....", "#....", "####.", "....#", "....#", "####."),
    "6": ("..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."),
    "7": ("#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."),
    "8": (".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."),
    "9": (".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."),
    "A": (".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"),
    "B": ("####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."),
    "C": (".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."),
    "D": ("####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."),
    "E": ("#####", "#....", "#....", "####.", "#....", "#....", "#####"),
    "F": ("#####", "#....", "#....", "####.", "#....", "#....", "#...."),
    "G": (".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."),
    "H": ("#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"),
    "I": ("#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"),
    "J": ("..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."),
    "K": ("#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"),
    "L": ("#....", "#....", "#....", "#....", "#....", "#....", "#####"),
    "M": ("#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#"),
    "N": ("#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"),
    "O": (".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."),
    "P": ("####.", "#...#", "#...#", "####.", "#....", "#....", "#...."),
    "Q": (".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"),
    "R": ("####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"),
    "S": (".####", "#....", "#....", ".###.", "....#", "....#", "####."),
    "T": ("#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."),
    "U": ("#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."),
    "V": ("#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."),
    "W": ("#...#", "#...#", "#...#", "#...#", "#.#.#", "##.##", "#...#"),
    "X": ("#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"),
    "Y": ("#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."),
    "Z": ("#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"),
}


def to_view(x, y):
    """Convert game coordinates to pixel-art surface coordinates."""
    return (int(round(x / PIXEL_SCALE)), int(round(y / PIXEL_SCALE)))


def view_radius(radius):
    return max(1, int(round(radius / PIXEL_SCALE)))


def pixel_rect(surface, color, x, y, width, height):
    pygame.draw.rect(
        surface,
        color,
        (int(x), int(y), max(1, int(width)), max(1, int(height))),
    )


def pixel_circle(surface, color, pos, radius, width=0):
    pygame.draw.circle(
        surface, color, (int(pos[0]), int(pos[1])), max(1, int(radius)), width
    )


def faded(color, amount, steps=4):
    """Fade a colour in a few discrete steps so it stays pixel-art crisp."""
    level = max(0, min(steps - 1, int(amount * steps)))
    factor = level / (steps - 1)
    return tuple(int(channel * factor) for channel in color)


def draw_text(surface, value, pos, color, scale=1):
    """Write text with the bitmap font; ``pos`` is a surface pixel."""
    x, y = pos
    for char in str(value).upper():
        glyph = _FONT.get(char, _FONT["?"])
        for row, bits in enumerate(glyph):
            for column, bit in enumerate(bits):
                if bit == "#":
                    pixel_rect(
                        surface, color,
                        x + column * scale, y + row * scale,
                        scale, scale,
                    )
        x += FONT_ADVANCE * scale


def draw_pop_face(surface, x, y, size, color):
    """Startled face (X eyes and an open mouth) drawn on the pop flash."""
    gap = max(2, size // 2)
    eye_y = y - max(1, size // 4)
    for eye_x in (x - gap, x + gap - 3):
        for i in range(3):
            pixel_rect(surface, color, eye_x + i, eye_y + i, 1, 1)
            pixel_rect(surface, color, eye_x + 2 - i, eye_y + i, 1, 1)
    pixel_rect(surface, color, x - 1, y + max(1, size // 3), 2, 2)
