import {
  Body,
  Controller,
  DefaultValuePipe,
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
import { ClientChatService } from './client-chat.service';
import { LawyerChatService } from './lawyer-chat.service';
import { ChatMessageDto, StartChatDto, TransferChatDto } from './dto/chat.dto';

const Lang = () => Query('lang', new DefaultValuePipe('es'));

// Solo el cliente registrado escribe; el usuario sale siempre del token
@Controller('mensajes')
export class ClientChatController {
  constructor(private readonly service: ClientChatService) {}

  /** Público: la ficha necesita saber si pinta el cuadro de mensaje. */
  @Get('despacho/:ref')
  areas(@Param('ref') ref: string, @Lang() lang: string) {
    return this.service.findAreas(ref, lang);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('cliente')
  @Get()
  findAll(@CurrentUser() user: AuthUser, @Lang() lang: string) {
    return this.service.findAll(user.id, lang);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('cliente')
  @Get(':id')
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Lang() lang: string,
  ) {
    return this.service.findOne(user.id, id, lang);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('cliente')
  @Post()
  start(@CurrentUser() user: AuthUser, @Body() dto: StartChatDto) {
    return this.service.start(user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('cliente')
  @Post(':id')
  reply(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChatMessageDto,
  ) {
    return this.service.reply(user.id, id, dto.texto);
  }
}

@Controller('profesional/mensajes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('profesional')
export class LawyerChatController {
  constructor(private readonly service: LawyerChatService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Lang() lang: string) {
    return this.service.findAll(user.id, lang);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Lang() lang: string,
  ) {
    return this.service.findOne(user.id, id, lang);
  }

  @Post(':id/atender')
  @HttpCode(HttpStatus.OK)
  take(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.service.take(user.id, id);
  }

  @Post(':id/transferir')
  @HttpCode(HttpStatus.OK)
  transfer(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TransferChatDto,
  ) {
    return this.service.transfer(user.id, id, dto.lawyerId);
  }

  @Post(':id/asignar')
  @HttpCode(HttpStatus.OK)
  assign(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TransferChatDto,
  ) {
    return this.service.assign(user.id, id, dto.lawyerId);
  }

  @Post(':id/cerrar')
  @HttpCode(HttpStatus.OK)
  close(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.service.close(user.id, id);
  }

  @Post(':id')
  reply(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChatMessageDto,
  ) {
    return this.service.reply(user.id, id, dto.texto);
  }
}
