import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { restoreStroke, saveStrokes, undoStroke } from "@/lib/canvas";
import type { Stroke } from "@/types/stroke";

type Saved = Map<Stroke, { id: string; deleted: boolean }>;

async function sync(code: string, visible: Stroke[], saved: Saved) {
  const unsaved = visible.filter((s) => !saved.has(s));
  if (unsaved.length > 0) {
    const created = await saveStrokes(code, unsaved);
    unsaved.forEach((s, i) =>
      saved.set(s, { id: created[i].id!, deleted: false }),
    );
  }

  const onScreen = new Set(visible);
  for (const [stroke, entry] of saved) {
    const deleted = !onScreen.has(stroke);
    if (entry.deleted === deleted) continue;

    if (deleted) await undoStroke(code, entry.id);
    else await restoreStroke(code, entry.id);
    entry.deleted = deleted;
  }
}

export function useStrokeSync(
  code: string,
  strokes: Stroke[],
  initialStrokes: Stroke[],
) {
  const savedRef = useRef<Saved>(
    new Map(initialStrokes.map((s) => [s, { id: s.id!, deleted: false }])),
  );
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    const timeout = setTimeout(() => {
      queueRef.current = queueRef.current
        .then(() => sync(code, strokes, savedRef.current))
        .catch(() => {
          toast.error("Could not save your drawing");
        });
    }, 500);

    return () => clearTimeout(timeout);
  }, [code, strokes]);
}
