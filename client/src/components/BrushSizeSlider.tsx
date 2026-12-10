"use client";

import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface BrushSizeSliderProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
}

export const clamp = (n: number, min: number, max: number) =>
  n < min ? min : n > max ? max : n;

export function BrushSizeSlider({
  value,
  onChange,
  min,
  max,
}: BrushSizeSliderProps) {
  return (
    <div className="grid w-full min-w-48 gap-3">
      <div className="flex items-center justify-end">
        <Input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
          className="h-4 w-12 font-light dark:bg-transparent bg-transparent border-none text-right text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none  [-webkit-text-stroke:0.3px_background]"
        />
      </div>
      <Slider
        value={value}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
        min={min}
        max={max}
        step={1}
      />
    </div>
  );
}
