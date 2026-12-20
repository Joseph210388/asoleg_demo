export type LocalityType = "comunidad" | "provincia" | "municipio" | "zona";

export type SpainLocality = {
  id: number;
  type: LocalityType;
  name: string;
  nameEn: string;
  comunidad: string;
  comunidadEn: string;
  provincia: string | null;
  provinciaEn: string | null;
  municipio: string | null;
  searchValue: string;
  subtitle?: string;
  /** Despachos en la zona según la BD (opcional). */
  bufeteCount?: number;
  /** Coordenadas GPS cuando el usuario elige «Tu ubicación». */
  geoLat?: number;
  geoLng?: number;
  isCurrentLocation?: boolean;
};

/** Polígono administrativo simplificado (GeoJSON) para resaltar en el mapa. */
export type LocalityBoundary = {
  type: string;
  coordinates: unknown;
};
