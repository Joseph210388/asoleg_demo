import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { IsProvince, IsTown } from '../../localidades/region.validator';

export class CreateAbogadoDto {
  @IsInt()
  @Min(1)
  userId!: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  nombreCompleto!: string;

  @IsOptional()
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
}
