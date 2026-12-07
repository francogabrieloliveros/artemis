"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Canvas from "./_components/Canvas";
import Toolbar from "./_components/Toolbar";
import type { Point, Stroke } from "./_components/Canvas";

const WIDTH = 800;
const HEIGHT = 600;
const MIN_SCALE = 0.2;
const MAX_SCALE = 5;
const SCALE_STEP = 0.2;
const ROTATE_STEP = 15;

export default function DrawingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentRef = useRef<Stroke | null>(null);

  const [current, setCurrent] = useState<Stroke | null>(null);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isSpaceHeld, setIsSpaceHeld] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  // Toolbar state (lifted here so Canvas and Toolbar only meet at this level)
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [brushSize, setBrushSize] = useState(4);
  const [opacity, setOpacity] = useState(1);
  const [color, setColor] = useState("#000000");

  // Undo / redo history: snapshots of committed strokes plus a cursor.
  const [history, setHistory] = useState<{
    strokes: Stroke[][];
    index: number;
  }>({
    strokes: [[]],
    index: 0,
  });
  const strokes = history.strokes[history.index];

  const toLogical = useCallback(
    (clientX: number, clientY: number): Point => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };

      const dx = clientX - (rect.left + rect.width / 2 + pan.x);
      const dy = clientY - (rect.top + rect.height / 2 + pan.y);

      const r = (-rotation * Math.PI) / 180;
      const cos = Math.cos(r);
      const sin = Math.sin(r);

      return {
        x: (dx * cos - dy * sin) / scale + WIDTH / 2,
        y: (dx * sin + dy * cos) / scale + HEIGHT / 2,
      };
    },
    [pan, rotation, scale],
  );

  const moveCanvasTo = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    setPan({
      x: clientX - (rect.left + rect.width / 2),
      y: clientY - (rect.top + rect.height / 2),
    });
  }, []);

  const pushStroke = useCallback((finished: Stroke) => {
    setHistory((h) => {
      const next = h.strokes.slice(0, h.index + 1);
      next.push([...h.strokes[h.index], finished]);
      return { strokes: next, index: next.length - 1 };
    });
  }, []);

  const onUndo = useCallback(() => {
    setHistory((h) => ({
      strokes: h.strokes,
      index: Math.max(0, h.index - 1),
    }));
  }, []);

  const onRedo = useCallback(() => {
    setHistory((h) => ({
      strokes: h.strokes,
      index: Math.min(h.strokes.length - 1, h.index + 1),
    }));
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);

      // Move canvas to cursor pos
      if (isSpaceHeld) {
        setIsPanning(true);
        moveCanvasTo(e.clientX, e.clientY);
        return;
      }

      // Draw — eraser paints solid white; every stroke stores its own opacity
      // so the opacity slider only affects future strokes, never existing ones.
      const stroke: Stroke = {
        points: [toLogical(e.clientX, e.clientY)],
        color: tool === "eraser" ? "#ffffff" : color,
        width: brushSize,
        opacity: tool === "eraser" ? 1 : opacity,
      };
      currentRef.current = stroke;
      setCurrent(stroke);
    },
    [isSpaceHeld, moveCanvasTo, toLogical, tool, color, brushSize, opacity],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (isPanning) {
        moveCanvasTo(e.clientX, e.clientY);
        return;
      }

      const prev = currentRef.current;
      if (!prev) return;

      const next = {
        ...prev,
        points: [...prev.points, toLogical(e.clientX, e.clientY)],
      };
      currentRef.current = next;
      setCurrent(next);
    },
    [isPanning, moveCanvasTo, toLogical],
  );

  const onPointerUp = useCallback(() => {
    setIsPanning(false);
    const finished = currentRef.current;
    if (finished) pushStroke(finished);
    currentRef.current = null;
    setCurrent(null);
  }, [pushStroke]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // Undo / redo (honored even when a modifier is held)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          onRedo();
        } else onUndo();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key) {
        case " ":
          e.preventDefault();
          setIsSpaceHeld(true);
          break;
        case "=":
          e.preventDefault();
          setScale((s) => Math.min(MAX_SCALE, s + SCALE_STEP));
          break;
        case "-":
          e.preventDefault();
          setScale((s) => Math.max(MIN_SCALE, s - SCALE_STEP));
          break;
        case "r":
          e.preventDefault();
          setRotation((r) => (r + ROTATE_STEP) % 360);
          break;
        case "e":
          e.preventDefault();
          setRotation((r) => (((r - ROTATE_STEP) % 360) + 360) % 360);
          break;
        case "0":
          e.preventDefault();
          setScale(1);
          setRotation(0);
          setPan({ x: 0, y: 0 });
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === " ") {
        setIsSpaceHeld(false);
        setIsPanning(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [onUndo, onRedo]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden touch-none select-none cursor-default"
    >
      <Canvas
        canvasRef={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        strokes={strokes}
        current={current}
        scale={scale}
        rotation={rotation}
        pan={pan}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      <Toolbar
        tool={tool}
        setTool={setTool}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        opacity={opacity}
        setOpacity={setOpacity}
        color={color}
        setColor={setColor}
        onUndo={onUndo}
        onRedo={onRedo}
      />
    </div>
  );
}
