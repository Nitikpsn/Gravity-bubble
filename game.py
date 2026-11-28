"""Desktop build: game loop, input, state and rendering."""

import pygame

from bubble import Bubble
from effects import Burst, draw_bursts, update_bursts
from menu import button_at, draw_hud, draw_intro, draw_pause
from physics import update_bubbles
from pixelart import draw_text
from settings import (
    BACKGROUND,
    DEFAULT_SPEED_INDEX,
    FPS,
    HEIGHT,
    MAX_BUBBLES,
    MAX_BURSTS,
    MAX_FRAME_STEP,
    POINTS_PER_CLICK,
    SCORE_POS,
    SPAWN_FRAMES,
    SPEED_PRESETS,
    TEXT_COLOR,
    VIEW_HEIGHT,
    VIEW_WIDTH,
    WIDTH,
)
from sound import init as init_audio, play_pop

STEP_MS = 1000 / FPS


class Game:
    def __init__(self):
        pygame.display.init()
        self.screen = pygame.display.set_mode((WIDTH, HEIGHT))
        pygame.display.set_caption("Gravity Bubble")
        self.view = pygame.Surface((VIEW_WIDTH, VIEW_HEIGHT))
        self.clock = pygame.time.Clock()

        self.bubbles = []
        self.bursts = []
        self.score = 0
        self.timer = 0.0
        self.speed_index = DEFAULT_SPEED_INDEX
        self.playing = False
        self.paused = False
        self.running = True

    @property
    def speed(self):
        return SPEED_PRESETS[self.speed_index][1]

    def speed_label(self, short=False):
        name, factor = SPEED_PRESETS[self.speed_index]
        return f"SPD {factor:g}X" if short else f"SPEED: {name} {factor:g}X"

    def start(self):
        self.bubbles.clear()
        self.bursts.clear()
        self.score = 0
        self.timer = 0.0
        self.playing = True
        self.paused = False

    def cycle_speed(self):
        previous = self.speed
        self.speed_index = (self.speed_index + 1) % len(SPEED_PRESETS)
        ratio = self.speed / previous
        for bubble in self.bubbles:
            bubble.vy *= ratio

    def handle_events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
            elif event.type == pygame.KEYDOWN and event.key == pygame.K_ESCAPE:
                if self.playing:
                    self.paused = not self.paused
            elif event.type == pygame.MOUSEBUTTONDOWN:
                self.click(event.pos)

    def click(self, pos):
        if not self.playing:
            action = button_at(pos, ("start", "speed_menu"))
            if action == "start":
                self.start()
            elif action == "speed_menu":
                self.cycle_speed()
            return

        if self.paused:
            action = button_at(pos, ("resume", "restart", "speed_pause", "home"))
            if action == "resume":
                self.paused = False
            elif action == "restart":
                self.start()
            elif action == "speed_pause":
                self.cycle_speed()
            elif action == "home":
                self.playing = False
                self.paused = False
            return

        action = button_at(pos, ("speed_hud", "pause"))
        if action == "pause":
            self.paused = True
        elif action == "speed_hud":
            self.cycle_speed()
        else:
            # The click belongs to the bubble it is most centred on, so a
            # larger bubble behind a small one cannot steal the pop.
            target = -1
            best = float("inf")
            for i in range(len(self.bubbles) - 1, -1, -1):
                bubble = self.bubbles[i]
                if not bubble.clicked(*pos):
                    continue
                score = bubble.distance_squared(*pos) / (bubble.radius * bubble.radius)
                if score < best:
                    best = score
                    target = i
            if target >= 0:
                bubble = self.bubbles.pop(target)
                if len(self.bursts) >= MAX_BURSTS:
                    self.bursts.pop(0)
                self.bursts.append(Burst(bubble))
                play_pop()
                self.score += POINTS_PER_CLICK

    def update(self, dt):
        self.timer += dt
        if self.timer >= SPAWN_FRAMES:
            self.timer -= SPAWN_FRAMES
            if len(self.bubbles) < MAX_BUBBLES:
                self.bubbles.append(Bubble(self.speed))

        update_bubbles(self.bubbles, dt, self.speed)
        self.bubbles[:] = [bubble for bubble in self.bubbles if not bubble.offscreen()]
        for bubble in self.bubbles:
            bubble.update(dt)
        update_bursts(self.bursts, dt)

    def draw(self):
        pointer = pygame.mouse.get_pos()
        self.view.fill(BACKGROUND)

        if self.playing or self.paused:
            for bubble in self.bubbles:
                bubble.draw(self.view, None if self.paused else pointer)
            draw_bursts(self.view, self.bursts)
            draw_text(self.view, f"SCORE {self.score}", SCORE_POS, TEXT_COLOR)
            if self.paused:
                draw_pause(self.view, pointer, self.speed_label())
            else:
                draw_hud(self.view, pointer, self.speed_label(short=True))
        else:
            draw_intro(self.view, pointer, self.speed_label())

        pygame.transform.scale(self.view, (WIDTH, HEIGHT), self.screen)
        pygame.display.flip()

    def run(self):
        init_audio()
        accumulator = 0.0
        while self.running:
            self.handle_events()
            elapsed = self.clock.tick(FPS)
            # Fixed 60 Hz steps keep collisions stable after a slow frame;
            # capping the backlog avoids a catch-up spiral when lagging.
            accumulator = min(accumulator + elapsed, STEP_MS * MAX_FRAME_STEP)
            if self.playing and not self.paused:
                while accumulator >= STEP_MS:
                    self.update(1.0)
                    accumulator -= STEP_MS
            else:
                accumulator = 0.0
            self.draw()
        pygame.quit()


if __name__ == "__main__":
    Game().run()
