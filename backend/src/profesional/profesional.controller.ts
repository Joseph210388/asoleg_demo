import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MEDIA_UPLOAD_MAX_BYTES } from '../media/media.constants';
import type { UploadedFilePayload } from '../media/media.service';
import { FirmImagesService } from './firm-images.service';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import type { AuthUser } from '../shared/types/auth-user';
import { CancelPlanDto, ChangePlanDto } from './dto/change-plan.dto';
import {
  CreateDespachoDto,
  SetDespachoStateDto,
} from './dto/firm-lifecycle.dto';
import { FirmLifecycleService } from './firm-lifecycle.service';
import { FirmStatsService } from './firm-stats.service';
import { PlanChangeService } from './plan-change.service';
import { InviteLawyerDto } from './dto/team.dto';
import { TeamService } from './team.service';
import { ProfesionalService } from './profesional.service';
import {
  UpdateDespachoDto,
  UpdateProfesionalPerfilDto,
} from './dto/profesional.dto';

// Portal del abogado: solo rol profesional. Todo se resuelve desde el token, nunca desde un id libre
@Controller('profesional')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('profesional')
export class ProfesionalController {
  constructor(
    private readonly service: ProfesionalService,
    private readonly planChange: PlanChangeService,
    private readonly images: FirmImagesService,
    private readonly team: TeamService,
    private readonly lifecycle: FirmLifecycleService,
    private readonly stats: FirmStatsService,
  ) {}

  @Get('estadisticas')
  getStats(
    @CurrentUser() user: AuthUser,
    @Query('dias', new DefaultValuePipe(30), ParseIntPipe) days: number,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
    @Query('despacho', new ParseIntPipe({ optional: true })) firmId?: number,
  ) {
    return this.stats.get(user.id, days, lang, firmId);
  }

  @Post('despachos/:id/invitaciones')
  invite(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: InviteLawyerDto,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
  ) {
    return this.team.invite(user.id, id, dto.email, lang);
  }

  @Delete('despachos/:id/invitaciones/:invitationId')
  cancelInvitation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('invitationId', ParseIntPipe) invitationId: number,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
  ) {
    return this.team.cancelInvitation(user.id, id, invitationId, lang);
  }

  @Delete('despachos/:id/miembros/:lawyerId')
  removeMember(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('lawyerId', ParseIntPipe) lawyerId: number,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
  ) {
    return this.team.removeMember(user.id, id, lawyerId, lang);
  }

  @Post('despachos/:id/salir')
  leave(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.team.leave(user.id, id);
  }

  @Post('invitaciones/:id/aceptar')
  acceptInvitation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.team.accept(user.id, id);
  }

  @Post('invitaciones/:id/rechazar')
  rejectInvitation(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.team.reject(user.id, id);
  }

  @Post('plan')
  changePlan(@CurrentUser() user: AuthUser, @Body() dto: ChangePlanDto) {
    return this.planChange.changePlan(user.id, dto);
  }

  /** Acepta las condiciones actuales del plan que ya paga. */
  @Post('plan/condiciones')
  acceptNewTerms(@CurrentUser() user: AuthUser) {
    return this.planChange.acceptNewTerms(user.id);
  }

  @Delete('plan/condiciones')
  cancelNewTerms(@CurrentUser() user: AuthUser) {
    return this.planChange.cancelNewTerms(user.id);
  }

  /** Programa la vuelta a Básico para cuando acabe el periodo pagado. */
  @Post('plan/baja')
  scheduleDowngrade(@CurrentUser() user: AuthUser, @Body() dto: CancelPlanDto) {
    return this.planChange.scheduleDowngrade(user.id, dto.keepFirmId);
  }

  @Delete('plan/baja')
  cancelDowngrade(@CurrentUser() user: AuthUser) {
    return this.planChange.cancelDowngrade(user.id);
  }

  @Get('plan/condiciones')
  findNewTerms(@CurrentUser() user: AuthUser) {
    // Objeto siempre: una respuesta vacía no es JSON
    return this.planChange.findNewTerms(user.id).then((terms) => ({ terms }));
  }

  @Get('resumen')
  getResumen(@CurrentUser() user: AuthUser) {
    return this.service.getResumen(user.id);
  }

  @Get('perfil')
  getPerfil(@CurrentUser() user: AuthUser) {
    return this.service.getPerfil(user.id);
  }

  @Patch('perfil')
  updatePerfil(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateProfesionalPerfilDto,
  ) {
    return this.service.updatePerfil(user.id, dto);
  }

  @Get('despachos')
  listDespachos(
    @CurrentUser() user: AuthUser,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
  ) {
    return this.listWithPermissions(user.id, lang);
  }

  private async listWithPermissions(userId: number, lang: string) {
    const list = await this.service.listDespachos(userId, lang);
    return { ...list, canAddFirm: await this.lifecycle.canAdd(userId) };
  }

  @Post('despachos')
  createDespacho(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateDespachoDto,
  ) {
    return this.lifecycle.create(user.id, dto);
  }

  @Patch('despachos/:id/estado')
  setDespachoState(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetDespachoStateDto,
  ) {
    return this.lifecycle.setActive(user.id, id, dto.active);
  }

  @Delete('despachos/:id')
  removeDespacho(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.lifecycle.remove(user.id, id);
  }

  @Get('despachos/:id')
  getDespacho(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
  ) {
    return this.service.getDespacho(user.id, id, lang);
  }

  @Post('despachos/:id/logo')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MEDIA_UPLOAD_MAX_BYTES } }),
  )
  changeLogo(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: UploadedFilePayload,
  ) {
    return this.images.changeLogo(user.id, id, file);
  }

  @Delete('despachos/:id/logo')
  removeLogo(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.images.removeLogo(user.id, id);
  }

  @Post('despachos/:id/fotos')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MEDIA_UPLOAD_MAX_BYTES } }),
  )
  addPhoto(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: UploadedFilePayload,
  ) {
    return this.images.addPhoto(user.id, id, file);
  }

  @Patch('despachos/:id/fotos/:photoId/portada')
  setCover(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('photoId', ParseIntPipe) photoId: number,
  ) {
    return this.images.setCover(user.id, id, photoId);
  }

  @Delete('despachos/:id/fotos/:photoId')
  removePhoto(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('photoId', ParseIntPipe) photoId: number,
  ) {
    return this.images.removePhoto(user.id, id, photoId);
  }

  @Patch('despachos/:id')
  updateDespacho(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDespachoDto,
  ) {
    return this.service.updateDespacho(user.id, id, dto);
  }

  @Get('especialidades')
  getEspecialidades(
    @CurrentUser() user: AuthUser,
    @Query('lang', new DefaultValuePipe('es')) lang: string,
  ) {
    return this.service.getEspecialidades(user.id, lang);
  }
}
