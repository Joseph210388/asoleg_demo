import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { Roles } from '../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import type { AuthUser } from '../shared/types/auth-user';
import {
  MEDIA_UPLOAD_CONTEXTS,
  MEDIA_UPLOAD_MAX_BYTES,
  type MediaUploadContext,
} from './media.constants';
import { MediaService, type UploadedFilePayload } from './media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MEDIA_UPLOAD_MAX_BYTES },
    }),
  )
  async upload(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: UploadedFilePayload,
    @Body('context') context: string,
  ) {
    if (!MEDIA_UPLOAD_CONTEXTS.includes(context as MediaUploadContext)) {
      throw new BadRequestException('Contexto de subida no válido');
    }
    return this.mediaService.upload(
      user.id,
      context as MediaUploadContext,
      file,
    );
  }

  /** Moderación: el admin retira fotos inadecuadas. */
  @Delete('admin/users/:userId/avatar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeUserPhoto(
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<void> {
    return this.mediaService.removeUserPhoto(userId);
  }

  @Delete('admin/firms/:firmId/logo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeFirmLogo(@Param('firmId', ParseIntPipe) firmId: number): Promise<void> {
    return this.mediaService.removeFirmLogo(firmId);
  }

  @Delete('admin/firms/:firmId/photos/:photoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeFirmPhoto(
    @Param('firmId', ParseIntPipe) firmId: number,
    @Param('photoId', ParseIntPipe) photoId: number,
  ): Promise<void> {
    return this.mediaService.removeFirmPhoto(firmId, photoId);
  }

  /** Foto de un abogado tal como se ve en la ficha pública de un despacho. */
  @Get('firms/:ref/lawyers/:lawyerId/photo')
  async getPublicLawyerPhoto(
    @Param('ref') ref: string,
    @Param('lawyerId', ParseIntPipe) lawyerId: number,
    @Res() res: Response,
  ): Promise<void> {
    await this.mediaService.streamPublicLawyerPhoto(ref, lawyerId, res);
  }

  /** Avatares de cuenta (ruta con rol): solo el propio usuario autenticado. */
  @Get('private/users/:role/:userId/avatar')
  @UseGuards(JwtAuthGuard)
  async getPrivateUserAvatarWithRole(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseIntPipe) userId: number,
    @Res() res: Response,
  ): Promise<void> {
    await this.mediaService.streamPrivateUserAvatar(user.id, userId, res);
  }

  /** Compatibilidad con rutas antiguas sin rol en la URL. */
  @Get('private/users/:userId/avatar')
  @UseGuards(JwtAuthGuard)
  async getPrivateUserAvatar(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseIntPipe) userId: number,
    @Res() res: Response,
  ): Promise<void> {
    await this.mediaService.streamPrivateUserAvatar(user.id, userId, res);
  }
}
