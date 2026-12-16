import * as z from "zod/v3";

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  JWT_SECRET: z
    .string({ required_error: "JWT_SECRET is required in .env" })
    .min(
      32,
      "JWT_SECRET must be at least 32 characters long for HS256 security",
    ),
});

export type Env = z.infer<typeof envSchema>;
