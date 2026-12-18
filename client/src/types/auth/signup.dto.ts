import { type User } from "../user";

export type SignUpDto = Omit<User, "id">;
