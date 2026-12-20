import { Injectable } from "@nestjs/common";
import type { User, PublicUser } from "./schemas/user.schema.js";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database } from "../db/database.js";
import { eq, sql } from "drizzle-orm";
import { DbUser, users } from "../db/schema.js";

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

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

  async findByEmail(email: string): Promise<DbUser | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async findByUsername(username: string): Promise<DbUser | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower${users.username}`, username.toLowerCase()));
    return user;
  }

  async findById(id: string): Promise<DbUser | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async create(
    data: Omit<User, "id" | "password_hash"> & {
      password_hash?: string | null;
    },
  ): Promise<DbUser> {
    const newUser: User = {
      id: crypto.randomUUID(),
      ...data,
      password_hash: data.password_hash ?? "",
    };
    const [user] = await this.db.insert(users).values(newUser).returning();
    return user;
  }
}
