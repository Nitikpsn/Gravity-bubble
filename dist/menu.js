function el(id) {
    const node = document.getElementById(id);
    if (!node) {
        throw new Error(`Missing #${id}`);
    }
    return node;
}
export function createMenu(actions) {
    const canvas = el("canvas");
    const hud = el("hud");
    const score = el("score");
    const menuPage = el("menu-page");
    const pausePage = el("pause-page");
    const startButton = el("start-button");
    const resumeButton = el("resume-button");
    const restartButton = el("restart-button");
    const homeButton = el("home-button");
    const pauseButton = el("pause-button");
    const hudSpeed = el("speed-button");
    const menuSpeed = el("menu-speed-button");
    const pauseSpeed = el("pause-speed-button");
    startButton.addEventListener("click", actions.start);
    restartButton.addEventListener("click", actions.restart);
    resumeButton.addEventListener("click", actions.resume);
    pauseButton.addEventListener("click", actions.pause);
    homeButton.addEventListener("click", actions.home);
    for (const button of [hudSpeed, menuSpeed, pauseSpeed]) {
        button.addEventListener("click", actions.cycleSpeed);
    }
    return {
        show(state) {
            menuPage.hidden = state !== "menu";
            pausePage.hidden = state !== "paused";
            pauseButton.hidden = state !== "playing";
            hud.hidden = state === "menu";
            if (state === "menu") {
                startButton.focus();
            }
            else if (state === "paused") {
                resumeButton.focus();
            }
            else {
                canvas.focus();
            }
        },
        setSpeed(label) {
            hudSpeed.textContent = label;
            hudSpeed.title = `Bubble speed: ${label} (click to change)`;
            menuSpeed.textContent = `SPEED: ${label}`;
            pauseSpeed.textContent = `SPEED: ${label}`;
        },
        setScore(value) {
            score.textContent = `SCORE ${value}`;
        },
    };
}
