import { OmitType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsString, MaxLength, MinLength } from 'class-validator';
import { IsProvince, IsTown } from '../../localidades/region.validator';
import { UpdateDespachoDto } from './profesional.dto';

/**
 * Alta: nombre y dirección son obligatorios; el resto, opcional y con las mismas reglas que al editar.
 * El punto del mapa no se exige aquí: sin permiso de cookies el mapa no se puede usar.
 */
export class CreateDespachoDto extends OmitType(UpdateDespachoDto, [
  'name',
  'street',
  'province',
  'city',
] as const) {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  street: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  @IsProvince()
  province: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  @IsTown('province')
  city: string;
}

export class SetDespachoStateDto {
  @IsBoolean()
  active: boolean;
}
