import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import type { AuthUser } from '../shared/types/auth-user';
import { BusquedasGuardadasService } from './busquedas-guardadas.service';
import { CreateBusquedaGuardadaDto } from './dto/create-busqueda-guardada.dto';
import type { BusquedaGuardadaResponseDto } from './dto/busqueda-guardada-response.dto';

// Solo el propio cliente gestiona sus búsquedas: el id de usuario sale del token, nunca del cliente
@Controller('busquedas-guardadas')
@UseGuards(JwtAuthGuard, RolesGuard)
// Admin y abogado no guardan despachos ni búsquedas: reciben 403
@Roles('cliente')
export class BusquedasGuardadasController {
  constructor(private readonly service: BusquedasGuardadasService) {}

  @Get()
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('lang') lang?: string,
  ): Promise<BusquedaGuardadaResponseDto[]> {
    return this.service.findAll(user.id, lang);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateBusquedaGuardadaDto,
    @Query('lang') lang?: string,
  ): Promise<BusquedaGuardadaResponseDto> {
    return this.service.create(user.id, dto, lang);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.service.remove(user.id, id);
  }
}
