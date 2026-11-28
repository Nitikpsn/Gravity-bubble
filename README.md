# Gravity Bubble

A small pixel-art bubble-popping game. Bubbles fall, blink, follow the pointer when you
hover, and burst into square shards with a synthesised pop. There are two builds with the
same rules and matching module layouts: a browser build in TypeScript and a desktop build
in Python.

## Play

Browser (from the project folder):

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. ES modules need HTTP, so opening `index.html` from
disk will not work. The service worker caches the game for offline use.

Desktop (needs `pygame`):

```bash
python3 game.py
```

## Controls

- **Click / tap a bubble** — pop it, +1 point
- **SPEED** — cycle SLOW 0.65x / NORMAL 1x / FAST 1.4x; the choice is remembered in the browser
- **II or Esc** — pause / resume
- **Pause menu** — RESUME, RESTART, SPEED, MENU

## Build the browser version

`dist/` is committed, so the page runs without a build step. To change it, edit `src/`
and rebuild:

```bash
npm install
npm run build      # or: npm run watch
```

## Layout

| Browser (`src/`) | Desktop | Purpose |
| --- | --- | --- |
| `settings.ts` | `settings.py` | tuning constants |
| `pixelart.ts` | `pixelart.py` | pixel drawing and bitmap font |
| `bubble.ts` | `bubble.py` | bubble art, faces, hit test |
| `physics.ts` | `physics.py` | gravity, walls, collisions |
| `effects.ts` | `effects.py` | pop shards, ring, flash |
| `sound.ts` | `sound.py` | synthesised pop |
| `menu.ts` | `menu.py` | menus, HUD, speed buttons |
| `game.ts` | `game.py` | loop, input, state |

`src/random.ts` is the JS equivalent of Python's `random`, and `dist/` holds the compiled
browser modules. `index.html`, `styles.css` and `sw.js` are the page shell.

The title font is [Fredoka](https://fonts.google.com/specimen/Fredoka) by Angana Rauson and
the Fredoka contributors, loaded from Google Fonts under the SIL Open Font License 1.1.
In-game text uses the built-in bitmap font.
