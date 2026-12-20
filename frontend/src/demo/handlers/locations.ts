import { getNumber, jsonResponse, type DemoHandler } from "@/demo/http";
import { CATALOG, findBySearchValue, nearestTown, searchCatalog } from "@/demo/locality-catalog";
import { normalizeText } from "@/lib/normalize-text";

/** Municipios de una provincia (o de todas) tal y como los pide el desplegable de población. */
function townsOf(province: string | null) {
  return CATALOG.filter(
    ({ locality }) => locality.type === "municipio" && (!province || locality.provincia === province),
  ).map(({ locality }) => locality);
}

/** `scope` llega como «provincia» o «municipio»; cualquier otro valor se ignora. */
function getScope(query: URLSearchParams): "provincia" | "municipio" | null {
  const scope = query.get("scope");
  return scope === "provincia" || scope === "municipio" ? scope : null;
}

export const searchLocations: DemoHandler = ({ query }) => {
  const scope = getScope(query);
  const province = query.get("provincia");
  if (scope === "municipio" && province) return jsonResponse(townsOf(province));
  return jsonResponse(searchCatalog(query.get("q") ?? "", getNumber(query, "limit") ?? 14, scope === "provincia" ? "provincia" : undefined));
};

export const getDefaultLocations: DemoHandler = ({ query }) => {
  const scope = getScope(query);
  const province = query.get("provincia");
  if (scope === "provincia") return jsonResponse(searchCatalog("", 52, "provincia"));
  if (scope === "municipio" && province) return jsonResponse(townsOf(province));
  // Sin filtro: las provincias con más despachos, que es lo que enseña el buscador al abrirse
  const limit = getNumber(query, "limit") ?? 8;
  const popular = searchCatalog("", 52, "provincia")
    .sort((a, b) => (b.bufeteCount ?? 0) - (a.bufeteCount ?? 0))
    .slice(0, limit);
  return jsonResponse(popular);
};

/** Poblaciones paginadas para los filtros de tabla (agrupadas por provincia). */
export const getMunicipalityPage: DemoHandler = ({ query }) => {
  const wanted = normalizeText(query.get("q") ?? "");
  const provinces = query.getAll("provincia");
  const offset = getNumber(query, "offset") ?? 0;
  const limit = getNumber(query, "limit") ?? 50;
  const filtered = townsOf(null)
    .filter((town) => (!wanted || normalizeText(town.name).includes(wanted)) && (provinces.length === 0 || provinces.includes(town.provincia ?? "")))
    .map((town) => ({ name: town.name, provinces: [town.provincia ?? ""] }));
  return jsonResponse({ items: filtered.slice(offset, offset + limit), hasMore: offset + limit < filtered.length });
};

export const resolveLocation: DemoHandler = ({ query }) => {
  const text = query.get("q") ?? "";
  return jsonResponse(findBySearchValue(text)?.locality ?? searchCatalog(text, 1)[0] ?? null);
};

export const getLocationBySearchValue: DemoHandler = ({ query }) =>
  jsonResponse(findBySearchValue(query.get("value") ?? "")?.locality ?? null);

export const geocodeLocation: DemoHandler = ({ query }) => {
  const entry = findBySearchValue(query.get("value") ?? "");
  if (!entry || entry.lat === null || entry.lng === null) return jsonResponse(null);
  return jsonResponse({ lat: entry.lat, lng: entry.lng });
};

/** Sin polígonos en la demo: el mapa simplemente no resalta el contorno de la zona. */
export const getLocationBoundary: DemoHandler = () => jsonResponse(null);

export const resolveFromCoords: DemoHandler = ({ query }) => {
  const lat = getNumber(query, "lat");
  const lng = getNumber(query, "lng");
  if (lat === null || lng === null) return jsonResponse(null);
  return jsonResponse(nearestTown(lat, lng));
};

