import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusquedaGuardada } from './entities/busqueda-guardada.entity';
import { BusquedasGuardadasController } from './busquedas-guardadas.controller';
import { BusquedasGuardadasRepository } from './busquedas-guardadas.repository';
import { BusquedasGuardadasService } from './busquedas-guardadas.service';

@Module({
  imports: [TypeOrmModule.forFeature([BusquedaGuardada])],
  controllers: [BusquedasGuardadasController],
  providers: [BusquedasGuardadasRepository, BusquedasGuardadasService],
})
export class BusquedasGuardadasModule {}
