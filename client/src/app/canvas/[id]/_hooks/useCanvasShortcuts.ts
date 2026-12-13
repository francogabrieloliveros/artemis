import { Dispatch, SetStateAction, useEffect, useRef } from "react";
import { isTypingTarget } from "../_helpers/isTyping";
import { clamp } from "@/components/BrushSizeSlider";
import { BRUSH_STEP, BRUSH_SIZE_MIN, BRUSH_SIZE_MAX } from "@/types/config";

interface ShortcutHandlers {
  onUndo: () => void;
  onRedo: () => void;
  onSpaceChange: (held: boolean) => void;
  onZoomStep: (direction: 1 | -1) => void;
  onRotateStep: (direction: 1 | -1) => void;
  onResetView: () => void;
  onWindowBlur: () => void;
  onPenSelect: () => void;
  onEraserSelect: () => void;
  onSetBrushSize: Dispatch<SetStateAction<number>>;
  setShowSize: Dispatch<SetStateAction<boolean>>;
}

export function useCanvasShortcuts(handlers: ShortcutHandlers) {
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return; // Dont read event on text box
      const h = handlersRef.current;

      // Undo or redo on ctrl + z or ctrl + shift + z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) h.onRedo();
        else h.onUndo();
        return;
      }

      // Dont override browser other shortcuts
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case " ":
          e.preventDefault();
          h.onSpaceChange(true);
          break;
        case "=":
        case "+":
          e.preventDefault();
          h.onZoomStep(1);
          break;
        case "-":
          e.preventDefault();
          h.onZoomStep(-1);
          break;
        case "[":
          e.preventDefault();
          h.setShowSize(true);
          h.onSetBrushSize((prev) =>
            clamp(prev - BRUSH_STEP, BRUSH_SIZE_MIN, BRUSH_SIZE_MAX),
          );
          break;
        case "]":
          e.preventDefault();
          h.setShowSize(true);
          h.onSetBrushSize((prev) =>
            clamp(prev + BRUSH_STEP, BRUSH_SIZE_MIN, BRUSH_SIZE_MAX),
          );
          break;
        case ",":
          e.preventDefault();
          h.onRotateStep(-1);
          break;
        case ".":
          e.preventDefault();
          h.onRotateStep(1);
          break;
        case "p":
          e.preventDefault();
          h.onPenSelect();
          break;
        case "e":
          e.preventDefault();
          h.onEraserSelect();
          break;
        case "0":
          e.preventDefault();
          h.onResetView();
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        handlersRef.current.onSpaceChange(false);
      }
    };

    const onBlur = () => {
      handlersRef.current.onWindowBlur();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
}
