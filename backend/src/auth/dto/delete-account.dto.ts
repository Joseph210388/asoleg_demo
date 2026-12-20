import { IsString, MaxLength, MinLength } from 'class-validator';

/** La contraseña actual confirma que la eliminación la pide el propio titular de la cuenta. */
export class DeleteAccountDto {
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password!: string;
}
