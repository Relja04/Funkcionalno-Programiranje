import { setUp } from "./setup";
import { mouse } from "./input";
import { knight } from "./game";
import { level1, TILE_SIZE } from "./level1";
import type { LevelData } from "./level1";
import { tilesetImg } from "./map";

const TILE_SELECTOR_SIZE = 512;
const DELETE_TILE_ID = "delete";
const VOID_TILE_ID = "11";

const { ctx: ctxEditor, canvas: canvasEditor } = setUp("tileSelectorCanvas");
const { ctx: ctxGame, canvas: canvasGame } = setUp("gameCanvas");
const { ctx: ctxSelectedTile, canvas: canvasSelectedTile } = setUp("selectedTileCanvas");

ctxSelectedTile.imageSmoothingEnabled = false;

interface Coords {
    x: number;
    y: number;
}

interface SelectedTile {
    id: string;
    coords: Coords;
}

//Keš
const selectorCache = document.createElement("canvas");
selectorCache.width = TILE_SELECTOR_SIZE;
selectorCache.height = TILE_SELECTOR_SIZE;
const cacheCtx = selectorCache.getContext("2d")!;
let isSelectorCached = false;

function buildSelectorCache() {
    cacheCtx.fillStyle = "AliceBlue";
    cacheCtx.fillRect(0, 0, TILE_SELECTOR_SIZE, TILE_SELECTOR_SIZE);

    if (tilesetImg.complete && tilesetImg.naturalWidth > 0) {
        cacheCtx.drawImage(tilesetImg, 0, 0);
        isSelectorCached = true;
    }

    cacheCtx.strokeStyle = "Grey";
    cacheCtx.beginPath();
    for (let i = 1; i < TILE_SELECTOR_SIZE / TILE_SIZE; i++) {
        const pos = i * TILE_SIZE;
        cacheCtx.moveTo(pos, 0);
        cacheCtx.lineTo(pos, TILE_SELECTOR_SIZE);
        cacheCtx.moveTo(0, pos);
        cacheCtx.lineTo(TILE_SELECTOR_SIZE, pos);
    }
    cacheCtx.stroke();
}

