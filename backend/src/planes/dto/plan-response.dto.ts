import { Plan } from '../entities/plan.entity';
import { yearlyPriceOf } from './public-plan.dto';

export class PlanResponseDto {
  id!: number;
  nombre!: string;
  precioMensual!: number;
  precioAnual!: number;
  maxAbogados!: number;
  maxSedes!: number;
  accesoLeads!: boolean;

  static fromEntity(plan: Plan): PlanResponseDto {
    const dto = new PlanResponseDto();
    dto.id = plan.id;
    dto.nombre = plan.nombre;
    dto.precioMensual = Number(plan.precioMensual);
    dto.precioAnual = yearlyPriceOf(dto.precioMensual);
    dto.maxAbogados = plan.maxAbogados;
    dto.maxSedes = plan.maxSedes;
    dto.accesoLeads = plan.accesoLeads;
    return dto;
  }
}
