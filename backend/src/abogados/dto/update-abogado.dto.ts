import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { BAR_ASSOCIATIONS } from '../../shared/identity/bar-associations';
import { IsNationalId } from '../../shared/identity/national-id';
import { IsProvince, IsTown } from '../../localidades/region.validator';

export class UpdateAbogadoDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  nombreCompleto?: string;

  /** Nombre y apellidos van juntos: de ellos sale el nombre completo. */
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  apellidos?: string;

  @IsOptional()
  @IsIn(BAR_ASSOCIATIONS, {
    message: 'Elige un Colegio de Abogados de la lista',
  })
  colegio?: string;

  @IsOptional()
  @IsNationalId()
  dni?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(50)
  numColegiado?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsTown('provincia')
  ciudad?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsProvince()
  provincia?: string;

  @IsOptional()
  @IsBoolean()
  verificado?: boolean;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  categoriaIds?: number[];
}
