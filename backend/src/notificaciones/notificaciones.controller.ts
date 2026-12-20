import {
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
import { NotificacionResponseDto } from './dto/notificacion-response.dto';
import { NotificacionesService } from './notificaciones.service';

@Controller('notificaciones')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class NotificacionesController {
  constructor(private readonly service: NotificacionesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<NotificacionResponseDto[]> {
    return this.service.listForAdmin(user.id);
  }

  @Post('leer-todas')
  @HttpCode(HttpStatus.OK)
  markAll(@CurrentUser() user: AuthUser): Promise<{ marked: number }> {
    return this.service.markAllRead(user.id);
  }

  @Post(':id/leer')
  @HttpCode(HttpStatus.OK)
  markOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<{ ok: true }> {
    return this.service.markOneRead(id, user.id);
  }
}
