import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rango } from './entities/rango.entity';
import { RangosController } from './rangos.controller';
import { RangosRepository } from './rangos.repository';
import { RangosService } from './rangos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Rango])],
  controllers: [RangosController],
  providers: [RangosRepository, RangosService],
  exports: [RangosService],
})
export class RangosModule {}
