import * as z from "zod/v3";

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
});

export type Env = z.infer<typeof envSchema>;
