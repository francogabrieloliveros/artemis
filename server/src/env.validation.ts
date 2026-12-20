import * as z from "zod/v3";

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  APP_URL: z.string().url(),
  CLIENT_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is required"),
  DATABASE_URL: z.string(),
});

export type Env = z.infer<typeof envSchema>;
