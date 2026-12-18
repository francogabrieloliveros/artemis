"use client";

import { useRef, useEffect, Dispatch, SetStateAction } from "react";
import { PencilLine, Eraser, Undo, Redo, CircleDot } from "lucide-react";
import { ColorPickerPopover } from "@/components/ColorPicker";
import { BrushSizeSlider } from "@/components/BrushSizeSlider";
import type { ReactNode } from "react";
import type { Tools } from "@/types/tools";
import { BRUSH_SIZE_MIN, BRUSH_SIZE_MAX } from "@/types/config";

interface ToolbarProps {
  tool: Tools;
  setTool: (tool: Tools) => void;
  brushSize: number;
  setBrushSize: (brushSize: number) => void;
  setColor: (color: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  showSize: boolean;
  setShowSize: Dispatch<SetStateAction<boolean>>;
}

function IconButton({
  icon,
  active,
  onClick,
  disabled,
  title,
}: {
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`w-9 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-30 disabled:hover:bg-transparent ${
        active
          ? "bg-primary text-white hover:bg-[#763FE9]"
          : "hover:bg-secondary"
      }`}
    >
      {icon}
    </button>
  );
}

export default function Toolbar({
  tool,
  setTool,
  brushSize,
  setBrushSize,
  setColor,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  showSize,
  setShowSize,
}: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setShowSize(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [setShowSize]);

  const run = (action: () => void) => () => {
    action();
    setShowSize(false);
  };

  return (
    <div
      ref={ref}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-50"
    >
      {showSize && (
        <div>
          <BrushSizeSlider
            value={brushSize}
            onChange={setBrushSize}
            min={BRUSH_SIZE_MIN}
            max={BRUSH_SIZE_MAX}
          />
        </div>
      )}

      <div className="flex items-center gap-2 bg-card p-2 rounded-2xl shadow-md border backdrop-blur-sm">
        <IconButton
          icon={<PencilLine strokeWidth={1} />}
          active={tool === "pen"}
          onClick={run(() => setTool("pen"))}
          title="Pen (P)"
        />
        <IconButton
          icon={<Eraser strokeWidth={1} />}
          active={tool === "eraser"}
          onClick={run(() => setTool("eraser"))}
          title="Eraser (E)"
        />
        <IconButton
          icon={<Undo strokeWidth={1} />}
          onClick={run(onUndo)}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
        />
        <IconButton
          icon={<Redo strokeWidth={1} />}
          onClick={run(onRedo)}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
        />
        <IconButton
          icon={<CircleDot strokeWidth={1} />}
          onClick={() => setShowSize((s) => !s)}
          title="Brush size ([ or ])"
        />
        <ColorPickerPopover onChange={setColor} />
      </div>
    </div>
  );
}
