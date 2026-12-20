import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class BufeteMapQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  provincia?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  ciudad?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  q?: string;

  /** Ciudad o provincia (un solo campo en el buscador de la landing). */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  ubicacion?: string;

  /** Especialidad judicial (categorias.id); filtra por bufete_categorias. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoriaId?: number;

  /** relevance = verificados primero; recent = verificado_at más reciente primero */
  @IsOptional()
  @IsIn(['relevance', 'recent'])
  sort?: 'relevance' | 'recent';

  /** Búsqueda por proximidad (p. ej. ubicación actual del usuario). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(200)
  radiusKm?: number;

  /** Bounding box del viewport del mapa (navegación libre). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  minLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  maxLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  minLng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  maxLng?: number;

  @IsOptional()
  @IsString()
  @MaxLength(5)
  lang?: string;

  /** «true» cuando es una búsqueda nueva del visitante, para las estadísticas. */
  @IsOptional()
  @IsIn(['true'])
  registrar?: 'true';

  /** IDs de bufetes separados por coma (p. ej. favoritos del cliente). */
  @IsOptional()
  @IsString()
  @MaxLength(500)
  ids?: string;
}
