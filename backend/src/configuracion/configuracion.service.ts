// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfiguracionRepository } from './configuracion.repository';
import { UpdateSmtpDto } from './dto/update-smtp.dto';

export type SmtpPublicConfig = {
  host: string;
  port: number;
  user: string;
  from: string;
  hasPassword: boolean;
  source: 'database' | 'env' | 'none';
};

export type SmtpResolvedConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
} | null;

@Injectable()
export class ConfiguracionService {
  private readonly logger = new Logger(ConfiguracionService.name);

  constructor(
    private readonly repository: ConfiguracionRepository,
    private readonly config: ConfigService,
  ) {}

  /** Clave de cifrado de secretos en system_settings. */
  private encryptionKey(): string {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Devuelve la contraseña SMTP en claro y, si estaba en texto plano legacy,
   * la re-cifra y persiste (migración suave).
   */
  private async resolveStoredSmtpPass(stored: string): Promise<string> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getSmtpPublic(): Promise<SmtpPublicConfig> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Resolución completa (incluye pass) para el MailService. */
  async resolveSmtp(): Promise<SmtpResolvedConfig> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async updateSmtp(dto: UpdateSmtpDto): Promise<SmtpPublicConfig> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
