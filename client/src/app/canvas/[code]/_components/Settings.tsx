"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SubmitEvent,
  type SetStateAction,
} from "react";
import { Copy } from "lucide-react";
import Modal from "@/components/Modal";
import { CanvasConfig } from "@/types/canvas/canvas-config";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { editCanvasConfig } from "@/lib/canvas";
import { getMe } from "@/lib/auth";

export default function CanvasSettings({
  canvasConfig,
  setCanvasConfig,
  hideSettings,
  disabled,
}: {
  canvasConfig: CanvasConfig;
  setCanvasConfig: Dispatch<SetStateAction<CanvasConfig>>;
  hideSettings: () => void;
  disabled: boolean;
}) {
  const [page, setPage] = useState<"canvas" | "shortcuts">("canvas");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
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
      toast.info("Copied to clipboard");
      hideSettings();
    } catch (err) {
      console.error("Failed to copy canvas code:", err);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (disabled) return;

    await editCanvasConfig(canvasConfig.canvasCode, {
      requester_id: (await getMe())!.id,
      width: parseInt(draft.width),
      height: parseInt(draft.height),
      is_public: draft.public,
    });

    setCanvasConfig((prev) => ({
      ...prev,
      width: draft.width === "" ? prev.width : Number(draft.width),
      height: draft.height === "" ? prev.height : Number(draft.height),
      public: draft.public,
    }));
    hideSettings();
    toast.info("Updated settings successfully.");
  };

  const pageButtonClass =
    "rounded-lg px-2 py-1 hover:-translate-y-0.5 transition-all active:scale-90 text-sm text-center";
  const numberInputClass =
    "rounded-sm text-right w-full disabled:opacity-60 disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

  return (
    <Modal title="Settings" onClose={hideSettings}>
      <div ref={wrapperRef} data-modal className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-2 w-full">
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
                <h3 className="text-2xl">{canvasConfig.canvasCode}</h3>
              </div>
              <button
                type="button"
                aria-label="Copy canvas code"
                className="active:scale-90 transition-transform cursor-pointer"
                onClick={handleCopy}
              >
                <Copy size={16} strokeWidth={1} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <fieldset
                disabled={disabled}
                className="flex min-w-0 flex-col gap-5"
              >
                <div>
                  <span className="text-xs">Dimension</span>
                  <div className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-2">
                    <label htmlFor="canvas-width">Width</label>
                    <div className="flex items-center">
                      <input
                        id="canvas-width"
                        name="width"
                        type="number"
                        min={1}
                        required
                        value={draft.width}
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
                    <label htmlFor="canvas-height">Height</label>
                    <div className="flex items-center">
                      <input
                        id="canvas-height"
                        name="height"
                        type="number"
                        min={1}
                        required
                        value={draft.height}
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
                    <label htmlFor="canvas-public">Public canvas</label>
                    <Switch
                      id="canvas-public"
                      checked={draft.public}
                      onCheckedChange={(checked) =>
                        setDraft((prev) => ({ ...prev, public: checked }))
                      }
                    />
                  </div>
                </div>
              </fieldset>

              {!disabled && (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-primary text-background font-normal text-sm mt-3 px-5 py-1 rounded-lg hover:bg-[#763FE9] active:scale-95 transition-all"
                  >
                    Save
                  </button>
                </div>
              )}
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-2 w-full">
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
        )}
      </div>
    </Modal>
  );
}
