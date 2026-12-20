import { Throttle } from '@nestjs/throttler';
import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CreateBufeteDto } from './dto/create-bufete.dto';
import { BufeteMapMarkerDto } from './dto/bufete-map-marker.dto';
import { BufeteMapQueryDto } from './dto/bufete-map-query.dto';
import { BufetePublicDetailDto } from './dto/bufete-public-detail.dto';
import { BufeteResponseDto } from './dto/bufete-response.dto';
import { UpdateBufeteDto } from './dto/update-bufete.dto';
import { BufetesService } from './bufetes.service';
import type { RecommendedBufetesResponse } from './bufetes.repository';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';

@Controller('bufetes')
export class BufetesController {
  constructor(private readonly bufetesService: BufetesService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateBufeteDto): Promise<BufeteResponseDto> {
    return this.bufetesService.create(dto);
  }

  /** El listado completo es solo del panel: en abierto entregaba el directorio de una vez. */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get()
  findAll() {
    return this.bufetesService.findAll();
  }

  /** Público: marcadores para Leaflet (OpenStreetMap, sin Google Maps). */
  @Get('map')
  findForMap(@Query() query: BufeteMapQueryDto): Promise<BufeteMapMarkerDto[]> {
    return this.bufetesService.findForMap(query);
  }

  /** Otros despachos que se recomiendan bajo la ficha (máximo 20). */
  @Get(':ref/recomendados')
  findRecommended(
    @Param('ref') ref: string,
    @Query('lang') lang?: string,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
  ): Promise<RecommendedBufetesResponse> {
    const safeLimit = Math.min(Math.max(limit ?? 10, 1), 20);
    return this.bufetesService.findRecommended(ref, safeLimit, lang ?? 'es');
  }

  /** Ficha pública del despacho; «ref» es el final de su dirección, con el código. */
  @Get(':ref/detail')
  findPublicDetail(
    @Param('ref') ref: string,
    @Query('lang') lang?: string,
  ): Promise<BufetePublicDetailDto> {
    return this.bufetesService.findPublicDetail(ref, lang ?? 'es');
  }

  /** La web avisa de cada visita a una ficha; el panel del admin las cuenta. */
  @Post(':ref/visita')
  @Throttle({ default: { ttl: 60_000, limit: 60 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  recordView(@Param('ref') ref: string): Promise<void> {
    return this.bufetesService.recordView(ref);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get(':id/ficha')
  findFicha(@Param('id', ParseIntPipe) id: number) {
    return this.bufetesService.findFicha(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<BufeteResponseDto> {
    return this.bufetesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBufeteDto,
  ): Promise<BufeteResponseDto> {
    return this.bufetesService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.bufetesService.remove(id);
  }
}
