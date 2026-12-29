import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DATABASE_PORT } from '../database/database.port';
import type { DatabasePort } from '../database/database.port';

@Controller('health')
export class HealthController {
  constructor(@Inject(DATABASE_PORT) private readonly database: DatabasePort) {}

  @Get()
  async check(): Promise<{ status: 'ok'; database: 'connected' }> {
    try {
      await this.database.ping();
    } catch (error) {
      throw new ServiceUnavailableException('PostgreSQL is unavailable.', {
        cause: error,
      });
    }

    return { status: 'ok', database: 'connected' };
  }
}
