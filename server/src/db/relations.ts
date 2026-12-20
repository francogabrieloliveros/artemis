import { defineRelations } from "drizzle-orm";
import * as schema from "./schema.js";

export const relations = defineRelations(schema, (r) => ({
  users: {
    canvases: r.many.canvases(),
    strokes: r.many.strokes(),
    sessions: r.many.sessions(),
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
  sessions: {
    user: r.one.users({
      from: r.sessions.user_id,
      to: r.users.id,
    }),
  },
  oidcStates: {
    user: r.one.users({
      from: r.oidcStates.link_user_id,
      to: r.users.id,
    }),
  },
}));
