import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { RateLimitGuard, rateLimitOptions } from './shared/rate-limit';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import databaseConfig from './config/database.config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { PlanesModule } from './planes/planes.module';
import { AdminsModule } from './admins/admins.module';
import { AbogadosModule } from './abogados/abogados.module';
import { ClientesModule } from './clientes/clientes.module';
import { BufetesModule } from './bufetes/bufetes.module';
import { SharedModule } from './shared/shared.module';
import { RangosModule } from './rangos/rangos.module';
import { CategoriasModule } from './categorias/categorias.module';
import { ReviewsModule } from './reviews/reviews.module';
import { VerificacionesModule } from './verificaciones/verificaciones.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { LocalidadesModule } from './localidades/localidades.module';
import { MediaModule } from './media/media.module';
import { MailModule } from './mail/mail.module';
import { SolicitudesProfesionalModule } from './solicitudes-profesional/solicitudes-profesional.module';
import { NotificacionesModule } from './notificaciones/notificaciones.module';
import { ConfiguracionModule } from './configuracion/configuracion.module';
import { BusquedasGuardadasModule } from './busquedas-guardadas/busquedas-guardadas.module';
import { FavoritosModule } from './favoritos/favoritos.module';
import { ChatModule } from './chat/chat.module';
import { ProfesionalModule } from './profesional/profesional.module';
import { BillingModule } from './suscripciones/billing.module';

@Module({
  imports: [
    ThrottlerModule.forRoot(rateLimitOptions),
    SharedModule,
    ConfiguracionModule,
    MailModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const options = config.get<TypeOrmModuleOptions>('database');
        if (!options) {
          throw new Error('Configuración de base de datos no encontrada');
        }
        return options;
      },
    }),
    DatabaseModule,
    HealthModule,
    UsersModule,
    RolesModule,
    PlanesModule,
    AbogadosModule,
    AdminsModule,
    ClientesModule,
    BusquedasGuardadasModule,
    FavoritosModule,
    ChatModule,
    ProfesionalModule,
    BufetesModule,
    RangosModule,
    CategoriasModule,
    LocalidadesModule,
    ReviewsModule,
    VerificacionesModule,
    SolicitudesProfesionalModule,
    NotificacionesModule,
    AnalyticsModule,
    BillingModule,
    AuthModule,
    MediaModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: RateLimitGuard }],
})
export class AppModule {}
