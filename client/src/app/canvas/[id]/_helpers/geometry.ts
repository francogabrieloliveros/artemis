import type { Point } from "../_components/Canvas";

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const MIN_SCALE = 0.2;
export const MAX_SCALE = 8;

export function screenToLogical(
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
    x: (dx * cos - dy * sin) / view.scale + CANVAS_WIDTH / 2,
    y: (dx * sin + dy * cos) / view.scale + CANVAS_HEIGHT / 2,
  };
}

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
