// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.

type AutonomyRecord = { code: string; name: string };
type ProvinceRecord = { code: string; name: string; communityCode: string };
type MunicipalityRecord = { code: string; name: string };
type ProvinceMunicipalitiesGroup = {
  provinceCode: string;
  provinceName: string;
  municipalities: MunicipalityRecord[];
};

export type LocalidadType = 'comunidad' | 'provincia' | 'municipio' | 'zona';

export type LocalidadSeedRow = {
  type: LocalidadType;
  ineCode: string | null;
  name: string;
  nameEn: string;
  comunidad: string;
  comunidadEn: string;
  provincia: string | null;
  provinciaEn: string | null;
  municipio: string | null;
  searchValue: string;
};

export function formatProvinciaName(raw: string): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function buildSearchValue(
  type: LocalidadType,
  name: string,
  provincia: string | null,
  municipio: string | null,
  comunidadEs: string,
): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export function buildIneCatalogRows(): LocalidadSeedRow[] {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
