import type { users } from '../db/schema.js';

// The signed-in user as the rest of the app sees it: never the password hash.
export type AuthUser = Pick<typeof users.$inferSelect, 'id' | 'email' | 'name' | 'role'>;

// Tells @nestjs/authentication what @CurrentUser() returns, so it's typed.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
  }
}
