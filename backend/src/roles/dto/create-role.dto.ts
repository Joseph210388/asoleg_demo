import { Transform } from 'class-transformer';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateRoleDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  // Slug estable para código y seeds (admin, profesional, cliente)
  @Matches(/^[a-z][a-z0-9_-]*$/, {
    message:
      'El nombre debe empezar con letra y solo usar minúsculas, números, guiones',
  })
  name!: string;
}
