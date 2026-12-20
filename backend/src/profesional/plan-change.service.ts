// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ChangePlanDto } from './dto/change-plan.dto';
import { PlanChangeRepository, type OwnTerms } from './plan-change.repository';

/**
 * El pago es de mentira, así que solo se permite si se activa a propósito: encendido en una
 * web pública, cualquiera tendría un plan de pago gratis.
 */
export function isPaymentSimulationEnabled(): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

@Injectable()
export class PlanChangeService {
  constructor(private readonly repository: PlanChangeRepository) {}

  async changePlan(
    userId: number,
    dto: ChangePlanDto,
  ): Promise<{ plan: 'profesional' | 'premium' }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Dejar de pagar: el plan sigue hasta el fin del periodo y entonces pasa a Básico. */
  async scheduleDowngrade(
    userId: number,
    keepFirmId: number,
  ): Promise<{ downgradeAt: Date }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** El abogado se arrepiente antes de la fecha. */
  async cancelDowngrade(userId: number): Promise<{ downgradeAt: null }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async applyDueDowngrades(): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Pasar a las condiciones de hoy. Si no cuesta más ni quita nada entra al momento; si no, entra con
   * su precio en la próxima renovación, para no cobrar dos veces el periodo ya pagado.
   */
  async acceptNewTerms(userId: number): Promise<{ appliesAt: Date | null }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async cancelNewTerms(userId: number): Promise<{ appliesAt: null }> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Lo que el abogado puede aceptar o ya aceptó; null si no hay nada que ofrecerle. */
  async findNewTerms(
    userId: number,
  ): Promise<{
    appliesAt: Date | null;
    accepted: boolean;
    free: boolean;
    price: number;
    maxLawyers: number;
    maxOffices: number;
    maxPhotos: number;
    onlineChat: boolean;
  } | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Cuentas a las que se puede regalar la mejora de su plan. */
  async findFreeImprovements(): Promise<OwnTerms[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** La aplica el admin a todas de una vez; devuelve a quién, para avisarles. */
  async applyFreeImprovements(): Promise<OwnTerms[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async freeImprovements(manager: EntityManager): Promise<OwnTerms[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async improve(
    manager: EntityManager,
    terms: OwnTerms,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Cobro periódico simulado: sin la simulación activada no se anota nada. */
  async renewSubscriptions(): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Comprobaciones comunes a cualquier cambio que el abogado haga sobre su propio plan. */
  private async requireChangeableOrganization(
    manager: EntityManager,
    userId: number,
  ) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  private async requirePlan(manager: EntityManager, name: string) {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
