// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { EntityManager } from 'typeorm';

/**
 * Número de colegiado tal como se publica. Se censura en el servidor para que el completo nunca
 * llegue al navegador, y con un prefijo fijo para no delatar cuántas cifras tiene.
 */
export function maskBarNumber(barNumber: string | null): string | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Dos cuentas con el mismo colegio y número significan que una se hace pasar por otra. */
export async function assertBarNumberFree(
  manager: EntityManager,
  barAssociation: string,
  barNumber: string,
  exceptLawyerId = 0,
): Promise<void> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
