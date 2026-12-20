import { Rango } from '../entities/rango.entity';

export class RangoResponseDto {
  id!: number;
  nombre!: string;
  nivelAutoridad!: number;

  static fromEntity(r: Rango): RangoResponseDto {
    const dto = new RangoResponseDto();
    dto.id = r.id;
    dto.nombre = r.nombre;
    dto.nivelAutoridad = r.nivelAutoridad;
    return dto;
  }
}
