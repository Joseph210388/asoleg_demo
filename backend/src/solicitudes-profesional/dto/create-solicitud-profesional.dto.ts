import { Transform, Type } from 'class-transformer';
import {
  IsEmail,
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

export class CreateSolicitudProfesionalDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  apellidos!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  numColegiado!: string;

  @IsIn(BAR_ASSOCIATIONS, {
    message: 'Elige tu Colegio de Abogados de la lista',
  })
  colegio!: string;

  @IsNationalId()
  dni!: string;

  @Type(() => Number)
  @IsInt()
  categoriaId!: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(5000)
  practica?: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @IsProvince()
  provincia!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @IsTown('provincia')
  ciudad!: string;
}
