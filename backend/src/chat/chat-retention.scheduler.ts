// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import {
  Injectable,
  Logger,
  NotImplementedException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
export const CHAT_KEPT_MONTHS = 12;
export const CHAT_IDLE_MONTHS = 6;

/**
 * Cierra las conversaciones sin mensajes en seis meses y borra las cerradas hace más de un año:
 * ocupan sitio y son datos delicados. Sin el cierre automático, las olvidadas durarían siempre.
 */
@Injectable()
export class ChatRetentionScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ChatRetentionScheduler.name);
  private timer?: NodeJS.Timeout;

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  onModuleInit(): void {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  onModuleDestroy(): void {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async purge(): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
