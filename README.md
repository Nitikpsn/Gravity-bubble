<p align="center">
  <img src="Gravity%20Bubble%20Pixel%20Banner.png" alt="Gravity Bubble pixel-art banner" width="100%" />
</p>

<p align="right">
  <img src="Gravity%20bubble.png" alt="Gravity Bubble mini zine" width="150" />
</p>

<h1 align="center">Gravity Bubble</h1>

<p align="center">
  <a href="https://nitikpsn.itch.io/gravity-bubble"><strong>▶ Play Gravity Bubble in your browser</strong></a>
</p>

---

## Screen

| Start Menu | Gameplay |
| :---: | :---: |
| <img src="menu.png" alt="Gravity Bubble start menu with START and speed buttons" width="100%" /> | <img src="gameplay.png" alt="Gravity Bubble gameplay with falling bubbles, score, and health hearts" width="100%" /> |
| <img src="pause.png" alt="Gravity Bubble pause menu with resume, restart, speed, and menu buttons" width="100%" /><br>**Pause Menu** | <img src="game-over.png" alt="Gravity Bubble game over screen with final score" width="100%" /><br>**Game Over** |

## Description

**Gravity Bubble** is a fast pick-up-and-play arcade game about popping bubbles before gravity drags them off the bottom of the screen Bubbles spawn at the top, drift sideways, bounce off each other, and keep falling, so the play area fills up quickly and every click counts.

## About

- Gravity Bubble is a small fast arcade game about popping bubbles
- Bubbles fall from the top and drift and bounce around
- You pop them before they leave the screen
- Every pop gives one point
- No story mode and no long setup
- Web build uses TypeScript and HTML5 Canvas
- Desktop build uses Python and pygame inside the `py/` folder
- Both builds are open source under the MIT license

## about bubble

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
- The canvas renders at half size and scales up with crisp pixel 

## Play

** [Play Gravity Bubble on itch.io](https://nitikpsn.itch.io/gravity-bubble)**

- No install and no download needed
- Runs in the browser on desktop and mobile
- Free to play

## How to Play

Open the game, press **START**, and pop bubbles before they fall off the bottom of the screen.

### Goal

- Pop as many bubbles as you can before they leave the screen
- Each popped bubble gives one point
- Missed bubbles simply fall away; there is no penalty

### Controls

| Action | Input |
| --- | --- |
| Start the game | Click or tap **START** |
| Pop a bubble | Click or tap it |
| Pause or resume | Press `Esc` or click the `II` button |
| Change speed | Click the speed button |
| Restart | Pause, then click **RESTART** |
| Back to the menu | Pause, then click **MENU** |

### Tips

- The game pauses itself when you switch tabs
- The speed button cycles through SLOW / NORMAL / FAST
- Aim near the center of a bubble to pop it
- The click goes to the bubble closest to its middle
- Big bubbles can block small ones behind them
- Faster speed does not change points per pop
- Try to clear bubbles before they reach the bottom

## Credits

- ** [ inpiration this yt video ](https://youtu.be/YJ9aYpvIJzQ?si=T861bxZbspGTBLVd) **
- gemani for physics
- Licensed under the [MIT License](LICENSE)
- cHAt gpt made this banner 
- quilbot for better readme grammer 
- canva for zine art 


<p align="center"><strong>Made with ♡ by Nitik</strong></p>
