// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { ConsoleLogger } from '@nestjs/common';

/**
 * Filtra ruido de Nest (InstanceLoader, etc.) pero deja ver logs de negocio y HTTP.
 */
export class AppLogger extends ConsoleLogger {
  private readonly blockedContexts = new Set([
    'InstanceLoader',
    'RoutesResolver',
    'RouterExplorer',
    'NestFactory',
    'NestApplication',
  ]);

  log(message: unknown, context?: string): void {
    throw new Error('Lógica privada: disponible solo en la versión completa');
  }

  error(message: unknown, stack?: string, context?: string): void {
    throw new Error('Lógica privada: disponible solo en la versión completa');
  }

  warn(message: unknown, context?: string): void {
    throw new Error('Lógica privada: disponible solo en la versión completa');
  }
}
