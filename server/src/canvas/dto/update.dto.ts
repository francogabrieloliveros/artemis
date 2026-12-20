import z from "zod";

export const updateCanvasSchema = z.object({
  width: z.int().positive().nullish(),
  height: z.int().positive().nullish(),
  is_public: z.boolean().nullish(),
});

export type UpdateCanvasDto = z.infer<typeof updateCanvasSchema>;
