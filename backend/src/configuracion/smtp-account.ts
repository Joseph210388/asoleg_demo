// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
type SmtpAccount = { host: string; user: string };

/**
 * Indica si dos configuraciones apuntan al mismo buzón. La contraseña guardada solo puede
 * reutilizarse en ese caso: con otro servidor o usuario se le estaría entregando a un tercero.
 */
export function isSameSmtpAccount(a: SmtpAccount, b: SmtpAccount): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
