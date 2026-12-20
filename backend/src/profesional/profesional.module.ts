import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { FirmImagesService } from './firm-images.service';
import { FirmLifecycleService } from './firm-lifecycle.service';
import { FirmStatsService } from './firm-stats.service';
import { PlanChangeRepository } from './plan-change.repository';
import { PlanChangeService } from './plan-change.service';
import { PlanDowngradeScheduler } from './plan-downgrade.scheduler';
import { ProfesionalController } from './profesional.controller';
import { ProfesionalRepository } from './profesional.repository';
import { ProfesionalService } from './profesional.service';
import { TeamRepository } from './team.repository';
import { TeamService } from './team.service';

@Module({
  imports: [MediaModule],
  controllers: [ProfesionalController],
  exports: [PlanChangeService],
  providers: [
    ProfesionalRepository,
    ProfesionalService,
    PlanChangeRepository,
    PlanChangeService,
    PlanDowngradeScheduler,
    FirmImagesService,
    TeamRepository,
    TeamService,
    FirmLifecycleService,
    FirmStatsService,
  ],
})
export class ProfesionalModule {}
