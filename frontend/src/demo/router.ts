import { authDisabled, logout, noSession } from "@/demo/handlers/auth";
import { getChatAreas, getFirmDetail, getMapMarkers, getRecommendedFirms, recordFirmView } from "@/demo/handlers/bufetes";
import {
  geocodeLocation,
  getDefaultLocations,
  getLocationBoundary,
  getLocationBySearchValue,
  getMunicipalityPage,
  resolveFromCoords,
  resolveLocation,
  searchLocations,
} from "@/demo/handlers/locations";
import { getBarAssociations, getCategories, getPublicPlans } from "@/demo/handlers/public";
import { errorResponse, type DemoHandler } from "@/demo/http";

type Route = { method: string; pattern: string; handler: DemoHandler };

/** «ANY» sirve para rutas que responden igual a cualquier método (p. ej. el login desactivado). */
const ROUTES: Route[] = [
  { method: "GET", pattern: "/categorias", handler: getCategories },
  { method: "GET", pattern: "/public/planes", handler: getPublicPlans },
  { method: "GET", pattern: "/public/colegios-abogados", handler: getBarAssociations },

  { method: "GET", pattern: "/bufetes/map", handler: getMapMarkers },
  { method: "GET", pattern: "/bufetes/:ref/detail", handler: getFirmDetail },
  { method: "GET", pattern: "/bufetes/:ref/recomendados", handler: getRecommendedFirms },
  { method: "POST", pattern: "/bufetes/:ref/visita", handler: recordFirmView },
  { method: "GET", pattern: "/mensajes/despacho/:ref", handler: getChatAreas },

  { method: "GET", pattern: "/locations", handler: searchLocations },
  { method: "GET", pattern: "/locations/defaults", handler: getDefaultLocations },
  { method: "GET", pattern: "/locations/municipalities", handler: getMunicipalityPage },
  { method: "GET", pattern: "/locations/resolve", handler: resolveLocation },
  { method: "GET", pattern: "/locations/by-search-value", handler: getLocationBySearchValue },
  { method: "GET", pattern: "/locations/geocode", handler: geocodeLocation },
  { method: "GET", pattern: "/locations/boundary", handler: getLocationBoundary },
  { method: "GET", pattern: "/locations/from-coords", handler: resolveFromCoords },

  { method: "ANY", pattern: "/auth/login", handler: authDisabled },
  { method: "ANY", pattern: "/auth/login/cliente", handler: authDisabled },
  { method: "ANY", pattern: "/auth/login/profesional", handler: authDisabled },
  { method: "ANY", pattern: "/auth/register/cliente", handler: authDisabled },
  { method: "ANY", pattern: "/auth/activar-profesional", handler: authDisabled },
  { method: "ANY", pattern: "/solicitudes-profesional", handler: authDisabled },
  { method: "ANY", pattern: "/mensajes", handler: authDisabled },
  { method: "GET", pattern: "/auth/me", handler: noSession },
  { method: "POST", pattern: "/auth/logout", handler: logout },
];

/** Devuelve los parámetros (:ref...) si la ruta encaja con el patrón, o null si no. */
function matchPattern(pattern: string, path: string): Record<string, string> | null {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = path.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let index = 0; index < patternParts.length; index += 1) {
    const expected = patternParts[index];
    if (expected.startsWith(":")) {
      try {
        params[expected.slice(1)] = decodeURIComponent(pathParts[index]);
      } catch {
        return null;
      }
    } else if (expected !== pathParts[index]) {
      return null;
    }
  }
  return params;
}

export async function handleDemoRequest(method: string, path: string, query: URLSearchParams) {
  for (const route of ROUTES) {
    if (route.method !== "ANY" && route.method !== method) continue;
    const params = matchPattern(route.pattern, path);
    if (params) return route.handler({ method, path, params, query });
  }
  // 404 limpio y sin stack: la demo no simula el resto del API
  return errorResponse(404, "Ruta no disponible en la versión demo. / Route not available in the demo version.");
}
