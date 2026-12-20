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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import type { AuthUser } from '../shared/types/auth-user';
import { FavoritosService } from './favoritos.service';
import { AddFavoritoDto, ImportFavoritosDto } from './dto/favoritos.dto';

// Cada cliente solo gestiona sus propios favoritos: el usuario sale siempre del token
@Controller('favoritos')
@UseGuards(JwtAuthGuard, RolesGuard)
// Admin y abogado no guardan despachos ni búsquedas: reciben 403
@Roles('cliente')
export class FavoritosController {
  constructor(private readonly service: FavoritosService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser): Promise<number[]> {
    return this.service.findBufeteIds(user.id);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  add(
    @CurrentUser() user: AuthUser,
    @Body() dto: AddFavoritoDto,
  ): Promise<{ bufeteId: number; added: boolean }> {
    return this.service.addBufete(user.id, dto.bufeteId);
  }

  @Post('importar')
  @HttpCode(HttpStatus.OK)
  import(
    @CurrentUser() user: AuthUser,
    @Body() dto: ImportFavoritosDto,
  ): Promise<{ imported: number }> {
    return this.service.importBufetes(user.id, dto.bufeteIds);
  }

  @Delete(':bufeteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('bufeteId', ParseIntPipe) bufeteId: number,
  ): Promise<void> {
    await this.service.removeBufete(user.id, bufeteId);
  }
}
