"use client";

import { RotateCcw, RotateCw } from "lucide-react";

export default function RotateButtons({
  onRotateStep,
}: {
  onRotateStep: (direction: 1 | -1) => void;
}) {
  const buttonClass = "hover:bg-secondary px-2 py-1 transition-all";

  return (
    <div className="inline-flex border bg-card rounded-xl">
      <button
        className={`${buttonClass} rounded-l-xl border-r`}
        onClick={() => onRotateStep(-1)}
      >
        <RotateCcw
          className="active:scale-80 transition-transform"
          strokeWidth={1}
        />
      </button>

      <button
        className={`${buttonClass} rounded-r-xl`}
        onClick={() => onRotateStep(1)}
      >
        <RotateCw
          className="active:scale-80 transition-transform"
          strokeWidth={1}
        />
      </button>
    </div>
  );
}
