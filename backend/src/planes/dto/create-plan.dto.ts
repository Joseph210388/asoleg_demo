import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
  NotEquals,
} from 'class-validator';

export class CreatePlanDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  nombre!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(999999.99)
  precioMensual!: number;

  // -1 = sin límite; 0 dejaría el plan inservible
  @IsInt()
  @Min(-1)
  @NotEquals(0)
  @Max(10000)
  maxAbogados!: number;

  @IsInt()
  @Min(-1)
  @NotEquals(0)
  @Max(10000)
  maxSedes!: number;

  @IsOptional()
  @IsBoolean()
  accesoLeads?: boolean;
}
