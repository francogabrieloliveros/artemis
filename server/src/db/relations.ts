import { defineRelations } from "drizzle-orm";
import * as schema from "./schema.js";

export const relations = defineRelations(schema, (r) => ({
  users: {
    canvases: r.many.canvases(),
    strokes: r.many.strokes(),
  },
  canvases: {
    owner: r.one.users({
      from: r.canvases.owner_id,
      to: r.users.id,
    }),
    strokes: r.many.strokes(),
  },
  strokes: {
    canvas: r.one.canvases({
      from: r.strokes.canvas_id,
      to: r.canvases.id,
    }),
    author: r.one.users({
      from: r.strokes.author_id,
      to: r.users.id,
    }),
  },
}));
