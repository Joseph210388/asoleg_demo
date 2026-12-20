import type { LocalidadType } from '../ine-data';

export class LocalidadResponseDto {
  id!: number;
  type!: LocalidadType;
  name!: string;
  nameEn!: string;
  comunidad!: string;
  comunidadEn!: string;
  provincia!: string | null;
  provinciaEn!: string | null;
  municipio!: string | null;
  searchValue!: string;
  subtitle!: string;
  /** Despachos en BD que coinciden con esta localidad (si hay datos). */
  bufeteCount?: number;
}
