import {
  IsISO8601,
  IsOptional,
  IsString,
  Matches,
  ValidateBy,
} from 'class-validator';

// Acota el año: la serie diaria genera una fila por día y un "0001" produciría millones
const DAY_PATTERN = /^20\d{2}-\d{2}-\d{2}$/;

/** `desde` no puede ser posterior a `hasta`; en formato YYYY-MM-DD comparar texto es comparar fechas. */
function IsNotAfter(endProperty: string): PropertyDecorator {
  return ValidateBy({
    name: 'isNotAfter',
    validator: {
      validate: (value: unknown, args) => {
        const end = (args?.object as Record<string, unknown>)[endProperty];
        return (
          typeof value !== 'string' || typeof end !== 'string' || value <= end
        );
      },
      defaultMessage: () =>
        `La fecha inicial no puede ser posterior a ${endProperty}`,
    },
  });
}

/** Periodo opcional del dashboard, con ambos extremos incluidos. */
export class DateRangeQueryDto {
  @IsOptional()
  @Matches(DAY_PATTERN)
  // strict rechaza días que no existen, como el 30 de febrero
  @IsISO8601({ strict: true })
  @IsNotAfter('hasta')
  desde?: string;

  @IsOptional()
  @Matches(DAY_PATTERN)
  @IsISO8601({ strict: true })
  hasta?: string;
}

export class ProfilesQueryDto extends DateRangeQueryDto {
  @IsOptional()
  @IsString()
  type?: string;
}
