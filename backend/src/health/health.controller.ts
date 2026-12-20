import { Controller, Get, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  apiHealth() {
    return {
      status: 'ok',
      service: 'backend-asoleg',
    };
  }

  /** Ruta pública: solo dice si hay conexión. Host, versión o el error del driver sirven para atacar. */
  @Get('db')
  async databaseHealth(): Promise<{ status: 'ok' | 'error' }> {
    const db = await this.databaseService.checkConnection();
    if (db.connected) return { status: 'ok' };
    this.logger.error(db.message);
    return { status: 'error' };
  }
}
