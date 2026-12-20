// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.

export type JwtAccessPayload = {
  sub: string;
  email: string;
};

/**
 * Firma JWT HS256 sin dependencias externas (payload mínimo para sesión admin).
 */
export function signAccessToken(
  payload: JwtAccessPayload,
  secret: string,
  expiresInSeconds: number,
  issuedAtMs = Date.now(),
): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export type VerifiedAccessPayload = JwtAccessPayload & {
  iat: number;
  iat_ms?: number;
  exp: number;
};

/** Momento de emisión; los tokens anteriores a `iat_ms` solo traen segundos (se toma su inicio). */
export function issuedAtMs(payload: VerifiedAccessPayload): number {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/**
 * Verifica firma y expiración; lanza si el token es inválido o caducó.
 */
export function verifyAccessToken(
  token: string,
  secret: string,
): VerifiedAccessPayload {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
