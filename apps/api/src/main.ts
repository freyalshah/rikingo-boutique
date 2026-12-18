import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  // Only the storefront may call this API from a browser.
  app.enableCors({ origin: config.get('WEB_ORIGIN', { infer: true }) });

  // Validates any @Param/@Body/@Query that declares a Zod schema; others pass through.
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  // On Ctrl+C or a host shutdown, run cleanup hooks (e.g. close the database pool).
  app.enableShutdownHooks();

  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
