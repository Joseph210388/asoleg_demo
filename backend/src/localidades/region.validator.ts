// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { buildIneCatalogRows } from './ine-data';

/** Municipios de cada provincia según el INE: es la misma lista que ofrecen los desplegables. */
const TOWNS_BY_PROVINCE = new Map<string, Set<string>>();
for (const row of buildIneCatalogRows()) {
  if (row.type === 'provincia')
    TOWNS_BY_PROVINCE.set(
      row.name,
      TOWNS_BY_PROVINCE.get(row.name) ?? new Set(),
    );
  if (row.type === 'municipio' && row.provincia) {
    TOWNS_BY_PROVINCE.set(
      row.provincia,
      (TOWNS_BY_PROVINCE.get(row.provincia) ?? new Set()).add(row.name),
    );
  }
}

/** Provincia (y población) oficial de lo que se ha buscado; null si no es ninguna de las dos. */
export function findRegion(
  place: string,
): { province: string; city: string | null } | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export const IsProvince = (): PropertyDecorator => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};

/** La población debe ser de la provincia que llega en `provinceKey`; si no llega, basta con que exista. */
export const IsTown = (provinceKey: string): PropertyDecorator => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};
