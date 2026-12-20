import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class UpdateSmtpDto {
  @IsString()
  @IsNotEmpty()
  host: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  port: number;

  @IsString()
  @IsNotEmpty()
  user: string;

  /** Vacío = mantener la contraseña actual en BD. */
  @IsOptional()
  @IsString()
  pass?: string;

  @IsString()
  @IsNotEmpty()
  from: string;
}
