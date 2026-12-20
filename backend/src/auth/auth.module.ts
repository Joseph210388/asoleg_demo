import { Module } from '@nestjs/common';
import { AdminsModule } from '../admins/admins.module';
import { ClientesModule } from '../clientes/clientes.module';
import { SolicitudesProfesionalModule } from '../solicitudes-profesional/solicitudes-profesional.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    UsersModule,
    AdminsModule,
    ClientesModule,
    SolicitudesProfesionalModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
