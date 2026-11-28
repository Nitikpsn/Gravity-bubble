export type State = "menu" | "playing" | "paused";

interface Actions {
  start(): void;
  pause(): void;
  resume(): void;
  restart(): void;
  home(): void;
  cycleSpeed(): void;
}

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) {
    throw new Error(`Missing #${id}`);
  }
  return node as T;
}

export function createMenu(actions: Actions) {
  const canvas = el<HTMLCanvasElement>("canvas");
  const hud = el<HTMLElement>("hud");
  const score = el<HTMLElement>("score");
  const menuPage = el<HTMLElement>("menu-page");
  const pausePage = el<HTMLElement>("pause-page");
  const startButton = el<HTMLButtonElement>("start-button");
  const resumeButton = el<HTMLButtonElement>("resume-button");
  const restartButton = el<HTMLButtonElement>("restart-button");
  const homeButton = el<HTMLButtonElement>("home-button");
  const pauseButton = el<HTMLButtonElement>("pause-button");
  const hudSpeed = el<HTMLButtonElement>("speed-button");
  const menuSpeed = el<HTMLButtonElement>("menu-speed-button");
  const pauseSpeed = el<HTMLButtonElement>("pause-speed-button");

  startButton.addEventListener("click", actions.start);
  restartButton.addEventListener("click", actions.restart);
  resumeButton.addEventListener("click", actions.resume);
  pauseButton.addEventListener("click", actions.pause);
  homeButton.addEventListener("click", actions.home);
  for (const button of [hudSpeed, menuSpeed, pauseSpeed]) {
    button.addEventListener("click", actions.cycleSpeed);
  }

  return {
    show(state: State): void {
      menuPage.hidden = state !== "menu";
      pausePage.hidden = state !== "paused";
      pauseButton.hidden = state !== "playing";
      hud.hidden = state === "menu";

      if (state === "menu") {
        startButton.focus();
      } else if (state === "paused") {
        resumeButton.focus();
      } else {
        canvas.focus();
      }
    },

    setSpeed(label: string): void {
      hudSpeed.textContent = label;
      hudSpeed.title = `Bubble speed: ${label} (click to change)`;
      menuSpeed.textContent = `SPEED: ${label}`;
      pauseSpeed.textContent = `SPEED: ${label}`;
    },

    setScore(value: number): void {
      score.textContent = `SCORE ${value}`;
    },
  };
}
