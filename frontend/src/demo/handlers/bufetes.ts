import { DEMO_CATEGORIES } from "@/demo/data/categories";
import { DEMO_FIRMS, type DemoFirm } from "@/demo/data/firms";
import { DEMO_COMMUNITIES, DEMO_PROVINCES } from "@/demo/data/places";
import { findFirmByRef, toDetail, toMarker, toRecommendation } from "@/demo/firm-dto";
import { emptyResponse, errorResponse, getLang, getNumber, jsonResponse, type DemoHandler } from "@/demo/http";
import { normalizeText } from "@/lib/normalize-text";

const PLAN_RANK: Record<string, number> = { enterprise: 3, premium: 2, profesional: 1 };

/** Quien paga aparece antes; a igualdad, los verificados (como hace la consulta real). */
function byRelevance(a: DemoFirm, b: DemoFirm): number {
  const rank = (firm: DemoFirm) => PLAN_RANK[firm.planTier ?? ""] ?? 0;
  return rank(b) - rank(a) || Number(b.verificado) - Number(a.verificado) || a.id - b.id;
}

/** Una ubicación puede ser ciudad, provincia o comunidad (se traduce a sus provincias). */
export function matchesLocation(firm: DemoFirm, location: string): boolean {
  const wanted = normalizeText(location);
  if (!wanted) return true;
  const community = DEMO_COMMUNITIES.find((item) => normalizeText(item.es) === wanted);
  if (community) {
    const province = DEMO_PROVINCES.find((item) => item.name === firm.provincia);
    return province?.community.es === community.es;
  }
  return normalizeText(firm.ciudad).includes(wanted) || normalizeText(firm.provincia).includes(wanted);
}

function insideBounds(firm: DemoFirm, query: URLSearchParams): boolean {
  const [minLat, maxLat, minLng, maxLng] = ["minLat", "maxLat", "minLng", "maxLng"].map((key) => getNumber(query, key));
  if (minLat === null || maxLat === null || minLng === null || maxLng === null) return true;
  return firm.latitud >= minLat && firm.latitud <= maxLat && firm.longitud >= minLng && firm.longitud <= maxLng;
}

export const getMapMarkers: DemoHandler = ({ query }) => {
  const lang = getLang(query);
  const categoryId = getNumber(query, "categoriaId");
  const hasBounds = query.has("minLat") && query.has("maxLng");
  const location = query.get("ubicacion") ?? "";

  const firms = DEMO_FIRMS.filter(
    (firm) =>
      (categoryId === null || firm.categoryIds.includes(categoryId)) &&
      (hasBounds ? insideBounds(firm, query) : matchesLocation(firm, location)),
  ).sort(query.get("sort") === "recent" ? (a, b) => b.id - a.id : byRelevance);

  return jsonResponse(firms.map((firm) => toMarker(firm, lang, categoryId)));
};

export const getFirmDetail: DemoHandler = ({ params, query }) => {
  const firm = findFirmByRef(params.ref);
  if (!firm) return errorResponse(404, "Despacho no encontrado");
  return jsonResponse(toDetail(firm, getLang(query)));
};

export const getRecommendedFirms: DemoHandler = ({ params, query }) => {
  const origin = findFirmByRef(params.ref);
  if (!origin) return errorResponse(404, "Despacho no encontrado");
  const limit = getNumber(query, "limit") ?? 12;
  // Primero los de su misma provincia y, para que el carrusel no quede vacío, el resto
  const sameArea = (firm: DemoFirm) => Number(firm.provincia === origin.provincia);
  const items = DEMO_FIRMS.filter((firm) => firm.id !== origin.id)
    .sort((a, b) => sameArea(b) - sameArea(a) || byRelevance(a, b))
    .slice(0, limit)
    .map((firm) => toRecommendation(firm, getLang(query)));
  return jsonResponse({ ciudad: origin.ciudad, provincia: origin.provincia, items });
};

/** Las visitas no se guardan en la demo, pero la ficha espera un 204 limpio. */
export const recordFirmView: DemoHandler = ({ params }) =>
  findFirmByRef(params.ref) ? emptyResponse() : errorResponse(404, "Despacho no encontrado");

/** Áreas sobre las que se puede escribir al despacho (solo si su plan incluye mensajes). */
export const getChatAreas: DemoHandler = ({ params, query }) => {
  const firm = findFirmByRef(params.ref);
  if (!firm) return errorResponse(404, "Despacho no encontrado");
  const lang = getLang(query);
  const canChat = firm.planTier === "premium" || firm.planTier === "enterprise";
  const areas = canChat
    ? DEMO_CATEGORIES.filter((category) => firm.categoryIds.includes(category.id)).map((category) => ({
        id: category.id,
        name: category[lang],
      }))
    : [];
  return jsonResponse({ areas });
};
