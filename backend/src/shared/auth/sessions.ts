// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.

/** Sirve tanto el DataSource como el manager de una transacción. */
type Queryable = {
  query(sql: string, parameters?: unknown[]): Promise<unknown>;
};

/** Código estable: la web lo usa para volver al login sin confundirlo con otros 401. */
export const SESSION_REVOKED_CODE = 'SESSION_REVOKED';

/**
 * Invalida todos los tokens emitidos hasta ahora para la cuenta y devuelve el primer instante
 * válido, con el que se puede firmar el token de quien sigue dentro.
 * El milisegundo de más cubre a los tokens firmados en este mismo instante, y se usa el reloj de
 * la app (no el de Postgres) porque es el mismo que sella los tokens.
 */
export async function revokeSessions(
  db: Queryable,
  userId: number,
): Promise<Date> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Lanza 401 si la cuenta ya no existe o el token es anterior a su última revocación. */
export async function assertSessionActive(
  db: Queryable,
  userId: number,
  issuedAtMs: number,
): Promise<void> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
