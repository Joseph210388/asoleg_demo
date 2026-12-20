// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { NotificacionResponseDto } from './dto/notificacion-response.dto';
import { NotificacionesRepository } from './notificaciones.repository';

@Injectable()
export class NotificacionesService {
  private readonly logger = new Logger(NotificacionesService.name);

  constructor(private readonly repository: NotificacionesRepository) {}

  async listForAdmin(usuarioId: number): Promise<NotificacionResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async markOneRead(
    notificacionId: number,
    usuarioId: number,
  ): Promise<{ ok: true }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async markAllRead(usuarioId: number): Promise<{ marked: number }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Llamar al crear una solicitud de alta. */
  async notifySolicitudAlta(solicitudId: number, createdAt?: Date) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Llamar al aprobar/denegar: desaparece para todos los admins. */
  async resolveSolicitudAlta(solicitudId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
