// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { type MediaMime } from './media.constants';

// El tipo lo declara el navegador: estos primeros bytes dicen lo que el archivo es de verdad

/**
 * Reduce una imagen subida y la devuelve en WebP. No conserva los metadatos (entre ellos la
 * ubicación GPS de la foto) y nunca amplía una imagen pequeña.
 */
export async function optimizeImage(
  buffer: Buffer,
  mime: MediaMime,
  maxSide: number,
): Promise<Buffer> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