export const editor = {
    selected: null as SelectedTile | null,
    mouseDown: false,

    draw() {
        const mouseReleased = this.mouseDown && !mouse.down;
        this.mouseDown = mouse.down;

        this.drawTileSelector();

        const selectorCoords = this.getHoveredTileCoords(canvasEditor);
        if (selectorCoords !== null) {
            this.highlightTile(selectorCoords, ctxEditor, "Lime");

            if (mouseReleased) {
                this.selectTile(selectorCoords);
                this.drawPreview(selectorCoords);
                this.updateForm();
            }
        }

        const gameCoords = this.getHoveredTileCoords(canvasGame);
        if (gameCoords !== null) {
            this.highlightTile(gameCoords, ctxGame, "Red");

            if (mouseReleased && this.selected !== null) {
                this.updateMap(gameCoords);
            }
        }
    },

    drawTileSelector() {
        if (!isSelectorCached) {
            buildSelectorCache();
        }
        ctxEditor.drawImage(selectorCache, 0, 0);

        if (this.selected !== null) {
            this.highlightTile(this.selected.coords, ctxEditor, "Gold");
        }
    },

    getHoveredTileCoords(canvas:HTMLCanvasElement):Coords|null{
        const rect = canvas.getBoundingClientRect();
        const localX = mouse.x - rect.left;
        const localY = mouse.y - rect.top;

        if (localX >= 0 && localX < canvas.width && localY >= 0 && localY < canvas.height) {
            return {
                x: Math.floor(localX / TILE_SIZE),
                y: Math.floor(localY / TILE_SIZE),
            };
        }
        return null;
    },

    highlightTile(coords: Coords, ctx: CanvasRenderingContext2D, color: string) {
        ctx.strokeStyle = color;
        ctx.strokeRect(coords.x * TILE_SIZE, coords.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    },

    selectTile(coords: Coords) {
        let matchedId: string | null = null;

        for (const [id, tile] of Object.entries(level1.tiles)) {
            if (coords.x === tile.x && coords.y === tile.y) {
                matchedId = id;
                break;
            }
        }

        if (matchedId === null) {
            matchedId = `${coords.x.toString(16)}${coords.y.toString(16)}`;
        }

        this.selected = { id: matchedId, coords };
    },

    updateMap(coords: Coords) {
        if (!this.selected) return;

        const tile = level1.tiles[this.selected.id];
        if (!tile) return;

        if (tile.name === DELETE_TILE_ID) {
            let didDeleteObject = false;

            level1.objects = level1.objects.filter((obj) => {
                const isMatch = obj.x === coords.x && obj.y === coords.y;
                if (isMatch) {
                    didDeleteObject = true;
                }
                return !isMatch;
            });

            if (!didDeleteObject) {
                const row = level1.map[coords.y];
                if (row) {
                    row[coords.x] = VOID_TILE_ID;
                }
            }
        } else if (tile.isObj) {
            level1.objects.push({
                id: this.selected.id,
                x: coords.x,
                y: coords.y,
            });
        } else {
            const row = level1.map[coords.y];
            if (row) {
                row[coords.x] = this.selected.id;
            }
        }
    },

    drawPreview(coords: Coords) {
        ctxSelectedTile.fillStyle = "AliceBlue";
        ctxSelectedTile.fillRect(0, 0, canvasSelectedTile.width, canvasSelectedTile.height);

        if (tilesetImg.complete && tilesetImg.naturalWidth > 0) {
            ctxSelectedTile.drawImage(
                tilesetImg,
                coords.x * TILE_SIZE,
                coords.y * TILE_SIZE,
                TILE_SIZE,
                TILE_SIZE,
                0,
                0,
                canvasSelectedTile.width,
                canvasSelectedTile.height
            );
        }
    },

    updateForm() {
        if (!this.selected) return;

        const tile = level1.tiles[this.selected.id];
        const nameInput = document.getElementById("tile-name") as HTMLInputElement | null;
        const passInput = document.getElementById("tile-is-pass") as HTMLInputElement | null;
        const objInput = document.getElementById("tile-is-obj") as HTMLInputElement | null;

        if (nameInput) nameInput.value = tile?.name ?? "";
        if (passInput) passInput.checked = Boolean(tile?.pass);
        if (objInput) objInput.checked = Boolean(tile?.isObj);
    },

    updateTileDetails(form: HTMLFormElement) {
        if (!this.selected) return;

        const formData = new FormData(form);
        const rawName = String(formData.get("tile-name") ?? "").trim();

        level1.tiles[this.selected.id] = {
            name: rawName || "unnamed",
            pass: formData.get("tile-is-pass") !== null,
            isObj: formData.get("tile-is-obj") !== null,
            x: this.selected.coords.x,
            y: this.selected.coords.y,
        };
    },

    saveLevel(form: HTMLFormElement) {
        const jsonStr = JSON.stringify(level1, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);

        const formData = new FormData(form);
        const rawName = String(formData.get("level-name") ?? "").trim();
        const baseName = rawName || "unnamed-level.json";
        const fileName = baseName.endsWith(".json") ? baseName : `${baseName}.json`;

        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();

        URL.revokeObjectURL(url);
    },

    loadLevel() {
        const fileInput = document.getElementById("load-level-file-input") as HTMLInputElement | null;
        const file = fileInput?.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result;
            if (typeof result !== "string") return;

            const parsed = JSON.parse(result) as LevelData;

            // 2. Add the spawn update here
            if (parsed.spawn) {
                level1.spawn.x = parsed.spawn.x;
                level1.spawn.y = parsed.spawn.y;
                knight.setSpawn(level1.spawn);
            }

            for (const key of Object.keys(level1.tiles)) {
                delete level1.tiles[key];
            }
            for (const [id, tile] of Object.entries(parsed.tiles ?? {})) {
                level1.tiles[id] = {
                    ...tile,
                    pass: Boolean(tile.pass),
                    isObj: Boolean(tile.isObj),
                };
            }

            level1.map.splice(0, level1.map.length, ...(parsed.map ?? []));
            level1.objects.splice(0, level1.objects.length, ...(parsed.objects ?? []));

            this.selected = null;
            ctxSelectedTile.clearRect(0, 0, canvasSelectedTile.width, canvasSelectedTile.height);
        };
        reader.onerror = (event) => console.error(event.target?.error);
        reader.readAsText(file);
    },
};

document.getElementById("selected-tile-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    editor.updateTileDetails(form);
    form.reset();
});

document.getElementById("save-level-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    editor.saveLevel(event.target as HTMLFormElement);
});

document.getElementById("load-level-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    editor.loadLevel();
});