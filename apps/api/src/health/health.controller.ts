import { Controller, Get } from '@nestjs/common';

// GET /health: answers without touching the database, so it shows the
// API process itself is up.
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
