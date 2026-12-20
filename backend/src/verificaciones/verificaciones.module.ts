import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Verificacion } from './entities/verificacion.entity';
import { VerificacionesController } from './verificaciones.controller';
import { VerificacionesRepository } from './verificaciones.repository';
import { VerificacionesService } from './verificaciones.service';

@Module({
  imports: [TypeOrmModule.forFeature([Verificacion])],
  controllers: [VerificacionesController],
  providers: [VerificacionesRepository, VerificacionesService],
})
export class VerificacionesModule {}
