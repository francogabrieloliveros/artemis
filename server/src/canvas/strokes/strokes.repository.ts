import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import type { Database } from "../../db/database.js";
import { eq } from "drizzle-orm";
import { strokes, type DbStroke, type NewDbStroke } from "../../db/schema.js";

@Injectable()
export class StrokesRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async create(
    canvasId: string,
    data: Omit<NewDbStroke, "canvas_id">[],
  ): Promise<DbStroke[]> {
    return await this.db
      .insert(strokes)
      .values(data.map((stroke) => ({ ...stroke, canvas_id: canvasId })))
      .returning();
  }

  async findByCanvas(canvasId: string): Promise<DbStroke[]> {
    return await this.db
      .select()
      .from(strokes)
      .where(eq(strokes.canvas_id, canvasId))
      .orderBy(strokes.created_at);
  }
}
