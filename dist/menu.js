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
    const health = el("health");
    const hearts = Array.from(health.querySelectorAll(".heart"));
    const menuPage = el("menu-page");
    const pausePage = el("pause-page");
    const gameoverPage = el("gameover-page");
    const gameoverScore = el("gameover-score");
    const startButton = el("start-button");
    const resumeButton = el("resume-button");
    const restartButton = el("restart-button");
    const homeButton = el("home-button");
    const pauseButton = el("pause-button");
    const hudSpeed = el("speed-button");
    const menuSpeed = el("menu-speed-button");
    const pauseSpeed = el("pause-speed-button");
    const gameoverRestartButton = el("gameover-restart-button");
    const gameoverMenuButton = el("gameover-menu-button");
    startButton.addEventListener("click", actions.start);
    restartButton.addEventListener("click", actions.restart);
    resumeButton.addEventListener("click", actions.resume);
    pauseButton.addEventListener("click", actions.pause);
    homeButton.addEventListener("click", actions.home);
    gameoverRestartButton.addEventListener("click", actions.restart);
    gameoverMenuButton.addEventListener("click", actions.home);
    for (const button of [hudSpeed, menuSpeed, pauseSpeed]) {
        button.addEventListener("click", actions.cycleSpeed);
    }
    return {
        show(state) {
            menuPage.hidden = state !== "menu";
            pausePage.hidden = state !== "paused";
            gameoverPage.hidden = state !== "gameover";
            pauseButton.hidden = state !== "playing";
            hud.hidden = state === "menu" || state === "gameover";
            if (state === "menu") {
                startButton.focus();
            }
            else if (state === "paused") {
                resumeButton.focus();
            }
            else if (state === "gameover") {
                gameoverRestartButton.focus();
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
            gameoverScore.textContent = `SCORE ${value}`;
        },
        setHealth(value) {
            for (let i = 0; i < hearts.length; i++) {
                hearts[i].classList.toggle("lost", i >= value);
            }
        },
    };
}
