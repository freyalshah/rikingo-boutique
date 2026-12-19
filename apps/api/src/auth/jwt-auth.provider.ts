import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import type { AuthUser } from './auth-user.js';
import { AuthService } from './auth.service.js';

// Reads "Authorization: Bearer <access token>" on every request. The package
// checks the signature and expiry; validate() then turns the token's user id
// (`sub`) into the user. Loading the user from the database each time means
// a role change or a deleted account takes effect at once.
@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<AuthUser> {
  constructor(
    private readonly auth: AuthService,
    registry: AuthenticationRegistry,
  ) {
    super(); // verifies with the module's accessToken options (key, issuer, audience)
    registry.registerProvider(this);
  }

  protected validate({ sub }: JwtClaims): Promise<AuthUser | null> | null {
    const id = Number(sub);
    return Number.isInteger(id) && id > 0 ? this.auth.findById(id) : null;
  }
}
