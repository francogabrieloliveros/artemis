import { Injectable } from "@nestjs/common";
import { type Canvas } from "./schema/canvas.schema.js";
import { UsersRepository } from "../users/users.repository.js";
import { InjectDrizzle } from "@nestjs/drizzle";
import { type Database } from "../db/database.js";
import { canvases, NewDbCanvas, type DbCanvas } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { users } from "../db/schema.js";

@Injectable()
export class CanvasRepository {
  constructor(
    private readonly usersRepository: UsersRepository,
    @InjectDrizzle() private readonly db: Database,
  ) {}

  async findByCode(code: string): Promise<DbCanvas | undefined> {
    const [canvas] = await this.db
      .select()
      .from(canvases)
      .where(eq(canvases.code, code));
    return canvas;
  }

  async findByOwner(ownerId: string): Promise<DbCanvas[]> {
    return await this.db
      .select()
      .from(canvases)
      .where(eq(canvases.owner_id, ownerId));
  }

  async findAllPublic(): Promise<(DbCanvas & { username: string })[]> {
    const publicCanvases = await this.db
      .select()
      .from(canvases)
      .innerJoin(users, eq(canvases.owner_id, users.id))
      .where(eq(canvases.is_public, true));

    return publicCanvases.map((pc) => ({
      username: pc.users.username,
      ...pc.canvases,
    }));
  }

  async create(data: NewDbCanvas): Promise<Canvas> {
    const [canvas] = await this.db.insert(canvases).values(data).returning();
    return canvas;
  }

  async update(
    code: string,
    data: Partial<NewDbCanvas>,
  ): Promise<DbCanvas | undefined> {
    const [canvas] = await this.db
      .update(canvases)
      .set(data)
      .where(eq(canvases.code, code))
      .returning();
    return canvas;
  }

  async remove(code: string) {
    await this.db.delete(canvases).where(eq(canvases.code, code));
  }
}
