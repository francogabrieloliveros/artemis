import { z } from "zod";

export const strokePointSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export const strokeSchema = z.object({
  id: z.uuid(),
  canvas_id: z.uuid(),
  author_id: z.uuid(),
  points: z
    .array(strokePointSchema)
    .min(1, "Stroke must have at least one point"),
  color: z.string().min(1),
  brush_width: z.int().min(1).max(300),
  erase: z.boolean().default(false),
  created_at: z.date(),
});

export type StrokePoint = z.infer<typeof strokePointSchema>;
export type Stroke = z.infer<typeof strokeSchema>;
