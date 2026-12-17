import z from "zod";

export const createCanvasSchema = z.object({
  owner_id: z.uuid(),
  width: z.int().positive(),
  height: z.int().positive(),
  is_public: z.boolean().default(false),
});

export type CreateCanvasDto = z.infer<typeof createCanvasSchema>;
