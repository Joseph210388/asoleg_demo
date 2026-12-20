// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { EntityManager } from 'typeorm';

/**
 * Aprobar a un abogado verifica su ficha y crea su despacho individual con sus especialidades
 * (la búsqueda filtra por las del despacho). Debe llamarse dentro de una transacción para que
 * nunca quede un abogado verificado sin despacho, ni al revés.
 */
export async function approveLawyer(
  manager: EntityManager,
  lawyerId: number,
): Promise<void> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
