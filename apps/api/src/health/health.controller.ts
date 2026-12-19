import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';

// GET /health: answers without touching the database, so it shows the
// API process itself is up. Public: monitoring tools have no account.
@Public()
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
