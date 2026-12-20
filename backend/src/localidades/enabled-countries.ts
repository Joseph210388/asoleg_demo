// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.

/** Rectángulo geográfico aproximado de un país (o de una de sus zonas separadas, como Canarias). */
interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/** Por ahora solo España; se amplía poniendo, por ejemplo, ENABLED_COUNTRIES=ES,PT en el .env. */
export function getEnabledCountries(): string[] {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Un punto es válido si cae dentro de algún país habilitado. */
export function isPointInEnabledCountry(
  latitude: number,
  longitude: number,
): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Se pone en la latitud; la longitud se lee de la propiedad indicada. Vacío significa "sin dato". */
export function IsInEnabledCountry(longitudeKey: string): PropertyDecorator {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
