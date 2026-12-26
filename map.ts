import tilesetSheetUrl from "./assets/tileset-dungeon.png";
import { TILE_SIZE } from "./level1";
import type { LevelData } from "./level1";

export const tilesetImg = new Image();
tilesetImg.src = tilesetSheetUrl;

function drawTile(tileId: string, gridX: number, gridY: number, level: LevelData, ctx: CanvasRenderingContext2D) {
    const tile = level.tiles[tileId];
    if (!tile) return;

    ctx.drawImage(
        tilesetImg,
        tile.x * TILE_SIZE,
        tile.y * TILE_SIZE,
        TILE_SIZE,
        TILE_SIZE,
        gridX * TILE_SIZE,
        gridY * TILE_SIZE,
        TILE_SIZE,
        TILE_SIZE
    );
}

export function drawMap(level: LevelData, ctx: CanvasRenderingContext2D) {
    for (let y = 0; y < level.map.length; y++) {
        const row = level.map[y];
        if (!row) continue;

        for (let x = 0; x < row.length; x++) {
            const tileId = row[x];
            if (tileId) {
                drawTile(tileId, x, y, level, ctx);
            }
        }
    }
}

export function drawObjects(level: LevelData, ctx: CanvasRenderingContext2D) {
    for (const obj of level.objects) {
        drawTile(obj.id, obj.x, obj.y, level, ctx);
    }
}

export function drawLevel(level: LevelData, ctx: CanvasRenderingContext2D) {
    if (!tilesetImg.complete || tilesetImg.naturalWidth === 0) return;

    drawMap(level, ctx);
    drawObjects(level, ctx);
}