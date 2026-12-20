import { Module } from '@nestjs/common';
import { AbogadosModule } from '../abogados/abogados.module';
import { ProfesionalModule } from '../profesional/profesional.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [AbogadosModule, ProfesionalModule],
  controllers: [BillingController],
  providers: [BillingService],
})
export class BillingModule {}
