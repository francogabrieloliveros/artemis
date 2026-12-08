import { useCallback, useEffect, useRef, useState } from "react";
import type { Point } from "../_components/Canvas";
import {
  computeCursorZoom,
  MAX_SCALE,
  MIN_SCALE,
  screenToLogical,
} from "../_helpers/computeCursorZoom";

const SCALE_STEP = 0.2;
const ROTATE_STEP = 15;

export function useViewport(
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [isSpaceHeld, setIsSpaceHeld] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const panStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);

  // Keeps latest transform values accessible without recreating callbacks
  const viewRef = useRef({ scale, rotation, pan });
  viewRef.current! = { scale, rotation, pan };

  const toLogical = useCallback(
    (clientX: number, clientY: number): Point => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return screenToLogical(clientX, clientY, rect, viewRef.current);
    },
    [containerRef],
  );

  const startPan = useCallback((clientX: number, clientY: number) => {
    const { pan: currentPan } = viewRef.current;
    panStartRef.current = {
      x: clientX,
      y: clientY,
      panX: currentPan.x,
      panY: currentPan.y,
    };
    setIsPanning(true);
  }, []);

  const movePan = useCallback((clientX: number, clientY: number): boolean => {
    const start = panStartRef.current;
    if (!start) return false;

    setPan({
      x: start.panX + clientX - start.x,
      y: start.panY + clientY - start.y,
    });
    return true;
  }, []);

  const endPan = useCallback(() => {
    panStartRef.current = null;
    setIsPanning(false);
  }, []);

  const zoomBy = useCallback((direction: 1 | -1) => {
    setScale((s) =>
      Math.min(MAX_SCALE, Math.max(MIN_SCALE, s + direction * SCALE_STEP)),
    );
  }, []);

  const rotateBy = useCallback((direction: 1 | -1) => {
    setRotation((r) => (((r + direction * ROTATE_STEP) % 360) + 360) % 360);
  }, []);

  const reset = useCallback(() => {
    setScale(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, []);

  // Non-passive wheel / trackpad pinch zoom toward cursor
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const next = computeCursorZoom(
        e.clientX,
        e.clientY,
        rect,
        viewRef.current,
        e.deltaY,
        e.ctrlKey,
      );

      viewRef.current = { ...viewRef.current, ...next };
      setScale(next.scale);
      setPan(next.pan);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [containerRef]);

  return {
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
    reset,
  };
}
