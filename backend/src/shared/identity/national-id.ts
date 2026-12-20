// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { ConfigService } from '@nestjs/config';

/** DNI (8 cifras y letra) o NIE (X, Y o Z, 7 cifras y letra) con la letra de control correcta. */
export function isValidNationalId(value: string): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Admite espacios, puntos o guiones al escribirlo y exige un DNI o NIE real. */
export function IsNationalId(): PropertyDecorator {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Es un dato sensible: en la base de datos solo se guarda cifrado. */
export function sealNationalId(value: string, config: ConfigService): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function openNationalId(
  stored: string | null,
  config: ConfigService,
): string | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Lo que ve el propio abogado: basta para reconocerlo sin enseñarlo entero. */
export function maskNationalId(value: string | null): string | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
