import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/** Roles permitidos en el endpoint (deben coincidir con roles.name en BD) */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
