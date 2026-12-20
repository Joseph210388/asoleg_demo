import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateVerificacionDto } from './dto/create-verificacion.dto';
import { VerificacionResponseDto } from './dto/verificacion-response.dto';
import { VerificacionesService } from './verificaciones.service';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { Roles } from '../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import type { AuthUser } from '../shared/types/auth-user';

@Controller('verificaciones')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class VerificacionesController {
  constructor(private readonly service: VerificacionesService) {}

  @Get()
  findAll(): Promise<VerificacionResponseDto[]> {
    return this.service.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateVerificacionDto,
  ): Promise<VerificacionResponseDto> {
    return this.service.create(user.id, dto);
  }
}
