import { z } from "zod";
import { strokePointSchema } from "../../../db/stroke.schema.js";

export const createStrokeSchema = z.object({
  points: z
    .array(strokePointSchema)
    .min(1, "Stroke must have at least one point"),
  color: z.string().min(1, "Color is required"),
  brush_width: z
    .int()
    .min(1, "Brush width must be at least 1")
    .max(300, "Brush width must be at most 300"),
  erase: z.boolean().default(false),
});

export const createStrokesSchema = z.array(createStrokeSchema);

export type CreateStrokeDto = z.infer<typeof createStrokeSchema>;
export type CreateStrokesDto = z.infer<typeof createStrokesSchema>;
