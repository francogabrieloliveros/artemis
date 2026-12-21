"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { isAxiosError } from "axios";
import {
  getCanvas,
  normalizeCode,
  CANVAS_CODE_REGEX,
  getStrokes,
} from "@/lib/canvas";
import type { CanvasConfig } from "@/types/canvas/canvas-config";
import type { Stroke } from "@/types/stroke";

export type CanvasState =
  | { status: "loading" }
  | { status: "ready"; config: CanvasConfig; strokes: Stroke[] }
  | { status: "not-found" }
  | { status: "unauthenticated" }
  | { status: "error" };

type FetchResult = {
  code: string;
  state: Exclude<CanvasState, { status: "loading" }>;
};

export function useCanvas(): CanvasState {
  const params = useParams<{ code: string }>();
  const code = normalizeCode(params.code ?? "");
  const isValidCode = CANVAS_CODE_REGEX.test(code);

  const [result, setResult] = useState<FetchResult | null>(null);

  useEffect(() => {
    if (!isValidCode) return;

    let cancelled = false;

    getCanvas(code)
      .then(async (canvas) => {
        if (cancelled) return;

        if (!canvas) {
          setResult({ code, state: { status: "not-found" } });
          return;
        }

        const strokes = await getStrokes(code).catch(() => []);
        const config: CanvasConfig = {
          width: canvas.width,
          height: canvas.height,
          canvasCode: canvas.code,
          public: canvas.is_public,
          ownerId: canvas.owner_id,
        };
        setResult({ code, state: { status: "ready", config, strokes } });
      })
      .catch((error) => {
        if (cancelled) return;

        if (isAxiosError(error)) {
          if (error.response?.status === 401) {
            setResult({ code, state: { status: "unauthenticated" } });
            return;
          }
          if (error.response?.status === 404) {
            setResult({ code, state: { status: "not-found" } });
            return;
          }
        }

        setResult({ code, state: { status: "error" } });
      });

    return () => {
      cancelled = true;
    };
  }, [code, isValidCode]);

  if (!isValidCode) {
    return { status: "not-found" };
  }

  if (!result || result.code !== code) {
    return { status: "loading" };
  }

  return result.state;
}
