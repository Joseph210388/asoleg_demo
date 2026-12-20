import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Plan } from './entities/plan.entity';
import { PlanesPublicosController } from './planes-publicos.controller';
import { PlanesController } from './planes.controller';
import { PlanesRepository } from './planes.repository';
import { PlanesService } from './planes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Plan])],
  controllers: [PlanesController, PlanesPublicosController],
  providers: [PlanesRepository, PlanesService],
  exports: [PlanesService, PlanesRepository],
})
export class PlanesModule {}
