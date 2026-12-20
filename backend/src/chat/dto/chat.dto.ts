import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export const MESSAGE_MAX = 1000;

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ChatMessageDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(MESSAGE_MAX)
  texto!: string;
}

export class StartChatDto extends ChatMessageDto {
  @IsString()
  @MaxLength(200)
  despacho!: string;

  @IsInt()
  @Min(1)
  categoriaId!: number;
}

export class TransferChatDto {
  @IsInt()
  @Min(1)
  lawyerId!: number;
}
