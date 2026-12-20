// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.

/** Raíz de almacenamiento local (fuera de git). */
export function getUploadsRoot(): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function getPublicUploadsRoot(): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function getPrivateUploadsRoot(): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Convierte la URL pública de la API a ruta en disco. */
export function mediaUrlToDiskPath(mediaUrl: string): string | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** true si la URL de media apunta a un archivo que existe en disco. */
export function mediaFileExists(mediaUrl: string | null | undefined): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function buildPrivateUserAvatarUrl(
  role: string,
  userId: number,
  extension: string,
): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Solo letras, números y guiones para segmentos de ruta. */
export function sanitizeMediaRole(role: string): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function buildPublicMediaUrl(
  segment: 'abogados' | 'bufetes',
  ownerId: number,
  fileName: string,
): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
