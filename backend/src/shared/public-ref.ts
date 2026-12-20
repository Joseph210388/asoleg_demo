// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
export function buildPublicRef(
  name: string,
  city: string | null | undefined,
  code: string,
): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Solo manda el código: el nombre puede haber cambiado desde que se compartió el enlace. */
export function parsePublicCode(ref: string): string | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
