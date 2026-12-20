import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class CreateVerificacionDto {
  @IsIn(['abogado', 'bufete'])
  tipoEntidad!: 'abogado' | 'bufete';

  @ValidateIf((o: CreateVerificacionDto) => o.tipoEntidad === 'abogado')
  @IsInt()
  abogadoId?: number;

  @ValidateIf((o: CreateVerificacionDto) => o.tipoEntidad === 'bufete')
  @IsInt()
  bufeteId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  numColegiado?: string;

  @IsIn(['ok', 'error', 'pendiente'])
  resultado!: 'ok' | 'error' | 'pendiente';

  @IsOptional()
  @IsString()
  @MaxLength(50)
  fuente?: string;

  /** Obligatorio para verificar a un abogado; para despachos y para otros resultados no se mira. */
  @IsOptional()
  @IsBoolean()
  identidadConfirmada?: boolean;
}
