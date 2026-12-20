// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { Injectable, NotImplementedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import type { BillingCycle } from './dto/change-plan.dto';
import type { PlanTerms } from './plan-terms';
export type OwnOrganizationRow = {
  organizationId: number;
  planName: string;
  verified: boolean;
};

export type OwnTerms = {
  subscriptionId: number;
  organizationId: number;
  lawyerId: number;
  nombre: string;
  plan: string;
  /** Lo que la cuenta contrató */
  own: PlanTerms;
  /** Lo que se contrata hoy, con el ciclo de esta cuenta */
  current: PlanTerms;
  /** Falso si ya paga y tiene exactamente lo de hoy */
  differs: boolean;
  /** Aceptadas y pendientes de la próxima renovación */
  pending: PlanTerms | null;
  appliesAt: Date | null;
  downgradeAt: Date | null;
};

export type TargetPlanRow = {
  id: number;
  maxLawyers: number;
  maxOffices: number;
};

/**
 * Hasta cuándo está pagado el plan (alias s = suscripción). Como el pago es simulado no hay
 * renovaciones: si la fecha ya pasó, se avanza de mes en mes hasta la siguiente.
 */
export const PERIOD_END_SQL = `CASE WHEN s.expires_at > NOW() THEN s.expires_at
  ELSE COALESCE(s.expires_at, s.started_at, NOW()) + make_interval(months => 1 + (
    EXTRACT(YEAR FROM age(NOW(), COALESCE(s.expires_at, s.started_at, NOW()))) * 12
    + EXTRACT(MONTH FROM age(NOW(), COALESCE(s.expires_at, s.started_at, NOW()))))::int)
  END`;

export type DueDowngradeRow = {
  organizationId: number;
  keepFirmId: number | null;
};

/** Acceso a datos del cambio de plan. Todo corre dentro de la transacción que recibe. */
@Injectable()
export class PlanChangeRepository {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  transaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Bloquea la organización para que dos pagos a la vez no dejen dos suscripciones activas. */
  async findOwnOrganization(
    manager: EntityManager,
    userId: number,
  ): Promise<OwnOrganizationRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async findPlan(
    manager: EntityManager,
    name: string,
  ): Promise<TargetPlanRow | null> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Despachos activos que la organización tiene hoy. */
  async countOffices(
    manager: EntityManager,
    organizationId: number,
  ): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Devuelve false si el despacho no es de la organización o ya está bloqueado. */
  async isUsableFirm(
    manager: EntityManager,
    organizationId: number,
    firmId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async hasActiveSubscription(
    manager: EntityManager,
    organizationId: number,
  ): Promise<boolean> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async setDowngrade(
    manager: EntityManager,
    organizationId: number,
    keepFirmId: number,
  ): Promise<Date> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async clearDowngrade(
    manager: EntityManager,
    organizationId: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Bajas cuya fecha ya llegó; se bloquean las filas para no aplicarlas dos veces. */
  async findDueDowngrades(manager: EntityManager): Promise<DueDowngradeRow[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Deja activo solo el elegido; si ya no existe, el más antiguo. */
  async lockFirmsExcept(
    manager: EntityManager,
    organizationId: number,
    keepFirmId: number | null,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Al subir de plan vuelven los bloqueados, hasta donde dé el nuevo límite (-1 = todos). */
  async unlockFirms(
    manager: EntityManager,
    organizationId: number,
    maxOffices: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Cambia el plan y deja una sola suscripción activa; las anteriores quedan como historial.
   * El precio y los cupos se copian aquí del plan y ya no se mueven aunque el admin lo edite.
   * El plan gratuito no fija cupos: sigue los de la tarifa.
   */
  async replaceSubscription(
    manager: EntityManager,
    organizationId: number,
    planId: number,
    billing: BillingCycle | null,
  ): Promise<number> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Anota el primer cobro de una suscripción de pago; el plan gratuito no genera ninguno. */
  async recordCharge(
    manager: EntityManager,
    subscriptionId: number,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Condiciones contratadas frente a las de hoy de las cuentas que pagan: una organización o todas. */
  async findPaidTerms(
    manager: EntityManager,
    organizationId: number | null,
  ): Promise<OwnTerms[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /** Cambia las condiciones del periodo en curso sin cobrar nada. */
  async setTerms(
    manager: EntityManager,
    subscriptionId: number,
    terms: PlanTerms,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  async setPendingTerms(
    manager: EntityManager,
    subscriptionId: number,
    terms: PlanTerms | null,
  ): Promise<void> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }

  /**
   * Cobra el periodo siguiente a las suscripciones vencidas y sin baja programada; las cuentas borradas
   * y las de un titular sin verificar no se cobran. Si aceptaron condiciones nuevas entran ahora, salvo que ya no quepan sus despachos.
   * Devuelve las organizaciones cuyas condiciones han cambiado.
   */
  async renewDueSubscriptions(
    manager: EntityManager,
  ): Promise<{ organizationId: number; maxOffices: number }[]> {
    throw new NotImplementedException(
      'Lógica privada: disponible solo en la versión completa',
    );
  }
}
