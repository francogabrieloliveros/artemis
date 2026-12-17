import { Injectable } from "@nestjs/common";
import type { User, PublicUser } from "./schemas/user.schema.js";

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
  private readonly identities = new Map<string, string>();

  async findByIdentity(
    provider: string,
    subject: string,
  ): Promise<PublicUser | null> {
    const id = this.identities.get(`${provider}:${subject}`);
    return id ? ((await this.findById(id)) ?? null) : null;
  }

  async linkIdentity(
    id: string,
    provider: string,
    subject: string,
  ): Promise<PublicUser | null> {
    this.identities.set(`${provider}:${subject}`, id);
    return (await this.findById(id)) ?? null;
  }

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

  async create(
    data: Omit<User, "id" | "password_hash"> & {
      password_hash?: string | null;
    },
  ): Promise<User> {
    const newUser: User = {
      id: crypto.randomUUID(),
      ...data,
      password_hash: data.password_hash ?? "",
    };

    this.users.push(newUser);
    return newUser;
  }
}
