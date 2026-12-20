import type { PlanTier } from "@/features/planes/plan-tier";

export interface BufeteMapMarker {
  id: number;
  /** Final de la dirección de su ficha pública. */
  ref: string;
  nombre: string;
  ciudad: string | null;
  provincia: string | null;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  verificado: boolean;
  modalidad: string;
  verificadoAt: string | null;
  logoUrl: string | null;
  categoriaNombre: string | null;
  categorias?: string[];
  telefono: string | null;
  emailContacto: string | null;
  /** Plan de suscripción activo (cuando la API lo exponga). */
  planTier?: PlanTier | null;
}

export interface BufetePublicLawyer {
  id: number;
  nombre: string;
  fotoUrl: string | null;
  colegio: string | null;
  numColegiado: string | null;
  especialidades: string[];
}

export interface BufetePublicDetail extends BufeteMapMarker {
  tipo: string;
  descripcion: string | null;
  webUrl: string | null;
  /** Todas las especialidades del despacho, no solo la principal. */
  categorias: string[];
  /** Galería, con la portada primero */
  fotos?: string[];
  /** Abogados verificados que trabajan en el despacho */
  abogados?: BufetePublicLawyer[];
}

/** Despacho que se recomienda bajo la ficha de otro despacho. */
export interface BufeteRecommendation {
  id: number;
  ref: string;
  nombre: string;
  ciudad: string | null;
  provincia: string | null;
  logoUrl: string | null;
  verificado: boolean;
  categoriaNombre: string | null;
}

/** Respuesta del carrusel: zona de la ficha de origen y los despachos de esa zona. */
export interface BufeteRecommendationsResponse {
  ciudad: string | null;
  provincia: string | null;
  items: BufeteRecommendation[];
}
