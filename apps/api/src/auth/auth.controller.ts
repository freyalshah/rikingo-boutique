import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { z } from 'zod';
import type { AuthUser } from './auth-user.js';
import { AuthService } from './auth.service.js';

// Emails are trimmed and lowercased, so "Asha@Mail.com " and "asha@mail.com"
// are the same account.
const email = z.string().trim().toLowerCase().pipe(z.email());

const signUpSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password: z.string().min(8, 'must be at least 8 characters').max(200),
});

const signInSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});

const refreshTokenSchema = z.object({ refreshToken: z.string().min(1).max(200) });

// What sign-up, sign-in and refresh return:
// { accessToken, expiresIn (seconds), refreshToken }
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokenService,
  ) {}

  // POST /auth/sign-up: new customers only. Admins are never created here.
  @Public()
  @Post('sign-up')
  async signUp(@Body({ schema: signUpSchema }) body: z.infer<typeof signUpSchema>) {
    const user = await this.auth.registerCustomer(body.email, body.password, body.name);
    return this.tokens.issue(String(user.id), { method: 'password', claims: { amr: ['pwd'] } });
  }

  // POST /auth/sign-in: customers and admins alike.
  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body({ schema: signInSchema }) body: z.infer<typeof signInSchema>) {
    const user = await this.auth.verifyPassword(body.email, body.password);
    // One message for both cases, so it doesn't reveal which emails exist.
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return this.tokens.issue(String(user.id), { method: 'password', claims: { amr: ['pwd'] } });
  }

  // POST /auth/refresh: swaps a refresh token for a new pair. A used,
  // expired or unknown token gets a 401 (a reused one also signs that
  // device out).
  @Public()
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body({ schema: refreshTokenSchema }) body: z.infer<typeof refreshTokenSchema>) {
    return this.tokens.refresh(body.refreshToken);
  }

  // POST /auth/sign-out: ends this device's sign-in. Answers the same
  // whether or not the token was valid, so it reveals nothing.
  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut(@Body({ schema: refreshTokenSchema }) body: z.infer<typeof refreshTokenSchema>) {
    await this.tokens.revoke(body.refreshToken);
  }

  // GET /auth/me: who the access token belongs to. Any signed-in user.
  @Can.Anyone()
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
