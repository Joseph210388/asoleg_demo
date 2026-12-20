import { IsIn, IsInt, IsPositive } from 'class-validator';

/** Planes que se pagan. Volver a Básico es una baja (CancelPlanDto); Enterprise lo registra el equipo. */
export const PAID_PLANS = ['profesional', 'premium'] as const;
export const BILLING_CYCLES = ['monthly', 'yearly'] as const;

export type BillingCycle = (typeof BILLING_CYCLES)[number];

/** Los datos de la tarjeta no viajan al servidor: el pago es simulado. */
export class ChangePlanDto {
  @IsIn(PAID_PLANS)
  plan!: (typeof PAID_PLANS)[number];

  @IsIn(BILLING_CYCLES)
  billing!: BillingCycle;
}

export class CancelPlanDto {
  /** Único despacho que seguirá activo en Básico. */
  @IsInt()
  @IsPositive()
  keepFirmId!: number;
}
