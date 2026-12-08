import { type Point } from "@/types/point";

export function screenToLogical(
  width: number,
  height: number,
  clientX: number,
  clientY: number,
  rect: DOMRect,
  view: { pan: Point; rotation: number; scale: number },
): Point {
  const dx = clientX - (rect.left + rect.width / 2 + view.pan.x);
  const dy = clientY - (rect.top + rect.height / 2 + view.pan.y);

  const r = (-view.rotation * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);

  return {
    x: (dx * cos - dy * sin) / view.scale + width / 2,
    y: (dx * sin + dy * cos) / view.scale + height / 2,
  };
}
