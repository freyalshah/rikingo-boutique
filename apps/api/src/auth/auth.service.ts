import { ConflictException, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { PasswordHasher } from '@nestjs/authentication';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users } from '../db/schema.js';
import type { AuthUser } from './auth-user.js';

// The columns that make up an AuthUser: everything but the password hash.
const authUserColumns = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
};

// Postgres error code for "a UNIQUE constraint would be broken".
const UNIQUE_VIOLATION = '23505';

@Injectable()
export class AuthService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /** Creates a customer account. The role is always "customer" here. */
  async registerCustomer(email: string, password: string, name: string): Promise<AuthUser> {
    const passwordHash = await this.passwordHasher.hash(password);
    try {
      const [user] = await this.db
        .insert(users)
        .values({ email, passwordHash, name, role: 'customer' })
        .returning(authUserColumns);
      return user!;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  /** The user for this email and password, or null if either is wrong. */
  async verifyPassword(email: string, password: string): Promise<AuthUser | null> {
    const [found] = await this.db
      .select({ ...authUserColumns, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    // Called even when no user was found (with undefined): it then checks a
    // dummy hash, so a wrong email takes as long as a wrong password and
    // nobody can probe which emails have accounts.
    const valid = await this.passwordHasher.verify(password, found?.passwordHash);
    if (!valid || !found) return null;

    const { passwordHash: _, ...user } = found;
    return user;
  }

  /** Loads a user by id, for checking each request's access token. */
  async findById(id: number): Promise<AuthUser | null> {
    const [user] = await this.db.select(authUserColumns).from(users).where(eq(users.id, id)).limit(1);
    return user ?? null;
  }
}

// Drizzle wraps the driver's error, so look at it and at its cause.
function isUniqueViolation(error: unknown): boolean {
  const codeOf = (e: unknown) => (e as { code?: unknown } | null)?.code;
  return codeOf(error) === UNIQUE_VIOLATION || codeOf((error as { cause?: unknown })?.cause) === UNIQUE_VIOLATION;
}
