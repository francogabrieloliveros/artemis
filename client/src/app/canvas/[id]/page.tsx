"use client";

import { useCallback, useRef, useState } from "react";
import Canvas from "./_components/Canvas";
import Toolbar from "./_components/Toolbar";
import { useCanvasShortcuts } from "./_hooks/useCanvasShortcuts";
import { useStrokeHistory } from "./_hooks/useStrokeHistory";
import { useViewport } from "./_hooks/useViewport";
import type { tools } from "@/types/tools";
import type { dimension } from "@/types/dimension";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 400;

export default function CanvasPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [dimension, _] = useState<dimension>({
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  });
  const [tool, setTool] = useState<tools>("pen");
  const [brushSize, setBrushSize] = useState(4);
  const [opacity, setOpacity] = useState(1);
  const [color, setColor] = useState("#000000");

  const {
    scale,
    rotation,
    pan,
    isSpaceHeld,
    isPanning,
    setIsSpaceHeld,
    toLogical,
    startPan,
    movePan,
    endPan,
    zoomBy,
    rotateBy,
    reset: resetView,
  } = useViewport(containerRef, dimension);

  const {
    strokes,
    current,
    canUndo,
    canRedo,
    startStroke,
    appendPoints,
    commitStroke,
    undo,
    redo,
  } = useStrokeHistory();

  useCanvasShortcuts({
    onUndo: undo,
    onRedo: redo,
    onSpaceChange: setIsSpaceHeld,
    onZoomStep: zoomBy,
    onRotateStep: rotateBy,
    onResetView: resetView,
    onWindowBlur: () => {
      setIsSpaceHeld(false);
      endPan();
    },
  });

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!e.isPrimary) return;

      const wantsPan = isSpaceHeld || e.button === 1;
      if (!wantsPan && e.button !== 0) return;

      (document.activeElement as HTMLElement | null)?.blur();
      e.currentTarget.setPointerCapture(e.pointerId);

      if (wantsPan) {
        e.preventDefault();
        startPan(e.clientX, e.clientY);
        return;
      }

      startStroke({
        points: [toLogical(e.clientX, e.clientY)],
        color,
        width: brushSize,
        opacity: tool === "eraser" ? 1 : opacity,
        erase: tool === "eraser",
      });
    },
    [
      isSpaceHeld,
      startPan,
      startStroke,
      toLogical,
      color,
      brushSize,
      tool,
      opacity,
    ],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (movePan(e.clientX, e.clientY)) return;

      const coalesced = e.nativeEvent.getCoalescedEvents?.() ?? [];
      const events = coalesced.length ? coalesced : [e.nativeEvent];
      appendPoints(events.map((ev) => toLogical(ev.clientX, ev.clientY)));
    },
    [movePan, appendPoints, toLogical],
  );

  const onPointerUp = useCallback(() => {
    endPan();
    commitStroke();
  }, [endPan, commitStroke]);

  const cursor = isPanning
    ? "cursor-grabbing"
    : isSpaceHeld
      ? "cursor-grab"
      : "cursor-crosshair";

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden touch-none select-none bg-background"
    >
      <div
        className={`absolute inset-0 ${cursor}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onAuxClick={(e) => e.preventDefault()}
      >
        <Canvas
          canvasRef={canvasRef}
          width={dimension.width}
          height={dimension.height}
          strokes={strokes}
          current={current}
          scale={scale}
          rotation={rotation}
          pan={pan}
        />
      </div>
      <Toolbar
        tool={tool}
        setTool={setTool}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        opacity={opacity}
        setOpacity={setOpacity}
        color={color}
        setColor={setColor}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
    </div>
  );
}
