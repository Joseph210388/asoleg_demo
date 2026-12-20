import { Role } from '../entities/role.entity';

export class RoleResponseDto {
  id!: number;
  name!: string;

  static fromEntity(role: Role): RoleResponseDto {
    const dto = new RoleResponseDto();
    dto.id = role.id;
    dto.name = role.name;
    return dto;
  }
}
