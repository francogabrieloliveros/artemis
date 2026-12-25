import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import type { Database } from "../../db/database.js";
import { and, eq, isNull } from "drizzle-orm";
import { strokes, type DbStroke, type NewDbStroke } from "../../db/schema.js";

@Injectable()
export class StrokesRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async findById(strokeId: string): Promise<DbStroke> {
    const [data] = await this.db
      .select()
      .from(strokes)
      .where(eq(strokes.id, strokeId));

    return data;
  }

  async create(
    canvasId: string,
    data: Omit<NewDbStroke, "canvas_id">[],
  ): Promise<DbStroke[]> {
    return await this.db
      .insert(strokes)
      .values(data.map((stroke) => ({ ...stroke, canvas_id: canvasId })))
      .onConflictDoNothing()
      .returning();
  }

  async findByCanvas(canvasId: string): Promise<DbStroke[]> {
    return await this.db
      .select()
      .from(strokes)
      .where(and(eq(strokes.canvas_id, canvasId), isNull(strokes.deleted_at)))
      .orderBy(strokes.seq);
  }

  async undoStroke(canvasId: string, strokeId: string): Promise<void> {
    await this.db
      .update(strokes)
      .set({ deleted_at: new Date() })
      .where(and(eq(strokes.canvas_id, canvasId), eq(strokes.id, strokeId)));
  }

  async redoStroke(canvasId: string, strokeId: string): Promise<void> {
    await this.db
      .update(strokes)
      .set({ deleted_at: null })
      .where(and(eq(strokes.canvas_id, canvasId), eq(strokes.id, strokeId)));
  }
}
