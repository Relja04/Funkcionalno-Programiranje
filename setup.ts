export function setUp(canvas:string) {
    const canvasElement = document.getElementById(canvas) as HTMLCanvasElement
    if (!canvasElement) {
        throw new Error("No canvas")
    }
    const ctx = canvasElement.getContext("2d")
    if (!ctx) {
        throw new Error("No ctx")
    }
    return{
        ctx:ctx,
        canvas:canvasElement
    }
}