"use client";

import * as React from "react";
import { parseColor } from "@ark-ui/react/color-picker";
import { CheckIcon, CopyIcon } from "lucide-react";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerContent,
  ColorPickerControl,
  ColorPickerEyeDropperTrigger,
  ColorPickerSlider,
  ColorPickerSwatchPreview,
  ColorPickerTransparencyGrid,
  ColorPickerTrigger,
  ColorPickerView,
} from "@/components/ui/color-picker";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

type Color = ReturnType<typeof parseColor>;

// 6-digit hex when fully opaque, 8-digit hex (with alpha) otherwise
const toHex = (c: Color) =>
  c.getChannelValue("alpha") < 1 ? c.toString("hexa") : c.toString("hex");

type ColorPickerPopoverProps = {
  /** Initial color, e.g. "#EB5E41" */
  defaultValue?: string;
  /** Fires on every change with a hex string, e.g. "#EB5E41" or "#EB5E41CC" */
  onChange?: (hex: string) => void;
  className?: string;
};

export function ColorPickerPopover({
  defaultValue = "#000000",
  onChange,
  className,
}: ColorPickerPopoverProps) {
  // The picker must stay in an HSL-based color for the hue slider to work.
  const [color, setColor] = React.useState<Color>(() =>
    parseColor(defaultValue).toFormat("hsla"),
  );
  // null = not typing, so the field shows the hex derived from `color`
  const [draft, setDraft] = React.useState<string | null>(null);
  const [invalid, setInvalid] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const hexText = draft ?? toHex(color);

  const commitDraft = () => {
    if (draft === null) return;
    try {
      const raw = draft.trim();
      const next = parseColor(raw.startsWith("#") ? raw : `#${raw}`).toFormat(
        "hsla",
      );
      setColor(next);
      setDraft(null);
      setInvalid(false);
      onChange?.(toHex(next));
    } catch {
      setInvalid(true); // not a valid hex; keep what the user typed
    }
  };

  const copyHex = async () => {
    try {
      await navigator.clipboard.writeText(toHex(color));
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // clipboard can be blocked (insecure context / permissions)
    }
  };

  return (
    <ColorPicker
      value={color.toString()}
      format="hsla"
      positioning={{ placement: "bottom-start" }}
      onValueChange={(details) => {
        setColor(details.value);
        setDraft(null);
        setInvalid(false);
        onChange?.(toHex(details.value));
      }}
    >
      {/* Closed state: just a circle with the current color */}
      <ColorPickerControl className={className}>
        <ColorPickerTrigger
          aria-label="Pick a color"
          className={cn(
            "size-8 rounded-full outline-none",
            "ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          <ColorPickerSwatchPreview className="size-full rounded-full" />
        </ColorPickerTrigger>
      </ColorPickerControl>

      {/* Open state: everything else */}
      <ColorPickerContent className="w-64">
        <ColorPickerArea>
          <ColorPickerAreaThumb />
        </ColorPickerArea>

        <ColorPickerView format="hsla">
          <div className="flex items-center gap-2">
            <ColorPickerEyeDropperTrigger className="size-6 p-1 [&_svg]:size-3.5" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <ColorPickerSlider channel="hue" />
              <ColorPickerSlider channel="alpha">
                <ColorPickerTransparencyGrid />
              </ColorPickerSlider>
            </div>
          </div>
        </ColorPickerView>

        {/* Copy/paste hex */}
        <InputGroup>
          <InputGroupInput
            aria-label="Hex color"
            aria-invalid={invalid}
            spellCheck={false}
            value={hexText}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitDraft();
            }}
            className="font-mono uppercase"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="Copy hex value"
              onClick={copyHex}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </ColorPickerContent>
    </ColorPicker>
  );
}
