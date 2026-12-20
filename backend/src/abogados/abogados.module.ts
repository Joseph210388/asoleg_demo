import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Abogado } from './entities/abogado.entity';
import { AbogadosController } from './abogados.controller';
import { AbogadosRepository } from './abogados.repository';
import { AbogadosService } from './abogados.service';

@Module({
  imports: [TypeOrmModule.forFeature([Abogado])],
  controllers: [AbogadosController],
  providers: [AbogadosRepository, AbogadosService],
  exports: [AbogadosService, AbogadosRepository],
})
export class AbogadosModule {}
