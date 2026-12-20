// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/** Lo que se busca en el censo para verificar a un abogado. */
export type CheckedIdentity = {
  fullName: string | null;
  barNumber: string | null;
  barAssociation: string | null;
};

// Mayúsculas, tildes y espacios de más son correcciones de escritura, no otra persona

/**
 * Cierto si algún dato que ya constaba pasa a ser otro (o se borra). Rellenar uno que estaba
 * vacío no cuenta. El nombre se compara entero: así separar en nombre y apellidos una ficha
 * antigua, que solo tenía el nombre completo, no le quita la verificación.
 */
export function replacesCheckedIdentity(
  before: CheckedIdentity,
  after: CheckedIdentity,
): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
