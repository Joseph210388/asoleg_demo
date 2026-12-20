import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsInEnabledCountry } from '../../localidades/enabled-countries';
import { IsProvince, IsTown } from '../../localidades/region.validator';

/** Datos editables del abogado: su identidad (nombre, colegio, DNI) la verifica ASOLEG y no se cambia aquí. */
export class UpdateProfesionalPerfilDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsTown('province')
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsProvince()
  province?: string;
}

/** Campos del despacho que el fundador o el titular puede cambiar. El tipo y la organización no entran aquí. */
export class UpdateDespachoDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  description?: string;

  @IsOptional()
  @IsIn(['presencial', 'online', 'ambas'])
  modality?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  contactEmail?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(255)
  webUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  street?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  streetNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  floorDoor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  postalCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsTown('province')
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @IsProvince()
  province?: string;

  /** Especialidades que publica; al menos una para no desaparecer de las búsquedas. */
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ArrayUnique()
  @IsInt({ each: true })
  categoriaIds?: number[];

  /** Punto marcado en el mapa; van siempre juntas. */
  @IsOptional()
  @IsLatitude()
  @IsInEnabledCountry('longitude')
  latitude?: number;

  @IsOptional()
  @IsLongitude()
  longitude?: number;
}
