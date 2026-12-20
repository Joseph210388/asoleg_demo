import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class MailTemplateDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name: string;

  // Sin saltos de línea: el asunto viaja en una cabecera del correo
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  @Matches(/^[^\r\n]+$/)
  subject: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50000)
  html: string;
}
