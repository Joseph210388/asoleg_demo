import { Plan } from '../entities/plan.entity';

/** Meses que se cobran en el pago anual: los dos restantes son de regalo. */
export const YEARLY_BILLED_MONTHS = 10;

export function yearlyPriceOf(monthlyPrice: number): number {
  return Math.round(monthlyPrice * YEARLY_BILLED_MONTHS * 100) / 100;
}

/** Datos de un plan que puede ver cualquiera: sin condiciones internas. */
export class PublicPlanDto {
  name!: string;
  monthlyPrice!: number;
  yearlyPrice!: number;
  maxLawyers!: number;
  maxOffices!: number;
  onlineChat!: boolean;

  static fromEntity(plan: Plan): PublicPlanDto {
    const monthlyPrice = Number(plan.precioMensual);
    return {
      name: plan.nombre,
      monthlyPrice,
      yearlyPrice: yearlyPriceOf(monthlyPrice),
      maxLawyers: plan.maxAbogados,
      maxOffices: plan.maxSedes,
      onlineChat: plan.chatOnline,
    };
  }
}
