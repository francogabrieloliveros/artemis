import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database } from "../db/database.js";
import { eq, sql } from "drizzle-orm";
import { DbUser, NewDbUser, users } from "../db/schema.js";

@Injectable()
export class UsersRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async findByIdentity(subject: string): Promise<DbUser | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.google_sub, subject));
    return user ?? null;
  }

  async linkIdentity(id: string, subject: string): Promise<DbUser | null> {
    const [user] = await this.db
      .update(users)
      .set({ google_sub: subject })
      .where(eq(users.id, id))
      .returning();
    return user ?? null;
  }

  async findByEmail(email: string): Promise<DbUser | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.email})`, email.toLowerCase()));
    return user;
  }

  async findByUsername(username: string): Promise<DbUser | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.username})`, username.toLowerCase()));
    return user;
  }

  async findById(id: string): Promise<DbUser | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async create(data: NewDbUser): Promise<DbUser> {
    const [user] = await this.db.insert(users).values(data).returning();
    return user;
  }
}
