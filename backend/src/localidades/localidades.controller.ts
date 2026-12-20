import { Controller, Get, Query } from '@nestjs/common';
import {
  LocalidadByValueQueryDto,
  LocalidadCoordsQueryDto,
  LocalidadQueryDto,
  LocalidadResolveQueryDto,
  MunicipalityPageQueryDto,
} from './dto/localidad-query.dto';
import type { MunicipalityPage } from './municipality-search';
import { LocalidadBoundaryDto } from './dto/localidad-boundary.dto';
import { LocalidadResponseDto } from './dto/localidad-response.dto';
import { LocalidadesService } from './localidades.service';

/** Rutas públicas de ubicaciones: `/locations` (canónica) y `/localidades` (alias legacy). */
@Controller(['locations', 'localidades'])
export class LocalidadesController {
  constructor(private readonly service: LocalidadesService) {}

  @Get()
  search(@Query() query: LocalidadQueryDto): Promise<LocalidadResponseDto[]> {
    if (query.scope === 'provincia') {
      return this.service.searchProvinces(
        query.q ?? '',
        query.lang ?? 'es',
        query.limit ?? 52,
      );
    }
    if (query.scope === 'municipio' && query.provincia?.trim()) {
      return this.service.findMunicipalitiesByProvince(
        query.provincia,
        query.lang ?? 'es',
        query.limit ?? 500,
      );
    }
    return this.service.search(
      query.q ?? '',
      query.lang ?? 'es',
      query.limit ?? 14,
    );
  }

  @Get('defaults')
  defaults(@Query() query: LocalidadQueryDto): Promise<LocalidadResponseDto[]> {
    if (query.scope === 'provincia') {
      return this.service.findProvinces(query.lang ?? 'es');
    }
    if (query.scope === 'municipio' && query.provincia?.trim()) {
      return this.service.findMunicipalitiesByProvince(
        query.provincia,
        query.lang ?? 'es',
        query.limit ?? 500,
      );
    }
    return this.service.findDefaults(query.lang ?? 'es', query.limit ?? 8);
  }

  @Get('municipalities')
  municipalities(@Query() query: MunicipalityPageQueryDto): MunicipalityPage {
    return this.service.findMunicipalityPage({
      q: query.q,
      provinces: query.provincia,
      offset: query.offset,
      limit: query.limit,
    });
  }

  @Get('resolve')
  resolve(
    @Query() query: LocalidadResolveQueryDto,
  ): Promise<LocalidadResponseDto | null> {
    return this.service.resolve(query.q, query.lang ?? 'es');
  }

  @Get('by-search-value')
  findBySearchValue(
    @Query() query: LocalidadByValueQueryDto,
  ): Promise<LocalidadResponseDto | null> {
    return this.service.findBySearchValue(query.value, query.lang ?? 'es');
  }

  @Get('from-coords')
  resolveFromCoords(
    @Query() query: LocalidadCoordsQueryDto,
  ): Promise<LocalidadResponseDto | null> {
    return this.service.resolveFromCoords(
      query.lat,
      query.lng,
      query.lang ?? 'es',
    );
  }

  @Get('geocode')
  geocode(
    @Query() query: LocalidadByValueQueryDto,
  ): Promise<{ lat: number; lng: number } | null> {
    return this.service.geocode(query.value, query.lang ?? 'es');
  }

  @Get('boundary')
  boundary(
    @Query() query: LocalidadByValueQueryDto,
  ): Promise<LocalidadBoundaryDto | null> {
    return this.service.getBoundary(query.value, query.lang ?? 'es');
  }
}
