// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { NextFunction, Request, Response } from 'express';

/**
 * Cabeceras de seguridad para un API que solo devuelve JSON e imágenes públicas.
 * Sin dependencias nuevas: son pocas y fijas. No se pone Cross-Origin-Resource-Policy porque
 * la web (otro puerto o dominio) carga las fotos de /media/public.
 */
export function securityHeaders(options: {
  https: boolean;
}): (_req: Request, res: Response, next: NextFunction) => void {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
