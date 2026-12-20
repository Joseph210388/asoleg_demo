// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { BusquedasGuardadasRepository } from './busquedas-guardadas.repository';
import type { BusquedaGuardadaResponseDto } from './dto/busqueda-guardada-response.dto';
import { CreateBusquedaGuardadaDto } from './dto/create-busqueda-guardada.dto';

// Límite por cliente: evita que la lista crezca sin control y mantiene el perfil manejable
export const MAX_BUSQUEDAS_GUARDADAS = 20;

@Injectable()
export class BusquedasGuardadasService {
  constructor(private readonly repository: BusquedasGuardadasRepository) {}

  async findAll(
    userId: number,
    lang?: string,
  ): Promise<BusquedaGuardadaResponseDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Si la búsqueda ya existe la devuelve sin duplicarla, así un doble clic
   * no genera dos filas.
   */
  async create(
    userId: number,
    dto: CreateBusquedaGuardadaDto,
    lang?: string,
  ): Promise<BusquedaGuardadaResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async remove(userId: number, id: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async findOneOrThrow(
    userId: number,
    id: number,
    lang?: string,
  ): Promise<BusquedaGuardadaResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
