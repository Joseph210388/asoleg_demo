// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { DataSource, EntityManager } from 'typeorm';

export const UNVERIFIED_LAWYER_MESSAGE =
  'Tu cuenta de abogado todavía no está verificada. Podrás crear un despacho, unirte a uno o contratar un plan cuando el equipo de ASOLEG compruebe tu colegiación.';

/** Única regla de «abogado operativo»: todo lo que solo puede hacer un abogado verificado pasa por aquí. */
export function assertLawyerVerified(verified: boolean): void {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Para los servicios que solo necesitan el id del abogado de la sesión. */
export async function requireVerifiedLawyerId(
  db: DataSource | EntityManager,
  userId: number,
): Promise<number> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/**
 * Verificar a mano exige que el admin declare que lo ha comprobado. Se valida en el servidor
 * porque la casilla del panel se puede saltar llamando a la API.
 */
export function assertIdentityConfirmed(confirmed: unknown): void {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
