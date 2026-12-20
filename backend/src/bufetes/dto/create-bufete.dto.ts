import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBufeteDto {
  @IsInt()
  @Min(1)
  organizacionId!: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  nombre!: string;

  @IsIn(['individual', 'colectivo'])
  tipo!: string;

  @IsOptional()
  @IsIn(['presencial', 'online', 'ambas'])
  modalidad?: string;
}
