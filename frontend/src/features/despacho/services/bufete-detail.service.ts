import { getPublicApiBase } from "@/features/auth/shared/public-api";
import type {
  BufeteRecommendationsResponse,
  BufetePublicDetail,
} from "@/models/bufete.model";

export async function fetchBufeteDetail(
  ref: string,
  locale: string,
): Promise<BufetePublicDetail> {
  const base = getPublicApiBase();
  if (!base) {
    throw new Error("missing-api");
  }
  const params = new URLSearchParams({ lang: locale });
  const res = await fetch(`${base}/bufetes/${encodeURIComponent(ref)}/detail?${params.toString()}`);
  if (res.status === 404) {
    throw new Error("not-found");
  }
  if (!res.ok) {
    throw new Error("load-error");
  }
  return (await res.json()) as BufetePublicDetail;
}

/** Otros despachos que se recomiendan bajo la ficha. Si falla, la ficha sigue sin el carrusel. */
export async function fetchRecommendedBufetes(
  ref: string,
  locale: string,
): Promise<BufeteRecommendationsResponse> {
  const base = getPublicApiBase();
  if (!base) {
    throw new Error("missing-api");
  }
  const params = new URLSearchParams({ lang: locale, limit: "12" });
  const res = await fetch(`${base}/bufetes/${encodeURIComponent(ref)}/recomendados?${params.toString()}`);
  if (!res.ok) {
    throw new Error("load-error");
  }
  return (await res.json()) as BufeteRecommendationsResponse;
}

/** Cuenta la visita para el panel del admin; si falla, la ficha se ve igual. */
export function recordFirmView(ref: string): void {
  const base = getPublicApiBase();
  if (base) void fetch(`${base}/bufetes/${encodeURIComponent(ref)}/visita`, { method: "POST" }).catch(() => undefined);
}
