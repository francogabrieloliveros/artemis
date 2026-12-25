import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
  index,
  bigint,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password_hash: text("password_hash"),
  google_sub: text("google_sub").unique(),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const canvases = pgTable(
  "canvases",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull().unique(),
    owner_id: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    is_public: boolean("is_public").notNull().default(false),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("canvas_owner_idx").on(table.owner_id),
    check("code_format_check", sql`${table.code} ~ '^[A-Z0-9]{7}$'`),
    check("width_positive_check", sql`${table.width} > 0`),
    check("height_positive_check", sql`${table.height} > 0`),
  ],
);

export const sessions = pgTable("sessions", {
  id: text("id").notNull().primaryKey(),
  user_id: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
  last_active_at: timestamp("last_active_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
});

export const oidcStates = pgTable("oidc_states", {
  state: text("state").notNull().primaryKey(),
  provider: text("provider").notNull(),
  nonce: text("nonce"),
  code_verifier: text("code_verifier").notNull(),
  redirect_to: text("redirect_to"),
  created_at: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
  link_user_id: uuid("link_user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
  link_session_id: text("link_session_id"),
});

export type Point = {
  x: number;
  y: number;
};

export const strokes = pgTable(
  "strokes",
  {
    id: uuid().defaultRandom().primaryKey(),
    canvas_id: uuid("canvas_id")
      .notNull()
      .references(() => canvases.id, { onDelete: "cascade" }),
    author_id: uuid("author_id")
      .notNull()
      .references(() => users.id),
    points: jsonb("points").$type<Point[]>().notNull(),
    color: text("color").notNull(),
    brush_width: integer("brush_width").notNull(),
    erase: boolean("erase").notNull().default(false),
    seq: bigint({ mode: "number" }).generatedAlwaysAsIdentity(),
    deleted_at: timestamp("deleted_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("stroke_canvas_id_idx").on(table.canvas_id, table.id),
    check(
      "points_non_empty_array_check",
      sql`jsonb_typeof(${table.points}) = 'array' AND jsonb_array_length(${table.points}) > 0`,
    ),
    check(
      "brush_width_range_check",
      sql`${table.brush_width} BETWEEN 1 AND 300`,
    ),
  ],
);

export type DbUser = typeof users.$inferSelect;
export type NewDbUser = typeof users.$inferInsert;
export type DbCanvas = typeof canvases.$inferSelect;
export type NewDbCanvas = typeof canvases.$inferInsert;
export type DbStroke = typeof strokes.$inferSelect;
export type NewDbStroke = typeof strokes.$inferInsert;
export type DbSession = typeof sessions.$inferSelect;
export type NewDbSession = typeof sessions.$inferInsert;
export type DbOidcState = typeof oidcStates.$inferSelect;
