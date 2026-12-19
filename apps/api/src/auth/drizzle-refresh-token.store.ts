import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { and, eq, isNotNull, isNull, lt } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sessions } from '../db/schema.js';

type SessionRow = typeof sessions.$inferSelect;

// Keeps @nestjs/authentication's refresh tokens in the sessions table.
// The package decides when to call each method; this class only reads and
// writes rows. Registering it here replaces the package's in-memory store.
@Injectable()
export class DrizzleRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const [row] = await this.db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
    return row ? toRecord(row) : undefined;
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    // Housekeeping: sign-ins past their hard limit can never be used again.
    await this.db.delete(sessions).where(lt(sessions.familyExpiresAt, record.createdAt));

    await this.db.insert(sessions).values({
      id: record.id,
      familyId: record.familyId,
      userId: Number(record.userId), // the package passes ids as text
      claims: record.claims ?? null,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      familyExpiresAt: record.familyExpiresAt,
      usedAt: record.usedAt ?? null,
    });
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    // One conditional UPDATE, not a read then a write: if two requests use
    // the same token at once, only one of them can match "used_at IS NULL".
    const updated = await this.db
      .update(sessions)
      .set({ usedAt: at })
      .where(and(eq(sessions.id, id), isNull(sessions.usedAt)))
      .returning({ id: sessions.id });
    return updated.length === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.familyId, familyId), isNull(sessions.revokedAt)));
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    // Any revoked row marks the whole family, so a token saved after the
    // revocation (a refresh that lost a race) is refused too.
    const [row] = await this.db
      .select({ id: sessions.id })
      .from(sessions)
      .where(and(eq(sessions.familyId, familyId), isNotNull(sessions.revokedAt)))
      .limit(1);
    return row !== undefined;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, Number(userId)), isNull(sessions.revokedAt)));
  }
}

// Database row -> the package's record. Optional fields must be absent
// (undefined), never null.
function toRecord(row: SessionRow): RefreshTokenRecord {
  return {
    id: row.id,
    familyId: row.familyId,
    userId: String(row.userId),
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    familyExpiresAt: row.familyExpiresAt,
    ...(row.usedAt && { usedAt: row.usedAt }),
    ...(row.claims && { claims: row.claims }),
  };
}
