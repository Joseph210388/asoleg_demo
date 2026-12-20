import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail()
  @MaxLength(255)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email!: string;

  @IsString()
  // Mínimo 6 para permitir contraseñas cortas en dev; en producción endurecer política
  @MinLength(6)
  @MaxLength(128)
  password!: string;

  /** Sesión prolongada (p. ej. 30 días) cuando el portal lo solicita */
  @IsOptional()
  @IsBoolean()
  remember?: boolean;
}
