// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import {
  Injectable,
  Logger,
  NotImplementedException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PlanChangeService } from './plan-change.service';

/**
 * Aplica las bajas de plan y los cobros cuya fecha ha llegado, aunque el abogado no vuelva a entrar:
 * si no, sus despachos seguirían publicados sin pagar.
 */
@Injectable()
export class PlanDowngradeScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PlanDowngradeScheduler.name);
  private timer?: NodeJS.Timeout;

  constructor(private readonly planChange: PlanChangeService) {}

  onModuleInit(): void {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  onModuleDestroy(): void {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
