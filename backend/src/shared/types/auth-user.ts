/** Usuario autenticado adjunto al request tras JwtAuthGuard */
export type AuthUser = {
  id: number;
  email: string;
  /** Caducidad del token (segundos epoch), para poder renovarlo sin alargar la sesión. */
  tokenExpiresAt?: number;
};
