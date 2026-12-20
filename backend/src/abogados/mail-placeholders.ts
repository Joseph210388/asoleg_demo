// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { MailRecipientRow } from './abogados.repository';

/**
 * Sustituye {nombre}, {plan}, {precio}, {precioNuevo}, {abogados}, {despachos}, {fotos} y {enlace} por los
 * datos de cada uno. `encode` protege el HTML de lo que escriben los usuarios, como su nombre.
 */
export function fillPlaceholders(
  text: string,
  row: MailRecipientRow,
  link: string,
  encode: (value: string) => string = (value) => value,
): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
