// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { AnalyticsService } from '../analytics/analytics.service';
import {
  BufetesRepository,
  type RecommendedBufetesResponse,
} from './bufetes.repository';
import { BufeteMapMarkerDto } from './dto/bufete-map-marker.dto';
import { BufeteMapQueryDto } from './dto/bufete-map-query.dto';
import { BufetePublicDetailDto } from './dto/bufete-public-detail.dto';
import { BufeteResponseDto } from './dto/bufete-response.dto';
import { CreateBufeteDto } from './dto/create-bufete.dto';
import { UpdateBufeteDto } from './dto/update-bufete.dto';
import { Bufete } from './entities/bufete.entity';

@Injectable()
export class BufetesService {
  constructor(
    private readonly bufetesRepository: BufetesRepository,
    private readonly analytics: AnalyticsService,
  ) {}

  /**
   * Reglas de plan para cada despacho: un colectivo (bufete) solo cabe en Enterprise,
   * y el número de despachos de la organización no puede superar max_offices del plan.
   * Enterprise tiene max_offices = -1 (ilimitado).
   */
  private async assertPlanAllowsFirm(
    organizacionId: number,
    tipo: string,
    newOwner: boolean,
    excludeBufeteId?: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async create(dto: CreateBufeteDto): Promise<BufeteResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Listado del panel de admin: añade plan, titular y número de abogados de cada despacho. */
  async findAll(): Promise<
    (BufeteResponseDto & {
      planNombre: string | null;
      titularNombre: string | null;
      abogados: number;
    })[]
  > {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findForMap(query: BufeteMapQueryDto): Promise<BufeteMapMarkerDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private parseBufeteIds(raw?: string): number[] {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findOne(id: number): Promise<BufeteResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Una visita a la ficha pública. */
  async recordView(ref: string): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requirePublished(ref: string): Promise<Bufete> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Otros despachos para la ficha; comprueba antes que el despacho base existe. */
  /** Recomendados de la misma ciudad o provincia; devuelve también esa zona para el título del carrusel. */
  async findRecommended(
    ref: string,
    limit: number,
    lang = 'es',
  ): Promise<RecommendedBufetesResponse> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Ficha pública con descripción, ubicación y contacto. */
  async findPublicDetail(
    ref: string,
    lang = 'es',
  ): Promise<BufetePublicDetailDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findFicha(id: number) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async update(id: number, dto: UpdateBufeteDto): Promise<BufeteResponseDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async remove(id: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
