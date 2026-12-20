import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

/** Datos opcionales del formulario para probar SMTP antes de guardar. */
export class TestSmtpDto {
  @IsEmail()
  to: string;

  @IsOptional()
  @IsString()
  host?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  port?: number;

  @IsOptional()
  @IsString()
  user?: string;

  /** Vacío = usar la contraseña ya guardada (BD / env). */
  @IsOptional()
  @IsString()
  pass?: string;

  @IsOptional()
  @IsString()
  from?: string;
}
