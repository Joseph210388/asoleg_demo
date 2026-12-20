import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class LocalidadQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number = 14;

  @IsOptional()
  @IsString()
  lang?: string = 'es';

  /**
   * `provincia` → solo provincias.
   * `municipio` → municipios (opcionalmente filtrados por `provincia`).
   */
  @IsOptional()
  @IsString()
  scope?: string;

  /** Filtra municipios por nombre de provincia (con scope=municipio). */
  @IsOptional()
  @IsString()
  provincia?: string;
}

/** Página de nombres de municipio para listas con scroll (filtros de tabla). */
export class MunicipalityPageQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000)
  offset: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 15;

  /**
   * Parámetro repetido (`?provincia=A&provincia=B`), no separado por comas: hay nombres con coma.
   * Con un solo valor el parser entrega un string, de ahí la conversión a lista.
   */
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? [value] : value,
  )
  @IsArray()
  @ArrayMaxSize(60)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  provincia?: string[];
}

export class LocalidadResolveQueryDto {
  @IsString()
  q!: string;

  @IsOptional()
  @IsString()
  lang?: string = 'es';
}

export class LocalidadByValueQueryDto {
  @IsString()
  value!: string;

  @IsOptional()
  @IsString()
  lang?: string = 'es';
}

export class LocalidadCoordsQueryDto {
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng!: number;

  @IsOptional()
  @IsString()
  lang?: string = 'es';
}
