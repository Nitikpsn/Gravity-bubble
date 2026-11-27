"""Entry point: owns the game loop, input, state and final rendering."""

import asyncio
import time

import pygame

from bubble import Bubble
from effects import Burst, draw_bursts, update_bursts
from menu import Menu
from pixelart import draw_text
from physics import update_bubbles
from settings import (
    WIDTH,
    HEIGHT,
    VIEW_WIDTH,
    VIEW_HEIGHT,
    FPS,
    SPAWN_FRAMES,
    POINTS_PER_CLICK,
    MAX_FRAME_STEP,
    BACKGROUND,
    TEXT_COLOR,
    SCORE_POS,
)
from sound import play_pop

pygame.display.init()

# Bubbles are drawn on ``view``, then blown up to fill ``screen``.
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Gravity Bubble")
view = pygame.Surface((VIEW_WIDTH, VIEW_HEIGHT))

# Mutable game state.
bubbles = []
bursts = []
score = 0
timer = 0
menu = Menu()


def hide_loading():
    """Remove the page spinner once the first frame is ready (PyScript only)."""
    try:
        from pyscript import document
        loading = document.getElementById("loading")
        if loading:
            loading.remove()
    except Exception:
        pass


async def main():
    """Run one frame per tick, awaited so PyScript's browser loop stays free."""
    global score, timer
    running = True
    playing = False
    loading_visible = True
    last = time.perf_counter()

    while running:
        start = time.perf_counter()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.MOUSEBUTTONDOWN:
                if not playing:
                    if menu.start_clicked(event.pos):
                        bubbles.clear()
                        bursts.clear()
                        score = 0
                        timer = 0
                        playing = True
                else:
                    for b in bubbles[:]:
                        if b.clicked(*event.pos):
                            bubbles.remove(b)
                            bursts.append(Burst(b))
                            play_pop()
                            score += POINTS_PER_CLICK
                            break

        now = time.perf_counter()
        dt = min(max((now - last) * FPS, 0), MAX_FRAME_STEP)
        last = now

        if playing:
            timer += dt
            if timer >= SPAWN_FRAMES:
                bubbles.append(Bubble())
                timer -= SPAWN_FRAMES

            update_bubbles(bubbles, dt)
            bubbles[:] = [b for b in bubbles if not b.offscreen()]
            for b in bubbles:
                b.update(dt)
            update_bursts(bursts, dt)

        pointer = pygame.mouse.get_pos()
        view.fill(BACKGROUND)
        if playing:
            for b in bubbles:
                b.draw(view, pointer)
            draw_bursts(view, bursts)
            draw_text(view, f"SCORE {score}", SCORE_POS, TEXT_COLOR)
        else:
            menu.draw(view, pointer)
        pygame.transform.scale(view, (WIDTH, HEIGHT), screen)
        pygame.display.flip()

        if loading_visible:
            hide_loading()
            loading_visible = False

        await asyncio.sleep(max(0, 1 / FPS - (time.perf_counter() - start)))


try:
    asyncio.get_running_loop()
    asyncio.create_task(main())
except RuntimeError:
    asyncio.run(main())
