import { Injectable } from "@nestjs/common";
import type { User } from "./schemas/user.schema.js";

@Injectable()
export class UsersRepository {
  // This is a placeholder
  private readonly users: User[] = [
    {
      id: "550e8400-e29b-41d4-a716-446655440001",
      username: "coco",
      email: "coco@gmail.com",
      password_hash: "helloWorld123",
    },
    {
      id: "550e8400-e29b-41d4-a716-446655440002",
      username: "ococ",
      email: "ococ@gmail.com",
      password_hash: "helloWorld321",
    },
  ];

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
  }

  async findByUsername(username: string): Promise<User | undefined> {
    return this.users.find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((user) => user.id === id);
  }

  async create(data: Omit<User, "id">): Promise<User> {
    const newUser: User = { id: crypto.randomUUID(), ...data };

    this.users.push(newUser);
    return newUser;
  }
}
