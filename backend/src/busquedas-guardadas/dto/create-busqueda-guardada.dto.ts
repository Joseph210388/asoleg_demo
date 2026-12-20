import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBusquedaGuardadaDto {
  // Se recorta el espacio para que "  Valencia " y "Valencia" cuenten como la misma búsqueda
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  ubicacion!: string;

  // Null = "todas las especialidades"
  @IsOptional()
  @IsInt()
  @Min(1)
  categoriaId?: number | null;
}
