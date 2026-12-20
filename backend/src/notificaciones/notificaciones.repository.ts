// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificacionLectura } from './entities/notificacion-lectura.entity';
import { Notificacion } from './entities/notificacion.entity';

@Injectable()
export class NotificacionesRepository {
  constructor(
    @InjectRepository(Notificacion)
    private readonly notificaciones: Repository<Notificacion>,
    @InjectRepository(NotificacionLectura)
    private readonly lecturas: Repository<NotificacionLectura>,
  ) {}

  async createSolicitudAlta(
    solicitudId: number,
    createdAt?: Date,
  ): Promise<Notificacion> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async resolveSolicitudAlta(solicitudId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Avisos activos aún no leídos por este admin. */
  findUnreadForUser(usuarioId: number): Promise<Notificacion[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  findActiveById(id: number): Promise<Notificacion | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async markRead(notificacionId: number, usuarioId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async markAllReadForUser(usuarioId: number): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
