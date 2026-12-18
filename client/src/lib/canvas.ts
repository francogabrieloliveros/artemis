import type { ApiResponse } from "@/types/api-response";
import { unwrap } from "./utils";
import { api } from "./api";
import { type CreateCanvasDto } from "@/types/canvas/create-canvas.dto";
import { type Canvas } from "@/types/canvas/canvas";
import { type PublicCanvas } from "@/types/canvas/public-canvas";
import { type EditCanvasDto } from "@/types/canvas/edit-canvas.dto";
import { DeleteCanvasDto } from "@/types/canvas/delete-canvas.dto";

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

export async function editCanvasConfig(
  code: string,
  body: EditCanvasDto,
): Promise<Canvas | null> {
  const res = await api.patch<ApiResponse<Canvas>>(
    `/canvas/${encodeURIComponent(code)}`,
    body,
  );
  return unwrap(res.data);
}

export async function deleteCanvas(
  code: string,
  body: DeleteCanvasDto,
): Promise<void> {
  await api.delete(`/canvas/${encodeURIComponent(code)}`, { data: body });
}

export async function listPublicCanvases(): Promise<PublicCanvas[]> {
  const res = await api.get<ApiResponse<PublicCanvas[]>>("/canvas/public");
  return unwrap(res.data);
}

export const CANVAS_CODE_REGEX = /^[A-Z0-9]{7}$/;

export function normalizeCode(input: string) {
  return input.trim().toUpperCase();
}
