# Gravity Bubble

A small web game made with Python, PyScript and Pygame. The Python game code is in `game.py`.

Bubbles fall from the sky in many colors. Each one has a small pixel face: it blinks
and looks at the pointer when you hover over it, then pulls a startled face as it pops.
Click a bubble to blow it apart into square shards, a stepped shockwave and a flash,
with a pop sound. Each burst awards `POINTS_PER_CLICK` points (set in `settings.py`,
default 1). The graphics are drawn in code on a small surface and scaled up with hard
pixels, and the sound is synthesised too, so there are no image or audio files to
download. The game opens on a pixel menu; click START to clear the field and begin.

## Play in the browser

The game loads its Python modules through PyScript, so it must be served over HTTP
(opening `index.html` directly from disk will not work).

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/> in your browser.

The first load downloads Python and Pygame-CE (a few MB), so it can take a while
before the bubbles show up. A simple loading spinner is shown while it starts,
and a service worker (`sw.js`) caches the PyScript/Pyodide files so later visits
start much faster. Service workers need `http://localhost` or HTTPS; on a plain
HTTP address the game still works, it just does not get the extra cache.

Files:

- `index.html` – page and `<script type="py-game">` entry point
- `game.py` – game loop, input and score
- `menu.py` – pixel start screen and START button
- `bubble.py` – bubble object (movement, drawing, hit testing)
- `physics.py` – gravity, wall bounce and bubble collisions
- `effects.py` – pixel shards, shockwave and flash when a bubble pops
- `pixelart.py` – pixel drawing helpers and the tiny bitmap font
- `sound.py` – synthesised pop sound effect
- `settings.py` – tunable constants
- `pyscript.json` – tells PyScript to copy the Python modules into its virtual filesystem
- `sw.js` – service worker that caches the Python/Pygame runtime between visits

All Python modules live beside `index.html` so PyScript can import them by name. A new
module must also be listed in `pyscript.json` to be copied into the browser's virtual
filesystem.

The page title uses the [Grape Squishy](https://www.dafont.com/grape-squishy.font)
font by Khurasan. It is loaded from CDNFonts and is free for personal use only. The
in-game score uses the built-in bitmap font in `pixelart.py`.

## Play on the desktop

If you have `pygame` installed, you can also run the game locally:

```bash
python3 game.py
```
