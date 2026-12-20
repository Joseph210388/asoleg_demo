// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MailService } from '../mail/mail.service';
import { NotificacionesService } from '../notificaciones/notificaciones.service';
import { UsersRepository } from '../users/users.repository';
import { CreateSolicitudProfesionalDto } from './dto/create-solicitud-profesional.dto';
import { DenySolicitudProfesionalDto } from './dto/deny-solicitud-profesional.dto';
import { SolicitudProfesionalResponseDto } from './dto/solicitud-profesional-response.dto';
import { SolicitudProfesional } from './entities/solicitud-profesional.entity';
import { SolicitudesProfesionalRepository } from './solicitudes-profesional.repository';

@Injectable()
export class SolicitudesProfesionalService {
  private readonly logger = new Logger(SolicitudesProfesionalService.name);

  constructor(
    private readonly repository: SolicitudesProfesionalRepository,
    private readonly usersRepository: UsersRepository,
    private readonly mailService: MailService,
    private readonly notificaciones: NotificacionesService,
    private readonly config: ConfigService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async create(
    dto: CreateSolicitudProfesionalDto,
  ): Promise<SolicitudProfesionalResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findAll(): Promise<SolicitudProfesionalResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async approve(
    id: number,
    adminUserId: number,
  ): Promise<SolicitudProfesionalResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async deny(
    id: number,
    adminUserId: number,
    dto: DenySolicitudProfesionalDto,
  ): Promise<SolicitudProfesionalResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requirePending(id: number): Promise<SolicitudProfesional> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private buildActivationUrl(token: string): string {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async resolveCategoriaNombre(
    categoriaId: number | null,
  ): Promise<string | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async loadCategoriaNames(
    ids: number[],
  ): Promise<Map<number, string>> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
