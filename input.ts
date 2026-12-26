export const keys = new Set<string>();

export const mouse = {
    x: 0,
    y: 0,
    down: false,
};

window.addEventListener("keydown", (event) => {
    keys.add(event.code);
});

window.addEventListener("keyup", (event) => {
    keys.delete(event.code);
});

window.addEventListener("mousemove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});

window.addEventListener("mousedown", (event) => {
    if (event.button === 0) mouse.down = true;
});

window.addEventListener("mouseup", (event) => {
    if (event.button === 0) mouse.down = false;
});

window.addEventListener("blur", () => {
    keys.clear();
    mouse.down = false;
});