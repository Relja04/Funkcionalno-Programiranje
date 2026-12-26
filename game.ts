import { setUp } from "./setup";
import { keys } from "./input";
import { Knight } from "./hero";
import { drawLevel } from "./map";
import { level1 } from "./level1";
import { editor } from "./editor";

const editorEnabled = new URL(window.location.href).searchParams.has("editor");
if (!editorEnabled) {
    document.querySelectorAll<HTMLElement>(".editor").forEach((el) => {
        el.style.display = "none";
    });
}

const { canvas, ctx } = setUp("gameCanvas");
ctx.imageSmoothingEnabled = false;

export const knight = new Knight(level1.spawn);
let lastTime = performance.now();

function gameLoop(currentTime: number) {
    const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
    lastTime = currentTime;

    knight.move(dt, keys);

    ctx.fillStyle = "#040720";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawLevel(level1, ctx);
    knight.draw(ctx);

    if (editorEnabled) {
        editor.draw();
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);