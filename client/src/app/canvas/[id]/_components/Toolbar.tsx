"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaPen, FaUndo, FaRedo } from "react-icons/fa";
import { FaRegCircleDot } from "react-icons/fa6";
import { LuEraser } from "react-icons/lu";
import { RxTransparencyGrid } from "react-icons/rx";
import type { ReactNode } from "react";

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
  canUndo: boolean;
  canRedo: boolean;
}

const group =
  "flex items-center gap-2 bg-white/90 p-2 rounded-lg shadow-md border border-gray-200 backdrop-blur-sm";
const btn =
  "w-8 h-8 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100 active:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent";
const popupGroup =
  "flex flex-col items-center gap-1 bg-white/90 p-3 rounded-lg shadow-md border border-gray-200 backdrop-blur-sm text-gray-800";
const sizeSlider = "w-40 accent-blue-600";
const opacitySlider = "w-32 accent-blue-600";
const sizeSample = "w-10 h-10 rounded-full border border-gray-300";
const opacitySample = "w-8 h-8 rounded-full border border-gray-300";

function IconButton({
  icon,
  active,
  onClick,
  disabled,
  ariaLabel,
  title,
}: {
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel: string;
  title: string;
}) {
  const activeClass = active ? "bg-blue-100 text-blue-600" : "";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      className={`${btn} ${activeClass}`}
    >
      {icon}
    </button>
  );
}

function SliderPanel({
  visible,
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
  sampleStyle,
  sampleClass,
  sliderClass,
  onClose,
}: {
  visible: boolean;
  label: string;
  value: number;
  unit: string;
  min: string;
  max: string;
  step: string;
  onChange: (value: number) => void;
  sampleStyle: React.CSSProperties;
  sampleClass: string;
  sliderClass: string;
  onClose: () => void;
}) {
  if (!visible) return null;
  return (
    <div className={popupGroup}>
      <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <span>{label}</span>
        <span className="font-mono text-gray-900">
          {value.toFixed(1)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        onPointerUp={onClose}
        className={sliderClass}
      />
      <div className={sampleClass} style={sampleStyle} />
    </div>
  );
}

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
  canUndo,
  canRedo,
}: ToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [showSizeSlider, setShowSizeSlider] = useState(false);
  const [showOpacitySlider, setShowOpacitySlider] = useState(false);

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
      <SliderPanel
        visible={showSizeSlider}
        label="Size"
        value={brushSize}
        unit=""
        min="0.2"
        max="300"
        step="0.1"
        onChange={setBrushSize}
        sampleStyle={{
          boxShadow: `0 0 0 ${Math.max(1, brushSize / 2)}px rgba(0, 0, 0, 0.35)`,
        }}
        sampleClass={sizeSample}
        sliderClass={sizeSlider}
        onClose={() => setShowSizeSlider(false)}
      />
      <SliderPanel
        visible={showOpacitySlider}
        label="Opacity"
        value={opacity * 100}
        unit="%"
        min="0.01"
        max="1"
        step="0.01"
        onChange={(v) => setOpacity(v / 100)}
        sampleStyle={{ background: `rgba(0, 0, 0, ${opacity})` }}
        sampleClass={opacitySample}
        sliderClass={opacitySlider}
        onClose={() => setShowOpacitySlider(false)}
      />
      <div className={group}>
        <IconButton
          icon={<FaPen size={16} />}
          active={penActive}
          onClick={() => {
            setTool("pen");
            closeSliders();
          }}
          ariaLabel="Pen"
          title="Pen"
        />
        <IconButton
          icon={<LuEraser size={16} />}
          active={eraserActive}
          onClick={() => {
            setTool("eraser");
            closeSliders();
          }}
          ariaLabel="Eraser"
          title="Eraser"
        />
        <IconButton
          icon={<FaUndo size={16} />}
          onClick={() => {
            onUndo();
            closeSliders();
          }}
          ariaLabel="Undo"
          title="Undo (Ctrl+Z)"
          disabled={!canUndo}
        />
        <IconButton
          icon={<FaRedo size={16} />}
          onClick={() => {
            onRedo();
            closeSliders();
          }}
          ariaLabel="Redo"
          title="Redo (Ctrl+Shift+Z)"
          disabled={!canRedo}
        />
        <IconButton
          icon={<FaRegCircleDot size={16} />}
          onClick={() => {
            setShowSizeSlider(!showSizeSlider);
            setShowOpacitySlider(false);
          }}
          ariaLabel="Brush size"
          title="Brush size"
        />
        <IconButton
          icon={<RxTransparencyGrid size={14} />}
          onClick={() => {
            setShowOpacitySlider(!showOpacitySlider);
            setShowSizeSlider(false);
          }}
          ariaLabel="Opacity"
          title="Opacity"
        />
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            overflow: "hidden",
            border: "1px solid #d1d5db",
            boxSizing: "border-box",
          }}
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
