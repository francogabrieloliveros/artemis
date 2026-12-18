import type { ApiResponse } from "@/types/api-response";
import { unwrap } from "./utils";
import { api } from "./api";
import { type CreateCanvasDto } from "@/types/canvas/create-canvas.dto";
import { type Canvas } from "@/types/canvas/canvas";
import { type PublicCanvas } from "@/types/canvas/public-canvas";

export async function createCanvas(dto: CreateCanvasDto): Promise<Canvas> {
  const res = await api.post<ApiResponse<Canvas>>("/canvas", dto);

  return unwrap(res.data);
}

export async function getCanvas(code: string): Promise<Canvas | null> {
  const res = await api.get<ApiResponse<Canvas>>(
    `/canvas/${encodeURIComponent(code)}`,
  );
  return unwrap(res.data);
}

export async function listPublicCanvases(): Promise<PublicCanvas[]> {
  const res = await api.get<ApiResponse<PublicCanvas[]>>("/canvas/public");
  return unwrap(res.data);
}

export const CANVAS_CODE_REGEX = /^[A-Z0-9]{7}$/;

export function normalizeCode(input: string) {
  return input.trim().toUpperCase();
}
