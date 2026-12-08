"use client";

import { useEffect, useRef } from "react";

export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  points: Point[];
  color: string;
  width: number;
  opacity: number;
  erase: boolean;
}

interface CanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  width: number;
  height: number;
  strokes: Stroke[];
  current: Stroke | null;
  scale: number;
  rotation: number;
  pan: { x: number; y: number };
}

// The backing store is 2x the logical size so strokes stay sharp when zoomed in.
const RES = 2;

function paint(ctx: CanvasRenderingContext2D, strokes: Stroke[]) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const s of strokes) {
    ctx.beginPath();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width;
    ctx.globalAlpha = s.opacity;
    // The eraser removes pixels instead of painting white, so it works on any background.
    ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";

    ctx.moveTo(s.points[0].x, s.points[0].y);
    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i].x, s.points[i].y);
    }
    // Single click = dot
    if (s.points.length === 1) ctx.lineTo(s.points[0].x, s.points[0].y);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

export default function Canvas({
  canvasRef,
  width,
  height,
  strokes,
  current,
  scale,
  rotation,
  pan,
}: CanvasProps) {
  // Committed strokes are rendered once into an offscreen canvas, so dragging
  // only has to redraw the stroke in progress instead of the whole history.
  const cacheRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!cacheRef.current) cacheRef.current = document.createElement("canvas");
    const cache = cacheRef.current;
    cache.width = width * RES;
    cache.height = height * RES;

    const ctx = cache.getContext("2d");
    if (!ctx) return;
    ctx.scale(RES, RES);
    paint(ctx, strokes);
  }, [strokes, width, height]);

  // Declared after the cache effect so the cache is always up to date here.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (cacheRef.current) ctx.drawImage(cacheRef.current, 0, 0, width, height);
    if (current) paint(ctx, [current]);
  }, [strokes, current, width, height, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      width={width * RES}
      height={height * RES}
      className="absolute bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
      style={{
        left: "50%",
        top: "50%",
        width,
        height,
        transformOrigin: "center center",
        transform: `translate(${pan.x}px, ${pan.y}px) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
      }}
    />
  );
}
