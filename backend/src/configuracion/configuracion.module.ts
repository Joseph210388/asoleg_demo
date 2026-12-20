import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfiguracionController } from './configuracion.controller';
import { ConfiguracionRepository } from './configuracion.repository';
import { ConfiguracionService } from './configuracion.service';
import { MailTemplate } from './entities/mail-template.entity';
import { MailTemplatesService } from './mail-templates.service';
import { SystemSetting } from './entities/system-setting.entity';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([SystemSetting, MailTemplate])],
  controllers: [ConfiguracionController],
  providers: [
    ConfiguracionRepository,
    ConfiguracionService,
    MailTemplatesService,
  ],
  exports: [ConfiguracionService, MailTemplatesService],
})
export class ConfiguracionModule {}
