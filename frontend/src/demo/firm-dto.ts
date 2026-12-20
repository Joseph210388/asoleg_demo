import { categoryName, type DemoLang } from "@/demo/data/categories";
import type { DemoFirm } from "@/demo/data/firms";
import { DEMO_FIRMS } from "@/demo/data/firms";
import type {
  BufeteMapMarker,
  BufetePublicDetail,
  BufeteRecommendation,
} from "@/models/bufete.model";

/** «nombre-ciudad-código», como arma la API real la dirección de la ficha. */
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildFirmRef(firm: DemoFirm): string {
  return `${slugify(firm.nombre)}-${slugify(firm.ciudad)}-${firm.code}`;
}

export function findFirmByRef(ref: string): DemoFirm | undefined {
  return DEMO_FIRMS.find((firm) => buildFirmRef(firm) === ref);
}

/** Categoría principal que se enseña: la filtrada si el despacho la tiene; si no, su primera. */
function primaryCategory(firm: DemoFirm, lang: DemoLang, categoryId?: number | null): string | null {
  const id = categoryId && firm.categoryIds.includes(categoryId) ? categoryId : firm.categoryIds[0];
  return id ? categoryName(id, lang) : null;
}

export function toMarker(firm: DemoFirm, lang: DemoLang, categoryId?: number | null): BufeteMapMarker {
  return {
    id: firm.id,
    ref: buildFirmRef(firm),
    nombre: firm.nombre,
    ciudad: firm.ciudad,
    provincia: firm.provincia,
    direccion: firm.direccion,
    latitud: firm.latitud,
    longitud: firm.longitud,
    verificado: firm.verificado,
    modalidad: firm.modalidad,
    verificadoAt: firm.verificadoAt,
    logoUrl: firm.logoUrl,
    categoriaNombre: primaryCategory(firm, lang, categoryId),
    categorias: firm.categoryIds.map((id) => categoryName(id, lang)),
    telefono: firm.telefono,
    emailContacto: firm.emailContacto,
    planTier: firm.planTier,
  };
}

export function toDetail(firm: DemoFirm, lang: DemoLang): BufetePublicDetail {
  return {
    ...toMarker(firm, lang),
    tipo: firm.tipo,
    descripcion: firm.descripcion[lang],
    webUrl: firm.webUrl,
    categorias: firm.categoryIds.map((id) => categoryName(id, lang)),
    fotos: firm.fotos,
    abogados: firm.lawyers.map((lawyer) => ({
      id: lawyer.id,
      nombre: lawyer.nombre,
      fotoUrl: lawyer.fotoUrl,
      colegio: lawyer.colegio,
      numColegiado: lawyer.numColegiado,
      especialidades: lawyer.categoryIds.map((id) => categoryName(id, lang)),
    })),
  };
}

export function toRecommendation(firm: DemoFirm, lang: DemoLang): BufeteRecommendation {
  return {
    id: firm.id,
    ref: buildFirmRef(firm),
    nombre: firm.nombre,
    ciudad: firm.ciudad,
    provincia: firm.provincia,
    logoUrl: firm.logoUrl,
    verificado: firm.verificado,
    categoriaNombre: primaryCategory(firm, lang),
  };
}
