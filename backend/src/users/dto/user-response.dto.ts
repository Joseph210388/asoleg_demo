import { User } from '../entities/user.entity';

/** Respuesta HTTP sin datos sensibles */
export class UserResponseDto {
  id: number;
  email: string;
  languageId: number | null;
  primerLogin: boolean;
  createdAt: Date;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.email = user.email;
    dto.languageId = user.languageId;
    dto.primerLogin = user.primerLogin;
    dto.createdAt = user.createdAt;
    return dto;
  }
}
