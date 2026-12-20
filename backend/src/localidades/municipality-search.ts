// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import type { LocationCatalogRow } from './location-catalog';

/** Un nombre de municipio con todas las provincias en las que existe. */
export type MunicipalityName = { name: string; provinces: string[] };

export type MunicipalityPage = { items: MunicipalityName[]; hasMore: boolean };

export type MunicipalityPageQuery = {
  q?: string;
  provinces?: readonly string[];
  offset: number;
  limit: number;
};

type IndexedName = MunicipalityName & { needle: string };

/** El índice se ordena una vez; cada consulta solo filtra y corta la página pedida. */
export function createMunicipalitySearch(
  rows: readonly LocationCatalogRow[],
  normalize: (value: string) => string,
): ({
  q,
  provinces,
  offset,
  limit,
}: MunicipalityPageQuery) => MunicipalityPage {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
