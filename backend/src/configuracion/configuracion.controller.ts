import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { Roles } from '../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../shared/guards/roles.guard';
import type { AuthUser } from '../shared/types/auth-user';
import { MailService } from '../mail/mail.service';
import { TestSmtpDto } from './dto/test-smtp.dto';
import { MailTemplateDto } from './dto/mail-template.dto';
import { MailTemplatesService } from './mail-templates.service';
import { UpdateSmtpDto } from './dto/update-smtp.dto';
import {
  ConfiguracionService,
  type SmtpPublicConfig,
} from './configuracion.service';

@Controller('configuracion')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class ConfiguracionController {
  constructor(
    private readonly service: ConfiguracionService,
    private readonly mail: MailService,
    private readonly templates: MailTemplatesService,
  ) {}

  @Get('plantillas')
  findTemplates() {
    return this.templates.findAll();
  }

  @Post('plantillas')
  createTemplate(@Body() dto: MailTemplateDto) {
    return this.templates.create(dto);
  }

  @Put('plantillas/:id')
  updateTemplate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: MailTemplateDto,
  ) {
    return this.templates.update(id, dto);
  }

  @Delete('plantillas/:id')
  removeTemplate(@Param('id', ParseIntPipe) id: number) {
    return this.templates.remove(id);
  }

  @Get('smtp')
  getSmtp(@CurrentUser() _user: AuthUser): Promise<SmtpPublicConfig> {
    return this.service.getSmtpPublic();
  }

  @Put('smtp')
  updateSmtp(
    @CurrentUser() _user: AuthUser,
    @Body() dto: UpdateSmtpDto,
  ): Promise<SmtpPublicConfig> {
    return this.service.updateSmtp(dto);
  }

  @Post('smtp/test')
  async testSmtp(
    @CurrentUser() _user: AuthUser,
    @Body() dto: TestSmtpDto,
  ): Promise<{ ok: true }> {
    try {
      await this.mail.sendTestEmail(dto.to, {
        host: dto.host,
        port: dto.port,
        user: dto.user,
        pass: dto.pass,
        from: dto.from,
      });
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof Error && error.message === 'SMTP_INCOMPLETE'
          ? 'Configura host, usuario y contraseña antes de enviar la prueba. Si has cambiado el servidor o el usuario, escribe de nuevo la contraseña.'
          : 'No se pudo enviar el correo de prueba. Revisa host, puerto y credenciales.';
      throw new BadRequestException(message);
    }
  }
}
