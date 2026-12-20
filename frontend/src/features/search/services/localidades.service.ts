import { getPublicApiBase } from "@/features/auth/shared/public-api";
import type { SpainLocality, LocalityBoundary } from "@/models/localidad.model";

type LocalidadApiDto = SpainLocality;

function mapLocality(item: LocalidadApiDto): SpainLocality {
  return { ...item };
}

export function getLocalityLabel(
  locality: SpainLocality,
  locale: "es" | "en",
): string {
  return locale === "en" ? locality.nameEn : locality.name;
}

export function getLocalitySubtitle(
  locality: SpainLocality,
  locale: "es" | "en",
): string {
  if (locality.subtitle) return locality.subtitle;
  if (locality.type === "comunidad") {
    return locale === "en" ? "Autonomous community" : "Comunidad autónoma";
  }
  if (locality.type === "provincia") {
    const region = locale === "en" ? locality.comunidadEn : locality.comunidad;
    return locale === "en" ? `Province · ${region}` : `Provincia · ${region}`;
  }
  if (locality.type === "zona") {
    const city = locality.municipio ?? "";
    return locale === "en" ? `District · ${city}` : `Zona · ${city}`;
  }
  const province = locale === "en" ? locality.provinciaEn : locality.provincia;
  return locale === "en" ? `Municipality · ${province}` : `Municipio · ${province}`;
}

export function getLocalitySearchValue(locality: SpainLocality): string {
  return locality.searchValue;
}

/** Comunidad, provincia o municipio que va a la derecha del nombre (estilo portal). */
export function getLocalityRegionSuffix(
  locality: SpainLocality,
  locale: "es" | "en",
): string | null {
  if (locality.type === "provincia") {
    const region = locale === "en" ? locality.comunidadEn : locality.comunidad;
    return region || null;
  }
  if (locality.type === "municipio") {
    const region = locale === "en" ? locality.provinciaEn : locality.provincia;
    return region || null;
  }
  if (locality.type === "zona") {
    return locality.municipio || null;
  }
  return null;
}

export function getLocalityTypeShortLabel(
  locality: SpainLocality,
  labels: {
    province: string;
    municipality: string;
    zone: string;
    community: string;
  },
): string {
  switch (locality.type) {
    case "provincia":
      return labels.province;
    case "municipio":
      return labels.municipality;
    case "zona":
      return labels.zone;
    case "comunidad":
      return labels.community;
    default:
      return labels.municipality;
  }
}

export function formatBufeteCount(count: number, locale: "es" | "en"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "es-ES").format(count);
}

export async function fetchDefaultLocalities(
  locale: "es" | "en",
  limit = 8,
  scope?: "provinces",
): Promise<SpainLocality[]> {
  const base = getPublicApiBase();
  if (!base) return [];
  try {
    const params = new URLSearchParams({ lang: locale, limit: String(limit) });
    if (scope === "provinces") {
      params.set("scope", "provincia");
      params.set("limit", "52");
    }
    const res = await fetch(`${base}/locations/defaults?${params.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json()) as LocalidadApiDto[];
    return data.map(mapLocality);
  } catch {
    return [];
  }
}

export async function searchLocalities(
  query: string,
  locale: "es" | "en",
  limit = 14,
  scope?: "provinces",
): Promise<SpainLocality[]> {
  const base = getPublicApiBase();
  if (!base) return [];
  try {
    const params = new URLSearchParams({
      q: query,
      lang: locale,
      limit: String(scope === "provinces" ? 52 : limit),
    });
    if (scope === "provinces") {
      params.set("scope", "provincia");
    }
    const res = await fetch(`${base}/locations?${params.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json()) as LocalidadApiDto[];
    return data.map(mapLocality);
  } catch {
    return [];
  }
}

export async function fetchLocalidadBySearchValue(
  value: string,
  locale: "es" | "en",
): Promise<SpainLocality | null> {
  const base = getPublicApiBase();
  if (!base || !value.trim()) return null;
  try {
    const params = new URLSearchParams({ value: value.trim(), lang: locale });
    const res = await fetch(`${base}/locations/by-search-value?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as LocalidadApiDto | null;
    return data ? mapLocality(data) : null;
  } catch {
    return null;
  }
}

export async function fetchLocalityCoords(
  value: string,
  locale: "es" | "en",
): Promise<{ lat: number; lng: number } | null> {
  const base = getPublicApiBase();
  if (!base || !value.trim()) return null;
  try {
    const params = new URLSearchParams({ value: value.trim(), lang: locale });
    const res = await fetch(`${base}/locations/geocode?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { lat: number; lng: number } | null;
    return data;
  } catch {
    return null;
  }
}

export async function fetchLocalityBoundary(
  value: string,
  locale: "es" | "en",
): Promise<LocalityBoundary | null> {
  const base = getPublicApiBase();
  if (!base || !value.trim()) return null;
  try {
    const params = new URLSearchParams({ value: value.trim(), lang: locale });
    const res = await fetch(`${base}/locations/boundary?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as LocalityBoundary | null;
    if (!data?.type || data.coordinates == null) return null;
    return data;
  } catch {
    return null;
  }
}

export async function resolveLocalityFromCoords(
  lat: number,
  lng: number,
  locale: "es" | "en",
): Promise<SpainLocality | null> {
  const base = getPublicApiBase();
  if (!base) return null;
  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      lang: locale,
    });
    const res = await fetch(`${base}/locations/from-coords?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as LocalidadApiDto | null;
    return data ? mapLocality(data) : null;
  } catch {
    return null;
  }
}

export function withGeolocation(
  locality: SpainLocality,
  lat: number,
  lng: number,
): SpainLocality {
  return { ...locality, geoLat: lat, geoLng: lng, isCurrentLocation: true };
}

export function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60_000,
    });
  });
}

export async function resolveLocationFromInput(
  selected: SpainLocality | null,
  query: string,
  locale: "es" | "en",
  /** Debe coincidir con el del desplegable para que Enter busque lo que se ve en él */
  scope?: "provinces",
): Promise<{
  locality: SpainLocality;
  searchValue: string;
  geoLat?: number;
  geoLng?: number;
} | null> {
  if (selected) {
    return {
      locality: selected,
      searchValue: getLocalitySearchValue(selected),
      geoLat: selected.geoLat,
      geoLng: selected.geoLng,
    };
  }
  const trimmed = query.trim();
  if (!trimmed) return null;

  if (scope === "provinces") {
    const [first] = await searchLocalities(trimmed, locale, undefined, scope);
    if (first) return { locality: first, searchValue: getLocalitySearchValue(first) };
    // Sin provincia que coincida puede ser un municipio escrito a mano
  }

  const base = getPublicApiBase();
  if (!base) return null;
  try {
    const params = new URLSearchParams({ q: trimmed, lang: locale });
    const res = await fetch(`${base}/locations/resolve?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as LocalidadApiDto | null;
    if (!data) return null;
    const locality = mapLocality(data);
    return {
      locality,
      searchValue: getLocalitySearchValue(locality),
    };
  } catch {
    return null;
  }
}
