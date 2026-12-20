import { getPublicApiBase } from "@/features/auth/shared/public-api";
import type { BufeteMapMarker } from "@/models/bufete.model";

export async function fetchFavoriteBufetes(
  ids: number[],
  locale: string,
): Promise<BufeteMapMarker[]> {
  if (ids.length === 0) return [];
  const base = getPublicApiBase();
  if (!base) {
    throw new Error("missing-api");
  }
  const params = new URLSearchParams();
  params.set("ids", ids.join(","));
  params.set("lang", locale);
  params.set("sort", "recent");
  const res = await fetch(`${base}/bufetes/map?${params.toString()}`);
  if (!res.ok) {
    throw new Error("load-error");
  }
  return (await res.json()) as BufeteMapMarker[];
}
