import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { DrizzleRefreshTokenStore } from './drizzle-refresh-token.store.js';
import { JwtAuthProvider } from './jwt-auth.provider.js';

// JwtAuthProvider and DrizzleRefreshTokenStore register themselves with the
// authentication package in their constructors; listing them here is what
// makes Nest create them.
@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtAuthProvider, DrizzleRefreshTokenStore],
})
export class AuthModule {}
