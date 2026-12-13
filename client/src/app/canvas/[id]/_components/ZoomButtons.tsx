import { ZoomOut, ZoomIn } from "lucide-react";

export default function ZoomButtons({
  onZoomStep,
}: {
  onZoomStep: (direction: 1 | -1) => void;
}) {
  const buttonClass = "hover:bg-secondary px-2 py-1 transition-all";

  return (
    <div className="fixed inline-flex border bg-card rounded-xl top-20 right-5 z-50">
      <button
        className={`${buttonClass} rounded-l-xl border-r`}
        onClick={() => onZoomStep(-1)}
      >
        <ZoomOut
          className="active:scale-80 transition-transform"
          strokeWidth={1}
        />
      </button>

      <button
        className={`${buttonClass} rounded-r-xl`}
        onClick={() => onZoomStep(1)}
      >
        <ZoomIn
          className="active:scale-80 transition-transform"
          strokeWidth={1}
        />
      </button>
    </div>
  );
}
