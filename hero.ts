import knightSheetUrl from "./assets/knight-sheet.png";
import { TILE_SIZE } from "./level1";
import type { GridCoords } from "./level1";

export class Knight {
    x = 0;
    y = 0;
    speed = 120;
    private img = new Image();

    constructor(spawn: GridCoords) {
        this.img.src = knightSheetUrl;
        this.setSpawn(spawn);
    }

    setSpawn(spawn: GridCoords) {
        this.x = spawn.x * TILE_SIZE;
        this.y = spawn.y * TILE_SIZE;
    }

    move(dt: number, pressedKeys: Set<string>) {
        let dx = 0;
        let dy = 0;

        if (pressedKeys.has("KeyW")||pressedKeys.has("ArrowUp")) dy -= 1;
        if (pressedKeys.has("KeyS")||pressedKeys.has("ArrowDown")) dy += 1;
        if (pressedKeys.has("KeyD")||pressedKeys.has("ArrowRight")) dx += 1;
        if (pressedKeys.has("KeyA")||pressedKeys.has("ArrowLeft")) dx -= 1;

        if (dx !== 0 && dy !== 0) {
            dx *= Math.SQRT1_2;
            dy *= Math.SQRT1_2;
        }

        const distance = this.speed * dt;
        this.x += dx * distance;
        this.y += dy * distance;
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (!this.img.complete || this.img.naturalWidth === 0) return;
        ctx.drawImage(this.img, 0, 0, 15, 19, Math.round(this.x), Math.round(this.y), 24, 30);
    }
}