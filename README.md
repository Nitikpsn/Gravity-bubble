<p align="center">
  <img src="Gravity%20Bubble%20Pixel%20Banner.png" alt="Gravity Bubble pixel-art banner" width="100%" />
</p>

<h1 align="center">Gravity Bubble</h1>

<p align="center">
  A tiny pixel-art bubble popper<br />
  Gravity is the bad guy<br />
  Your cursor is the hero
</p>

---

## About

- Gravity Bubble is a small fast arcade game about popping bubbles
- Bubbles fall from the top and drift and bounce around
- You pop them before they leave the screen
- Every pop gives one point
- No story mode and no long setup
- Web build uses TypeScript and HTML5 Canvas
- Desktop build uses Python and pygame inside the `py/` folder
- Both builds are open source under the MIT license

## Brief

- Bubbles spawn from the top and fall under gravity
- They drift sideways and collide with each other
- The screen can hold around 40 bubbles at once
- Click or tap a bubble to pop it
- A pop makes particles plus a ring and a short sound
- Each pop adds one point
- Missed bubbles fall off the bottom and disappear
- There are three speed settings: SLOW / NORMAL / FAST
- The game remembers your speed choice
- Physics runs at fixed 60 Hz steps for stable collisions

## How the Assets Are Made

- Almost everything is drawn in code
- Bubbles use layered pixel circles for outline / shade / body / shine
- Each size and color combo becomes a small cached canvas sprite
- The palette has six themes: cyan / pink / yellow / green / purple / orange
- Each theme has three tones: base / shade / light
- A pop throws 20 particles plus a fading ring and flash
- The pixel font is a 5×7 bitmap defined by hand
- Pop sounds are made at runtime with Web Audio
- No audio files are needed
- The banner is the only image file in the repo
- The canvas renders at half size and scales up with crisp pixel edges

## How to Play

### Goal

- Pop as many bubbles as you can
- One bubble gives one point

### Controls

| Action | Input |
| --- | --- |
| Pop a bubble | Click or tap it |
| Pause or resume | `Esc` |
| Change speed | Click the speed button |
| Pause from the HUD | Click the `II` button |
| Back to the menu | Pause then `MENU` |

### Tips

- The game pauses itself when you switch tabs
- The speed button cycles through SLOW / NORMAL / FAST
- Aim near the center of a bubble
- The click goes to the bubble closest to its middle
- Big bubbles can block small ones behind them
- Faster speed does not change points per pop

## Run It Locally

### Web build

```bash
npm install
npm run build
```

- Open `index.html` in your browser
- Or serve the folder with `python -m http.server 8000`
- Then open `http://localhost:8000`
- Use `npm run watch` to rebuild while editing

### Desktop build

```bash
pip install pygame
cd py
python game.py
```

## Credits

- Built with TypeScript and Canvas plus Python and pygame
- Web and desktop builds share the same rules and feel
- Licensed under the [MIT License](LICENSE)

<p align="center"><strong>Made with ❤️ by Nitik Paswan</strong></p>
