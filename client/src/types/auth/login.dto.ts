import { type User } from "../user";

export type LoginDto = Omit<User, "id" | "username">;
