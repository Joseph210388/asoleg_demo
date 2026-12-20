import { IsBoolean } from 'class-validator';

export class ApplyImprovementsDto {
  /** Enviar a cada cuenta mejorada el correo de la plantilla «mejora» */
  @IsBoolean()
  notify: boolean;
}
