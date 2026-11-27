"""Tunable constants shared by the game modules.

Physics values are in screen pixels; drawing helpers divide them by
``PIXEL_SCALE`` when they render to the small pixel-art surface.
"""

# Display and timing
WIDTH = 600
HEIGHT = 500
FPS = 60
MAX_FRAME_STEP = 3.0

# Everything is drawn small, then scaled up with nearest-neighbour pixels.
PIXEL_SCALE = 2
VIEW_WIDTH = WIDTH // PIXEL_SCALE
VIEW_HEIGHT = HEIGHT // PIXEL_SCALE

# World and spawning
GRAVITY = 0.09
WALL_BOUNCE = 0.85
COLLISION_BOUNCE = 0.9
SPAWN_FRAMES = 30
POINTS_PER_CLICK = 1
MIN_RADIUS = 24
MAX_RADIUS = 44
MIN_SPEED = 0.5
MAX_SPEED = 2.5
MAX_DRIFT = 1.5

# Bubble burst effect
BURST_PARTICLES = 20
BURST_SPEED_MIN = 1.5
BURST_SPEED_MAX = 4.5
BURST_LIFETIME = 30
BURST_GRAVITY = 0.12
BURST_DRAG = 0.93
RING_LIFETIME = 20
RING_GROWTH = 2.0
RING_DOTS = 16
FLASH_LIFETIME = 10
POP_FACE_LIFETIME = 10

# Pop sound
POP_VOLUME = 0.35
POP_SAMPLE_RATE = 44100
POP_DURATION = 0.12

# Colours and UI positions
BACKGROUND = (0, 0, 0)
TEXT_COLOR = (235, 235, 220)
OUTLINE_COLOR = (20, 20, 28)
FACE_COLOR = (24, 22, 32)
FLASH_COLOR = (255, 250, 220)
SCORE_POS = (3, 3)
MENU_BUTTON_COLOR = (96, 200, 216)
MENU_BUTTON_HOVER = (206, 248, 252)
MENU_SHADOW_COLOR = (36, 106, 132)

# Each bubble gets one of these (base, shade, highlight) retro palettes.
BUBBLE_PALETTES = (
    ((96, 200, 216), (36, 106, 132), (206, 248, 252)),  # cyan
    ((236, 124, 152), (146, 48, 82), (255, 210, 222)),  # pink
    ((242, 196, 84), (154, 106, 24), (255, 244, 186)),  # yellow
    ((138, 188, 104), (54, 106, 62), (214, 244, 188)),  # green
    ((168, 136, 218), (88, 58, 148), (230, 214, 255)),  # purple
    ((238, 148, 88), (150, 68, 32), (255, 220, 178)),  # orange
)
