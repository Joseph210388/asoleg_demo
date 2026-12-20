import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  AnalyticsCategoriaRowDto,
  AnalyticsDashboardResumenDto,
  AnalyticsOverviewDto,
  AnalyticsPerfilRowDto,
  AnalyticsProvinciaRowDto,
  AnalyticsRegistroDiaComparativaDto,
} from './dto/analytics-dashboard.dto';
import { AnalyticsService } from './analytics.service';
import {
  DateRangeQueryDto,
  ProfilesQueryDto,
} from './dto/date-range-query.dto';
import { Roles } from '../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';

@Controller('analytics/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  @Get('overview')
  overview(@Query() range: DateRangeQueryDto): Promise<AnalyticsOverviewDto> {
    return this.service.getOverview(range);
  }

  @Get('resumen')
  resumen(
    @Query() range: DateRangeQueryDto,
  ): Promise<AnalyticsDashboardResumenDto> {
    return this.service.getResumen(range);
  }

  @Get('busquedas-por-categoria')
  busquedasPorCategoria(
    @Query() range: DateRangeQueryDto,
  ): Promise<AnalyticsCategoriaRowDto[]> {
    return this.service.getBusquedasPorCategoria(range);
  }

  @Get('provincias-mas-buscadas')
  provinciasMasBuscadas(
    @Query() range: DateRangeQueryDto,
  ): Promise<AnalyticsProvinciaRowDto[]> {
    return this.service.getProvinciasMasBuscadas(range);
  }

  @Get('perfiles-mas-visitados')
  perfilesMasVisitados(
    @Query() query: ProfilesQueryDto,
  ): Promise<AnalyticsPerfilRowDto[]> {
    const entityType = query.type === 'abogado' ? 'abogado' : 'bufete';
    return this.service.getPerfilesMasVisitados(entityType, query);
  }

  @Get('registros-por-dia')
  registrosPorDia(
    @Query() range: DateRangeQueryDto,
  ): Promise<AnalyticsRegistroDiaComparativaDto[]> {
    return this.service.getRegistrosPorDia(range);
  }
}
