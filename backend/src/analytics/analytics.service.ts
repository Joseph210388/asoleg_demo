// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  AnalyticsCategoriaRowDto,
  AnalyticsDashboardResumenDto,
  AnalyticsOverviewDto,
  AnalyticsPerfilRowDto,
  AnalyticsPlanRowDto,
  AnalyticsProvinciaRowDto,
  AnalyticsRegistroDiaComparativaDto,
} from './dto/analytics-dashboard.dto';
import { DateRangeQueryDto } from './dto/date-range-query.dto';

type DateRange = Pick<DateRangeQueryDto, 'desde' | 'hasta'>;

@Injectable()
export class AnalyticsService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Solo se guarda la zona oficial: nunca lo que haya escrito el visitante. */
  async recordSearch(
    place: string,
    categoryId: number | undefined,
    totalResults: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async recordFirmView(firmId: number): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getResumen(
    range: DateRange = {},
  ): Promise<AnalyticsDashboardResumenDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getBusquedasPorCategoria(
    range: DateRange = {},
  ): Promise<AnalyticsCategoriaRowDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getProvinciasMasBuscadas(
    range: DateRange = {},
  ): Promise<AnalyticsProvinciaRowDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async getPerfilesMasVisitados(
    type: 'bufete' | 'abogado',
    range: DateRange = {},
  ): Promise<AnalyticsPerfilRowDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Altas por día, abogado (profesional) frente a cliente, con todos los días del periodo (también los
   * de cero) para que la línea lo cubra entero. Sin periodo se conservan los últimos 90 días.
   */
  async getRegistrosPorDia(
    range: DateRange = {},
  ): Promise<AnalyticsRegistroDiaComparativaDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Abogados en cada plan, incluidos los planes sin nadie. Se mira el plan de su organización:
   * el Básico es gratuito y no siempre tiene una suscripción.
   */
  async getSuscripcionesPorPlan(): Promise<AnalyticsPlanRowDto[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Una sola respuesta con KPIs + series para el dashboard. */
  async getOverview(range: DateRange = {}): Promise<AnalyticsOverviewDto> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
