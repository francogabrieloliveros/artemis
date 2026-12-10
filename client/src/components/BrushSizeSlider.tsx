"use client";

import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

const MIN = 1;
const MAX = 300;

interface BrushSizeSliderProps {
  value: number;
  onChange: (value: number) => void;
}

const clamp = (n: number) => Math.min(MAX, Math.max(MIN, Math.round(n) || MIN));

export function BrushSizeSlider({ value, onChange }: BrushSizeSliderProps) {
  return (
    <div className="grid w-full min-w-48 gap-3">
      <div className="flex items-center justify-end">
        <Input
          type="number"
          min={MIN}
          max={MAX}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="h-4 w-12 dark:bg-transparent bg-transparent border-none text-right text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>
      <Slider
        value={value}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
        min={MIN}
        max={MAX}
        step={1}
      />
    </div>
  );
}
