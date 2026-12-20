// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
import { type LocalidadType } from './ine-data';

/** Fila del catálogo en memoria (fuente: JSON INE + zonas curadas en el backend). */
export type LocationCatalogRow = {
  id: number;
  type: LocalidadType;
  name: string;
  name_en: string;
  comunidad: string | null;
  comunidad_en: string | null;
  provincia: string | null;
  provincia_en: string | null;
  municipio: string | null;
  search_slug: string;
};

/** Catálogo geográfico completo cargado al arrancar el módulo (sin PostgreSQL). */
export function buildLocationCatalog(): LocationCatalogRow[] {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
