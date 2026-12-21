import { useCallback, useRef, useState } from "react";
import type { Point } from "@/types/point";
import type { Stroke } from "@/types/stroke";

export function useStrokeHistory(initialStrokes: Stroke[] = []) {
  const currentRef = useRef<Stroke | null>(null);
  const [current, setCurrent] = useState<Stroke | null>(null);

  const [history, setHistory] = useState<{
    strokes: Stroke[][];
    index: number;
  }>({
    strokes: [initialStrokes],
    index: 0,
  });

  const strokes = history.strokes[history.index];
  const canUndo = history.index > 0;
  const canRedo = history.index < history.strokes.length - 1;

  const startStroke = useCallback((stroke: Stroke) => {
    currentRef.current = stroke;
    setCurrent(stroke);
  }, []);

  const appendPoints = useCallback((points: Point[]) => {
    const stroke = currentRef.current;
    if (!stroke || points.length === 0) return;

    stroke.points.push(...points);
    setCurrent({ ...stroke });
  }, []);

  const commitStroke = useCallback(() => {
    const finished = currentRef.current;
    if (!finished) return;

    currentRef.current = null;
    setCurrent(null);

    setHistory((h) => {
      const next = h.strokes.slice(0, h.index + 1);
      next.push([...h.strokes[h.index], finished]);
      return { strokes: next, index: next.length - 1 };
    });
  }, []);

  const undo = useCallback(() => {
    if (currentRef.current) return;
    setHistory((h) => ({
      strokes: h.strokes,
      index: Math.max(0, h.index - 1),
    }));
  }, []);

  const redo = useCallback(() => {
    if (currentRef.current) return;
    setHistory((h) => ({
      strokes: h.strokes,
      index: Math.min(h.strokes.length - 1, h.index + 1),
    }));
  }, []);

  return {
    strokes,
    current,
    canUndo,
    canRedo,
    startStroke,
    appendPoints,
    commitStroke,
    undo,
    redo,
  };
}
