/** Ruta pública de la ficha de un despacho: «ref» es «nombre-ciudad-código» y la da la API. */
export function getBufeteDetailPath(ref: string): string {
  return `/despacho/${ref}`;
}
