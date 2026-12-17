import z from "zod";

export const removeCanvasSchema = z.object({
  requester_id: z.uuid(),
});

export type RemoveCanvasDto = z.infer<typeof removeCanvasSchema>;
