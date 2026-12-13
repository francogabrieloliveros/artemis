"use client";

import { useEffect, useRef, useState, Dispatch, SetStateAction } from "react";
import { X, Copy } from "lucide-react";
import { CanvasConfig } from "@/types/canvas-config";
import { Switch } from "@/components/ui/switch";

export default function CanvasSettings({
  canvasConfig,
  setCanvasConfig,
  hideSettings,
}: {
  canvasConfig: CanvasConfig;
  setCanvasConfig: Dispatch<SetStateAction<CanvasConfig>>;
  hideSettings: () => void;
}) {
  const [page, setPage] = useState<"canvas" | "shortcuts">("canvas");

  const sectionRef = useRef<HTMLElement>(null);

  // The canvas container listens to wheel natively (useViewport) and zooms/pans.
  // React's onWheel stopPropagation runs at the React root, too late to stop that
  // native listener, so use a native listener here to halt the wheel before it
  // reaches the canvas container. stopPropagation only stops other handlers — the
  // settings content itself still scrolls on small screens (default action kept).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => e.stopPropagation();
    el.addEventListener("wheel", onWheel);
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const [draft, setDraft] = useState({
    width: canvasConfig.width?.toString() ?? "",
    height: canvasConfig.height?.toString() ?? "",
    public: canvasConfig.public ?? false,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(canvasConfig.canvasCode);
    } catch (err) {
      console.error("Failed to copy canvas code:", err);
    }
  };

  const handleSave = () => {
    setCanvasConfig((prev) => ({
      ...prev,
      width: draft.width === "" ? prev.width : Number(draft.width),
      height: draft.height === "" ? prev.height : Number(draft.height),
      public: draft.public,
    }));
    hideSettings();
  };

  const pageButtonClass =
    "rounded-lg px-2 py-1 hover:-translate-y-0.5 transition-all active:scale-90 text-sm text-center";
  const numberInputClass =
    "rounded-sm text-right w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

  return (
    <section
      ref={sectionRef}
      data-modal
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 bg-black/50 z-60 flex items-center justify-center"
    >
      <div className="relative">
        <X
          strokeWidth={1}
          className="absolute -top-7 right-1 cursor-pointer text-white"
          onClick={hideSettings}
        />

        <div className="bg-background border rounded-2xl overflow-hidden flex flex-col w-[clamp(250px,95dvw,382px)] h-[clamp(250px,80dvh,518px)]">
          <div className="px-5 py-2 flex-1 overflow-y-auto scrollbar-thin flex flex-col gap-5 items-center">
            <h2 className="text-xl w-full pb-1 border-b">Settings</h2>

            <div className="grid grid-cols-2 gap-2 mb-2 w-full">
              <span
                className={`${page === "canvas" ? "bg-secondary" : ""} ${pageButtonClass}`}
                onClick={() => setPage("canvas")}
              >
                Canvas
              </span>
              <span
                className={`${page === "shortcuts" ? "bg-secondary" : ""} ${pageButtonClass}`}
                onClick={() => setPage("shortcuts")}
              >
                Shortcuts
              </span>
            </div>

            {page === "canvas" ? (
              <div className="flex flex-col gap-5 w-full">
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-xs">Canvas code</span>
                    <h3 className="text-2xl ">{canvasConfig.canvasCode}</h3>
                  </div>
                  <button
                    className="active:scale-90 transition-transform cursor-pointer"
                    onClick={handleCopy}
                  >
                    <Copy size={16} strokeWidth={1} />
                  </button>
                </div>

                <div>
                  <span className="text-xs">Dimension</span>
                  <div className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-2">
                    <span>Width</span>
                    <div className="flex items-center">
                      <input
                        value={draft.width}
                        type="number"
                        className={numberInputClass}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            width: e.target.value,
                          }))
                        }
                      />
                      <span className="ml-2">px</span>
                    </div>
                    <span>Height</span>
                    <div className="flex items-center">
                      <input
                        value={draft.height}
                        type="number"
                        className={numberInputClass}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            height: e.target.value,
                          }))
                        }
                      />
                      <span className="ml-2">px</span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-xs">Permissions</span>
                  <div className="flex justify-between items-center">
                    <span>Public canvas</span>
                    <Switch
                      checked={draft.public}
                      onCheckedChange={(checked) =>
                        setDraft((prev) => ({ ...prev, public: checked }))
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSave}
                    className="bg-primary text-background font-normal text-sm px-5 py-1 rounded-lg mt-5 hover:bg-[#763FE9] active:scale-95 transition-all"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : page === "shortcuts" ? (
              <div className="flex flex-col gap-2 mb-5 w-full">
                <h3 className="text-xs">Keyboard shortcuts</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  <span>Space</span>
                  <span>Drag canvas</span>
                  <span>-</span>
                  <span>Zoom out</span>
                  <span>+</span>
                  <span>Zoom in</span>
                  <span>,</span>
                  <span>Rotate left</span>
                  <span>.</span>
                  <span>Rotate right</span>
                  <span>0</span>
                  <span>Reset view</span>
                  <span>[</span>
                  <span>Shrink brush</span>
                  <span>]</span>
                  <span>Enlarge brush</span>
                  <span>P</span>
                  <span>Pen tool</span>
                  <span>E</span>
                  <span>Eraser tool</span>
                  <span>⌘Z / Ctrl+Z</span>
                  <span>Undo</span>
                  <span>⌘⇧Z / Ctrl+Shift+Z</span>
                  <span>Redo</span>
                </div>
              </div>
            ) : undefined}
          </div>
        </div>
      </div>
    </section>
  );
}
