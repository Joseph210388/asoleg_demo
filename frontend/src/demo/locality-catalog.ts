import { DEMO_FIRMS } from "@/demo/data/firms";
import { DEMO_COMMUNITIES, DEMO_EXTRA_TOWNS, DEMO_PROVINCES, type DemoTown } from "@/demo/data/places";
import { matchesLocation } from "@/demo/handlers/bufetes";
import { normalizeText } from "@/lib/normalize-text";
import type { SpainLocality } from "@/models/localidad.model";

type CatalogEntry = { locality: SpainLocality; lat: number | null; lng: number | null };

/** Despachos de ejemplo que caen dentro de una ubicación (para el contador del desplegable). */
function countFirms(searchValue: string): number {
  return DEMO_FIRMS.filter((firm) => matchesLocation(firm, searchValue)).length;
}

function buildCatalog(): CatalogEntry[] {
  const entries: CatalogEntry[] = [];
  let nextId = 1;

  for (const community of DEMO_COMMUNITIES) {
    entries.push({
      lat: null,
      lng: null,
      locality: {
        id: nextId++,
        type: "comunidad",
        name: community.es,
        nameEn: community.en,
        comunidad: community.es,
        comunidadEn: community.en,
        provincia: null,
        provinciaEn: null,
        municipio: null,
        searchValue: community.es,
        bufeteCount: countFirms(community.es),
      },
    });
  }

  const provinceByName = new Map(DEMO_PROVINCES.map((province) => [province.name, province]));
  const provinceBase = (province: (typeof DEMO_PROVINCES)[number]) => ({
    comunidad: province.community.es,
    comunidadEn: province.community.en,
    provincia: province.name,
    provinciaEn: province.nameEn,
  });

  for (const province of DEMO_PROVINCES) {
    entries.push({
      lat: province.lat,
      lng: province.lng,
      locality: {
        id: nextId++,
        type: "provincia",
        name: province.name,
        nameEn: province.nameEn,
        ...provinceBase(province),
        municipio: null,
        searchValue: province.name,
        bufeteCount: countFirms(province.name),
      },
    });
  }

  // La capital de cada provincia es también un municipio
  const towns: DemoTown[] = [
    ...DEMO_PROVINCES.map((province) => ({ name: province.capital, province: province.name, lat: province.lat, lng: province.lng })),
    ...DEMO_EXTRA_TOWNS,
  ];
  for (const town of towns) {
    const province = provinceByName.get(town.province);
    if (!province) continue;
    entries.push({
      lat: town.lat,
      lng: town.lng,
      locality: {
        id: nextId++,
        type: "municipio",
        name: town.name,
        nameEn: town.name,
        ...provinceBase(province),
        municipio: town.name,
        searchValue: town.name,
        bufeteCount: countFirms(town.name),
      },
    });
  }
  return entries;
}

export const CATALOG: CatalogEntry[] = buildCatalog();

const TYPE_PRIORITY = { provincia: 0, municipio: 1, comunidad: 2, zona: 3 } as const;

/** Búsqueda por texto: primero los que empiezan por lo escrito, luego los que lo contienen. */
export function searchCatalog(query: string, limit: number, scope?: "provincia"): SpainLocality[] {
  const wanted = normalizeText(query);
  return CATALOG.filter(({ locality }) => !scope || locality.type === scope)
    .map(({ locality }) => {
      const names = [normalizeText(locality.name), normalizeText(locality.nameEn)];
      const score = !wanted || names.some((name) => name.startsWith(wanted)) ? 0 : names.some((name) => name.includes(wanted)) ? 1 : 2;
      return { locality, score };
    })
    .filter(({ score }) => score < 2)
    .sort(
      (a, b) =>
        a.score - b.score ||
        TYPE_PRIORITY[a.locality.type] - TYPE_PRIORITY[b.locality.type] ||
        a.locality.name.localeCompare(b.locality.name, "es"),
    )
    .slice(0, limit)
    .map(({ locality }) => locality);
}

export function findBySearchValue(value: string): CatalogEntry | null {
  const wanted = normalizeText(value);
  // Si hay municipio y provincia con el mismo nombre (Madrid), gana la provincia: es lo que busca el usuario
  const matches = CATALOG.filter(({ locality }) => normalizeText(locality.searchValue) === wanted);
  return matches.sort((a, b) => TYPE_PRIORITY[a.locality.type] - TYPE_PRIORITY[b.locality.type])[0] ?? null;
}

/** Municipio de la demo más cercano a unas coordenadas (distancia plana: basta para una demo). */
export function nearestTown(lat: number, lng: number): SpainLocality | null {
  let best: { locality: SpainLocality; distance: number } | null = null;
  for (const { locality, lat: townLat, lng: townLng } of CATALOG) {
    if (locality.type !== "municipio" || townLat === null || townLng === null) continue;
    const distance = (townLat - lat) ** 2 + (townLng - lng) ** 2;
    if (!best || distance < best.distance) best = { locality, distance };
  }
  return best?.locality ?? null;
}
