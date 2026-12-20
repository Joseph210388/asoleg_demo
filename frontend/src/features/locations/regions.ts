"use client";

import { useEffect, useState } from "react";
import type { SearchOption } from "@/components/ui/SearchSelect";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { normalizeText } from "@/lib/normalize-text";
import type { DataTableOptionsLoader } from "@/shared/table";
import { pageOptions } from "@/shared/table/filter-options";

type Place = { name: string; nameEn: string; type: string };

// Las provincias y municipios no cambian durante la visita: cada lista se pide una vez
const cache = new Map<string, Promise<SearchOption[]>>();

function requestPlaces(type: "provincia" | "municipio", lang: string, province = ""): Promise<SearchOption[]> {
  const base = getPublicApiBase();
  if (!base) return Promise.reject(new Error("API sin configurar"));
  const params = new URLSearchParams({ scope: type, lang, limit: type === "provincia" ? "52" : "500" });
  if (province) params.set("provincia", province);
  const url = `${base}/locations/defaults?${params.toString()}`;
  let pending = cache.get(url);
  if (!pending) {
    pending = fetch(url)
      .then((res) => (res.ok ? (res.json() as Promise<Place[]>) : Promise.reject(new Error(res.statusText))))
      .then((places) =>
        places
          .filter((place) => place.type === type)
          .map((place) => ({ value: place.name, label: lang === "en" ? place.nameEn || place.name : place.name }))
          .sort((a, b) => a.label.localeCompare(b.label, "es")),
      )
      .catch((error: unknown) => {
        // Un fallo no se guarda: la siguiente vez se vuelve a pedir
        cache.delete(url);
        throw error;
      });
    cache.set(url, pending);
  }
  return pending;
}

/** Para los desplegables de formulario, donde un fallo se trata como lista vacía. */
const fetchPlaces = (type: "provincia" | "municipio", lang: string, province = "") =>
  requestPlaces(type, lang, province).catch((): SearchOption[] => []);

function usePlaces(type: "provincia" | "municipio", lang: string, province: string, enabled: boolean) {
  const key = `${type}|${lang}|${province}`;
  const [result, setResult] = useState<{ key: string; options: SearchOption[] }>({ key: "", options: [] });

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void fetchPlaces(type, lang, province).then((options) => active && setResult({ key, options }));
    return () => {
      active = false;
    };
  }, [enabled, key, lang, province, type]);

  // Mientras llega la lista de otra provincia no se enseña la anterior
  const ready = enabled && result.key === key;
  return { options: ready ? result.options : [], loading: enabled && !ready };
}

export const useProvinces = (lang: string) => usePlaces("provincia", lang, "", true);

export const useTowns = (province: string, lang: string) => usePlaces("municipio", lang, province, Boolean(province));

/** Provincias del catálogo para un filtro de tabla: son pocas, se piden una vez y se paginan en memoria. */
export const loadProvinceOptions: DataTableOptionsLoader = async (query) =>
  // Siempre en castellano: es el nombre que guardan las filas
  pageOptions(await requestPlaces("provincia", "es"), query);

type TownPage = { items: { name: string; provinces: string[] }[]; hasMore: boolean };

/** Poblaciones del catálogo para un filtro de tabla: son miles, así que pagina y busca el servidor. */
export const loadTownOptions: DataTableOptionsLoader = async ({ query, offset, limit, parents, signal }) => {
  const params = new URLSearchParams({ q: query, offset: String(offset), limit: String(limit) });
  // Parámetro repetido: hay provincias con coma en el nombre
  parents.forEach((province) => params.append("provincia", province));
  const res = await fetch(`${getPublicApiBase()}/locations/municipalities?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(res.statusText);
  const page = (await res.json()) as TownPage;
  return {
    options: page.items.map(({ name, provinces }) => ({ value: name, label: name, groups: provinces })),
    hasMore: page.hasMore,
  };
};

/** Formas en que puede venir un nombre oficial: "Alicante/Alacant", "Balears, Illes". */
function variants(name: string): string[] {
  return name
    .split("/")
    .flatMap((part) => [part, part.split(",").reverse().join(" ")])
    .map((part) => normalizeText(part).replace(/\s+/g, " "));
}

// "Principado de Asturias" o "Comunidad de Madrid" son el nombre oficial con un tratamiento delante.
// Solo se quita ese tratamiento: buscar palabras sueltas convertiría "Castilla y León" en León.
const TITLE = /^(principado|comunidad foral|comunidad|region|provincia|ciudad autonoma) (de )?/;

// El mapa responde en castellano y la lista usa el nombre oficial del INE
const ALIASES: Record<string, string> = {
  alava: "araba",
  castellon: "castello de la plana",
  "castellon de la plana": "castello de la plana",
  gerona: "girona",
  guipuzcoa: "gipuzkoa",
  "islas baleares": "illes balears",
  "la coruna": "a coruna",
  lerida: "lleida",
  orense: "ourense",
  "palma de mallorca": "palma",
  vitoria: "vitoria-gasteiz",
  vizcaya: "bizkaia",
};

function findPlace(options: SearchOption[], raw: string): string {
  const wanted = variants(raw)
    .flatMap((name) => [name, name.replace(TITLE, "")])
    .flatMap((name) => [name, ALIASES[name] ?? name]);
  return options.find((option) => variants(option.value).some((name) => wanted.includes(name)))?.value ?? "";
}

/** Pasa los nombres que devuelve el mapa a los de la lista; lo que no case queda vacío para elegirlo. */
export async function resolveRegion(province: string, town: string): Promise<{ province: string; town: string }> {
  const match = findPlace(await fetchPlaces("provincia", "es"), province);
  return { province: match, town: match ? findPlace(await fetchPlaces("municipio", "es", match), town) : "" };
}
