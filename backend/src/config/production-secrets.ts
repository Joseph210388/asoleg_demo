// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
// Valores de ejemplo que han estado o están publicados en el repositorio: cualquiera los conoce

/**
 * En producción es preferible no arrancar a arrancar firmando sesiones o cifrando chats con una
 * clave adivinable. Fuera de producción no exige nada. El mensaje nunca incluye el valor.
 */
export function assertProductionSecrets(
  env: NodeJS.ProcessEnv = process.env,
): void {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
