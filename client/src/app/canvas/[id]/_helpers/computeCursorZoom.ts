import { MAX_SCALE, MIN_SCALE } from "@/types/config";
import type { Point } from "@/types/point";

export function computeCursorZoom(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  current: { scale: number; pan: Point },
  deltaY: number,
  isPinch: boolean,
) {
  const qx = clientX - (rect.left + rect.width / 2);
  const qy = clientY - (rect.top + rect.height / 2);

  const factor = Math.exp(-deltaY * (isPinch ? 0.01 : 0.0015));
  const nextScale = Math.min(
    MAX_SCALE,
    Math.max(MIN_SCALE, current.scale * factor),
  );
  const ratio = nextScale / current.scale;

  return {
    scale: nextScale,
    pan: {
      x: qx + (current.pan.x - qx) * ratio,
      y: qy + (current.pan.y - qy) * ratio,
    },
  };
}
