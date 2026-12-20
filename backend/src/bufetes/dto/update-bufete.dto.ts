import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { CreateBufeteDto } from './create-bufete.dto';
import { IsProvince, IsTown } from '../../localidades/region.validator';

/** Un campo vaciado en la ficha se guarda como "sin dato". */
const emptyToNull = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || null : value,
  );

/** Además de lo que se pide al crear, el admin puede corregir los datos públicos del despacho. */
export class UpdateBufeteDto extends PartialType(CreateBufeteDto) {
  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  emailContacto?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(255)
  webUrl?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string | null;

  // Las partes de la dirección, con los mismos límites que en el portal del abogado
  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(150)
  street?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  streetNumber?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  floorDoor?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(10)
  postalCode?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsTown('provincia')
  ciudad?: string | null;

  @emptyToNull()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsProvince()
  provincia?: string | null;
}
