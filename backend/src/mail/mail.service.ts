// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfiguracionService } from '../configuracion/configuracion.service';

export type ApprovedMailPayload = {
  to: string;
  fullName: string;
  activationUrl: string;
};

export type DeniedMailPayload = {
  to: string;
  fullName: string;
  reason: string;
};

/**
 * Envío SMTP vía Nodemailer.
 * Prioridad: ajustes en BD (panel Configuración) → variables SMTP_* → stub consola.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly configuracion: ConfiguracionService,
  ) {}

  async sendApplicationApproved(payload: ApprovedMailPayload): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async sendApplicationDenied(payload: DeniedMailPayload): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Sin SMTP los correos solo se escriben en consola: el panel debe saberlo para no darlos por enviados. */
  async isConfigured(): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Plantilla HTML ya rellenada; se le añade siempre cómo dejar de recibir avisos. */
  async sendTemplate(to: string, subject: string, html: string): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Envía un correo de prueba. Si el draft trae host/user, usa esos valores; la contraseña vacía
   * se completa con la guardada en BD/env solo si el servidor y el usuario son los guardados.
   */
  async sendTestEmail(
    to: string,
    draft?: {
      host?: string;
      port?: number;
      user?: string;
      pass?: string;
      from?: string;
    },
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async dispatch(
    to: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async sendWithSmtp(
    smtp: {
      host: string;
      port: number;
      user: string;
      pass: string;
      from: string;
    },
    to: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}

export function escapeHtml(value: string): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
