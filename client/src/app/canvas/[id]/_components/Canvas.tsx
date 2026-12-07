"use client";

import { useEffect } from "react";

export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  points: Point[];
  color: string;
  width: number;
  opacity: number;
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
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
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
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: CanvasProps) {
  // Redraws whenever strokes, current stroke, or transform changes.
  // Each stroke carries its own opacity, so the opacity slider never
  // alters already-committed strokes — only future ones.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.clearRect(0, 0, width, height);

    const all = current ? [...strokes, current] : strokes;
    for (const s of all) {
      ctx.beginPath();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.globalAlpha = s.opacity;
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }

      // Handle single dots
      if (s.points.length === 1) ctx.lineTo(s.points[0].x, s.points[0].y);
      ctx.stroke();
    }
  }, [strokes, current, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] cursor-crosshair"
      style={{
        left: "50%",
        top: "50%",
        width,
        height,
        transformOrigin: "center center",
        transform: `translate(${pan.x}px, ${pan.y}px) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    />
  );
}
