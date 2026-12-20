// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateVerificacionDto } from './dto/create-verificacion.dto';
import { VerificacionResponseDto } from './dto/verificacion-response.dto';
import { VerificacionesRepository } from './verificaciones.repository';

@Injectable()
export class VerificacionesService {
  constructor(
    private readonly repository: VerificacionesRepository,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async create(
    adminUserId: number,
    dto: CreateVerificacionDto,
  ): Promise<VerificacionResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async assertFirmOwnerVerified(firmId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findAll(): Promise<VerificacionResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
