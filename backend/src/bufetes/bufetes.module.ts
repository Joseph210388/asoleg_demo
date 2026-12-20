import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsModule } from '../analytics/analytics.module';
import { Bufete } from './entities/bufete.entity';
import { BufetesController } from './bufetes.controller';
import { BufetesRepository } from './bufetes.repository';
import { BufetesService } from './bufetes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Bufete]), AnalyticsModule],
  controllers: [BufetesController],
  providers: [BufetesRepository, BufetesService],
  exports: [BufetesService, BufetesRepository],
})
export class BufetesModule {}
