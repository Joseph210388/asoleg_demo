import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificacionesModule } from '../notificaciones/notificaciones.module';
import { UsersModule } from '../users/users.module';
import { SolicitudProfesional } from './entities/solicitud-profesional.entity';
import {
  ColegiosAbogadosController,
  SolicitudesProfesionalController,
} from './solicitudes-profesional.controller';
import { SolicitudesProfesionalRepository } from './solicitudes-profesional.repository';
import { SolicitudesProfesionalService } from './solicitudes-profesional.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SolicitudProfesional]),
    UsersModule,
    NotificacionesModule,
  ],
  controllers: [SolicitudesProfesionalController, ColegiosAbogadosController],
  providers: [SolicitudesProfesionalRepository, SolicitudesProfesionalService],
  exports: [SolicitudesProfesionalRepository],
})
export class SolicitudesProfesionalModule {}
