"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaPen, FaUndo, FaRedo } from "react-icons/fa";
import { FaRegCircleDot } from "react-icons/fa6";
import { LuEraser } from "react-icons/lu";
import { RxTransparencyGrid } from "react-icons/rx";

type Tool = "pen" | "eraser";

interface ToolbarProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  brushSize: number;
  setBrushSize: (brushSize: number) => void;
  opacity: number;
  setOpacity: (opacity: number) => void;
  color: string;
  setColor: (color: string) => void;
  onUndo: () => void;
  onRedo: () => void;
}

const group =
  "flex items-center gap-2 bg-white/90 p-2 rounded-lg shadow-md border border-gray-200 backdrop-blur-sm";
const btn =
  "w-8 h-8 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100 active:bg-gray-200";
const popupGroup = "flex flex-col items-center gap-1";
const sizeSlider = "w-40 accent-blue-600";
const opacitySlider = "w-32 accent-blue-600";
const sizeSample = "w-10 h-10 rounded-full border border-gray-300";
const opacitySample = "w-8 h-8 rounded-full border border-gray-300";

export default function Toolbar({
  tool,
  setTool,
  brushSize,
  setBrushSize,
  opacity,
  setOpacity,
  color,
  setColor,
  onUndo,
  onRedo,
}: ToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [showSizeSlider, setShowSizeSlider] = useState(false);
  const [showOpacitySlider, setShowOpacitySlider] = useState(false);

  // Close both slider panels when clicking outside the toolbar.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(e.target as Node)
      ) {
        setShowSizeSlider(false);
        setShowOpacitySlider(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const closeSliders = useCallback(() => {
    setShowSizeSlider(false);
    setShowOpacitySlider(false);
  }, []);

  const penActive = tool === "pen";
  const eraserActive = tool === "eraser";

  return (
    <div
      ref={toolbarRef}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-50"
    >
      {showSizeSlider && (
        <div className={popupGroup} onPointerDown={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <span>Size</span>
            <span className="font-mono text-gray-900">{brushSize.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="300"
            step="0.1"
            value={brushSize}
            onChange={(e) => setBrushSize(parseFloat(e.target.value))}
            onPointerUp={() => setShowSizeSlider(false)}
            className={sizeSlider}
          />
          <div
            className={sizeSample}
            style={{
              boxShadow: `0 0 0 ${Math.max(1, brushSize / 2)}px rgba(0, 0, 0, 0.35)`,
            }}
          >
            <span className="text-[10px] font-mono text-gray-700">
              {brushSize.toFixed(1)}
            </span>
          </div>
        </div>
      )}
      {showOpacitySlider && (
        <div
          className={popupGroup}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <span>
              <RxTransparencyGrid size={14} />
              Opacity
            </span>
            <span className="font-mono text-gray-900">
              {(opacity * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
            onPointerUp={() => setShowOpacitySlider(false)}
            className={opacitySlider}
          />
          <div
            className={opacitySample}
            style={{ background: `rgba(0, 0, 0, ${opacity})` }}
          />
        </div>
      )}
      <div className={group}>
        <button
          onPointerDown={() => {
            setTool("pen");
            closeSliders();
          }}
          aria-label="Pen"
          title="Pen"
          className={`${btn} ${penActive ? "bg-blue-100 text-blue-600" : ""}`}
        >
          <FaPen size={16} />
        </button>
        <button
          onPointerDown={() => {
            setTool("eraser");
            closeSliders();
          }}
          aria-label="Eraser"
          title="Eraser"
          className={`${btn} ${eraserActive ? "bg-amber-100 text-amber-600" : ""}`}
        >
          <LuEraser size={16} />
        </button>
        <button
          onPointerDown={() => {
            onUndo();
            closeSliders();
          }}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          className={btn}
        >
          <FaUndo size={16} />
        </button>
        <button
          onPointerDown={() => {
            onRedo();
            closeSliders();
          }}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          className={btn}
        >
          <FaRedo size={16} />
        </button>
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            setShowSizeSlider(!showSizeSlider);
            setShowOpacitySlider(false);
          }}
          aria-label="Brush size"
          title="Brush size"
          className={btn}
        >
          <FaRegCircleDot size={16} />
        </button>
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            setShowOpacitySlider(!showOpacitySlider);
            setShowSizeSlider(false);
          }}
          aria-label="Opacity"
          title="Opacity"
          className={btn}
        >
          <RxTransparencyGrid size={14} />
        </button>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            overflow: "hidden",
            border: "1px solid #d1d5db",
            boxSizing: "border-box",
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <input
            type="color"
            value={color}
            onChange={(e) => {
              setColor(e.target.value);
              closeSliders();
            }}
            aria-label="Color"
            title="Color"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              margin: 0,
              padding: 0,
              background: "transparent",
              cursor: "pointer",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>
    </div>
  );
}
