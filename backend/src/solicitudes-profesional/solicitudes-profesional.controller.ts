import { LimitByAccount } from '../shared/rate-limit';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { Roles } from '../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import type { AuthUser } from '../shared/types/auth-user';
import { BAR_ASSOCIATIONS } from '../shared/identity/bar-associations';
import { ApproveSolicitudProfesionalDto } from './dto/approve-solicitud-profesional.dto';
import { CreateSolicitudProfesionalDto } from './dto/create-solicitud-profesional.dto';
import { DenySolicitudProfesionalDto } from './dto/deny-solicitud-profesional.dto';
import { SolicitudProfesionalResponseDto } from './dto/solicitud-profesional-response.dto';
import { SolicitudesProfesionalService } from './solicitudes-profesional.service';

/** Lista para los desplegables de colegio: la misma que valida el alta. */
@Controller('public/colegios-abogados')
export class ColegiosAbogadosController {
  @Get()
  findAll(): readonly string[] {
    return BAR_ASSOCIATIONS;
  }
}

@Controller('solicitudes-profesional')
export class SolicitudesProfesionalController {
  constructor(private readonly service: SolicitudesProfesionalService) {}

  @Post()
  @LimitByAccount()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateSolicitudProfesionalDto,
  ): Promise<SolicitudProfesionalResponseDto> {
    return this.service.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  findAll(): Promise<SolicitudProfesionalResponseDto[]> {
    return this.service.findAll();
  }

  @Post(':id/aprobar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  approve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
    @Body() _confirmation: ApproveSolicitudProfesionalDto,
  ): Promise<SolicitudProfesionalResponseDto> {
    return this.service.approve(id, user.id);
  }

  @Post(':id/denegar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  deny(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
    @Body() dto: DenySolicitudProfesionalDto,
  ): Promise<SolicitudProfesionalResponseDto> {
    return this.service.deny(id, user.id, dto);
  }
}
