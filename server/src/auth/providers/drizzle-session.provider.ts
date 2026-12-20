import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import {
  AuthenticationStorage,
  OidcStateStore,
  type SessionRecord,
  type SessionStore,
  type OidcTransaction,
} from "@nestjs/authentication";
import { and, eq, lt } from "drizzle-orm";
import { type Database } from "../../db/database.js";
import { DbSession, sessions } from "../../db/schema.js";
import { oidcStates, DbOidcState } from "../../db/schema.js";

@Injectable()
export class DrizzleSessionStore implements SessionStore, OidcStateStore {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this, oidcStates: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id));
    if (!row) return undefined;
    return this.toRecord(row);
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.db.insert(sessions).values({
      id: record.id,
      user_id: record.userId,
      created_at: record.createdAt,
      expires_at: record.expiresAt,
      last_active_at: record.lastActiveAt,
      metadata: record.metadata ?? null,
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.db
      .update(sessions)
      .set({ last_active_at: lastActiveAt })
      .where(
        and(eq(sessions.id, id), lt(sessions.last_active_at, lastActiveAt)),
      );
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await this.db
      .delete(sessions)
      .where(eq(sessions.id, id))
      .returning({ id: sessions.id });
    return result.length > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.user_id, userId));
    return rows.map((row) => this.toRecord(row));
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.user_id, userId));
  }

  async saveOidcState(transaction: OidcTransaction): Promise<void> {
    await this.db.insert(oidcStates).values({
      state: transaction.state,
      provider: transaction.provider,
      nonce: transaction.nonce ?? null,
      code_verifier: transaction.codeVerifier,
      redirect_to: transaction.redirectTo ?? null,
      created_at: transaction.createdAt,
      expires_at: transaction.expiresAt,
      link_user_id: transaction.link?.userId ?? null,
      link_session_id: transaction.link?.sessionId ?? null,
    });
    await this.db
      .delete(oidcStates)
      .where(lt(oidcStates.expires_at, transaction.createdAt));
  }

  async consumeOidcState(state: string): Promise<OidcTransaction | undefined> {
    const [row] = await this.db
      .delete(oidcStates)
      .where(eq(oidcStates.state, state))
      .returning();
    if (!row) return undefined;
    return this.toOidcTransaction(row);
  }

  private toOidcTransaction(row: DbOidcState): OidcTransaction {
    return {
      state: row.state,
      provider: row.provider,
      nonce: row.nonce ?? undefined,
      codeVerifier: row.code_verifier,
      redirectTo: row.redirect_to ?? undefined,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      link: row.link_user_id
        ? { userId: row.link_user_id, sessionId: row.link_session_id! }
        : undefined,
    };
  }

  private toRecord(row: DbSession): SessionRecord {
    return {
      id: row.id,
      userId: row.user_id,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      lastActiveAt: row.last_active_at,
      metadata: row.metadata ?? undefined,
    };
  }
}
