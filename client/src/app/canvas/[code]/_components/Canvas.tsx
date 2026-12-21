"use client";

import { useEffect, useRef } from "react";
import { draw } from "../_helpers/draw";
import type { StrokeDto } from "@/types/stroke";
import { RES } from "@/types/config";

interface CanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  width: number;
  height: number;
  strokes: StrokeDto[];
  current: StrokeDto | null;
  scale: number;
  rotation: number;
  pan: { x: number; y: number };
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
  const cacheRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!cacheRef.current) cacheRef.current = document.createElement("canvas");
    const cache = cacheRef.current;
    cache.width = width * RES;
    cache.height = height * RES;

    const ctx = cache.getContext("2d");
    if (!ctx) return;
    ctx.scale(RES, RES);

    draw(ctx, strokes);
  }, [strokes, width, height]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (cacheRef.current) ctx.drawImage(cacheRef.current, 0, 0, width, height);
    if (current) draw(ctx, [current]);
  }, [strokes, current, width, height, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      width={width * RES}
      height={height * RES}
      className="border absolute bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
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
