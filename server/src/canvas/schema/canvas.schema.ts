import z from "zod";

export const canvasSchema = z.object({
  id: z.uuid(),
  code: z
    .string()
    .regex(/^[A-Z0-9]{7}$/, "Code must be 7 uppercase alphanumeric characters"),
  owner_id: z.uuid(),
  width: z.int().positive(),
  height: z.int().positive(),
  is_public: z.boolean().default(false),
  created_at: z.date(),
  updated_at: z.date(),
});

export type Canvas = z.infer<typeof canvasSchema>;
