import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleDto } from './create-role.dto';

/** Actualización parcial del rol (normalmente solo el nombre) */
export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
