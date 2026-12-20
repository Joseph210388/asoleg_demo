// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/** `free`: nadie la lleva; `mine`: la llevo yo; `taken`: la lleva un compañero. */
export type ChatState = 'free' | 'mine' | 'taken';

/**
 * Qué conversaciones existen para un abogado. El administrador del despacho las ve todas;
 * el resto, solo la que lleva y las libres de su especialidad, para no exponer al cliente
 * ante quien no puede atenderle.
 */
export function canSeeChat(
  state: ChatState,
  access: { isAdmin: boolean; hasSpecialty: boolean },
): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
