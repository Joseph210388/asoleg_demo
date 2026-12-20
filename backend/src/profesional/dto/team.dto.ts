import { Transform } from 'class-transformer';
import { IsEmail, MaxLength } from 'class-validator';

export class InviteLawyerDto {
  // Se normaliza para que mayúsculas o espacios no creen dos invitaciones a la misma persona
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(255)
  email!: string;
}
