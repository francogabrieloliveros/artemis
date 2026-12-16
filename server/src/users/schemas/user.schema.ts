import { z } from "zod";

export const userSchema = z.object({
  id: z.uuid(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(
      /^[a-z0-9_]+$/,
      "Username can only contain lowercase letters, numbers, and underscores",
    ),
  email: z.email(),
  password_hash: z.string().min(1),
});

export type User = z.infer<typeof userSchema>;
