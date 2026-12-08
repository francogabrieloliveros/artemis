import { Stroke } from "@/types/stroke";

export default function draw(ctx: CanvasRenderingContext2D, strokes: Stroke[]) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const s of strokes) {
    ctx.beginPath();

    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width;
    ctx.globalAlpha = s.opacity;
    ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";

    ctx.moveTo(s.points[0].x, s.points[0].y);

    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i].x, s.points[i].y);
    }
    if (s.points.length === 1) ctx.lineTo(s.points[0].x, s.points[0].y);

    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}
