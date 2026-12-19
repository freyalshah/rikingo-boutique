import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AuthModule } from './auth/auth.module.js';
import { envSchema, type Env } from './config/env.js';
import { HealthController } from './health/health.controller.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [
    // Loads apps/api/.env.local (then .env) and validates it with Zod.
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      validationSchema: envSchema,
    }),
    // One PostgreSQL connection pool for the whole app, closed on shutdown.
    DrizzleModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        drizzle,
        connection: config.get('DATABASE_URL', { infer: true }),
      }),
    }),
    // Sign-in with JWT access tokens (15 min) and refresh tokens (30 days,
    // a sign-in lasts at most 90 days). Adds a global guard: every route
    // needs a valid access token unless it is marked @Public().
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        accessToken: {
          key: config.get('JWT_SECRET', { infer: true }),
          issuer: 'rikingo-api',
          audience: 'rikingo-web',
          ttl: '15m',
        },
        refreshToken: { ttl: '30d', absoluteTtl: '90d' },
      }),
    }),
    // Must come after AuthenticationModule. Adds a second global guard that
    // denies any route without @Can(...), @Can.Anyone() or @Public().
    AuthorizationModule.forRoot(),
    AuthModule,
    ProductsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
