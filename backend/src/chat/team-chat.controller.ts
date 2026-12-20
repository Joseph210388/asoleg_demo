import {
  Body,
  Controller,
  Get,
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
import { ChatMessageDto } from './dto/chat.dto';
import { TeamChatService } from './team-chat.service';

@Controller('profesional/equipo-chat')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('profesional')
export class TeamChatController {
  constructor(private readonly service: TeamChatService) {}

  @Get()
  findContacts(@CurrentUser() user: AuthUser) {
    return this.service.findContacts(user.id);
  }

  @Get(':firmId/:lawyerId')
  findThread(
    @CurrentUser() user: AuthUser,
    @Param('firmId', ParseIntPipe) firmId: number,
    @Param('lawyerId', ParseIntPipe) lawyerId: number,
  ) {
    return this.service.findThread(user.id, firmId, lawyerId);
  }

  @Post(':firmId/:lawyerId')
  send(
    @CurrentUser() user: AuthUser,
    @Param('firmId', ParseIntPipe) firmId: number,
    @Param('lawyerId', ParseIntPipe) lawyerId: number,
    @Body() dto: ChatMessageDto,
  ) {
    return this.service.send(user.id, firmId, lawyerId, dto.texto);
  }
}
