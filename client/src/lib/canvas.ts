import type { ApiResponse } from "@/types/api-response";
import { unwrap } from "./utils";
import { api } from "./api";
import { type CreateCanvasDto } from "@/types/canvas/create-canvas.dto";
import { type Canvas } from "@/types/canvas/canvas";
import { type PublicCanvas } from "@/types/canvas/public-canvas";
import { type EditCanvasDto } from "@/types/canvas/edit-canvas.dto";
import { Stroke } from "@/types/stroke";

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

export async function deleteCanvas(code: string): Promise<void> {
  await api.delete(`/canvas/${encodeURIComponent(code)}`);
}

export async function listPublicCanvases(): Promise<PublicCanvas[]> {
  const res = await api.get<ApiResponse<PublicCanvas[]>>("/canvas/public");
  return unwrap(res.data);
}

type ServerStroke = Omit<Stroke, "width"> & { brush_width: number };

function toClientStroke(s: ServerStroke): Stroke {
  return { ...s, width: s.brush_width };
}

function toServerStrokes(strokes: Stroke[]): ServerStroke[] {
  return strokes.map((s) => ({ ...s, brush_width: s.width }));
}

export async function getStrokes(code: string): Promise<Stroke[]> {
  const res = await api.get<ApiResponse<ServerStroke[]>>(
    `/canvas/${encodeURIComponent(code)}/strokes`,
  );
  return unwrap(res.data).map(toClientStroke);
}

export async function saveStrokes(
  code: string,
  strokes: Stroke[],
): Promise<Stroke[]> {
  const res = await api.post<ApiResponse<ServerStroke[]>>(
    `/canvas/${encodeURIComponent(code)}/strokes`,
    toServerStrokes(strokes),
  );
  return unwrap(res.data).map(toClientStroke);
}

export async function undoStroke(code: string, id: string): Promise<void> {
  await api.delete(
    `/canvas/${encodeURIComponent(code)}/strokes/${encodeURIComponent(id)}`,
  );
}

export async function restoreStroke(code: string, id: string): Promise<void> {
  await api.post(
    `/canvas/${encodeURIComponent(code)}/strokes/${encodeURIComponent(id)}/restore`,
  );
}

export const CANVAS_CODE_REGEX = /^[A-Z0-9]{7}$/;

export function normalizeCode(input: string) {
  return input.trim().toUpperCase();
}
