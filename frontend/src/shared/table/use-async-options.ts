"use client";

import { useCallback, useEffect, useState } from "react";
import type { DataTableFilterOption, DataTableOptionsLoader } from "./types";

/** Pausa tras la última tecla antes de buscar, para no lanzar una petición por letra. */
const SEARCH_DELAY_MS = 250;

type Request = { query: string; offset: number };
type Result = { request: Request | null; options: readonly DataTableFilterOption[]; hasMore: boolean; failed: boolean };

const INITIAL_RESULT: Result = { request: null, options: [], hasMore: false, failed: false };

/** Opciones paginadas de una fuente asíncrona, con búsqueda diferida y reintento. */
export function useAsyncOptions(load: DataTableOptionsLoader, parents: readonly string[], query: string, limit: number) {
  const [request, setRequest] = useState<Request>({ query, offset: 0 });
  const [result, setResult] = useState(INITIAL_RESULT);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setRequest((current) => (current.query === query ? current : { query, offset: 0 })),
      SEARCH_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    // Al cambiar la petición se aborta la anterior: una respuesta lenta no debe pisar a la nueva
    const controller = new AbortController();
    load({ ...request, limit, parents, signal: controller.signal })
      .then((page) => {
        if (controller.signal.aborted) return;
        setResult((previous) => ({
          request,
          options: request.offset === 0 ? page.options : [...previous.options, ...page.options],
          hasMore: page.hasMore,
          failed: false,
        }));
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        // Si falla una página posterior se conservan las que ya estaban
        setResult((previous) => ({ request, options: request.offset === 0 ? [] : previous.options, hasMore: false, failed: true }));
      });
    return () => controller.abort();
  }, [request, load, limit, parents]);

  const loading = result.request !== request || request.query !== query;
  const loadMore = useCallback(() => {
    if (loading || !result.hasMore) return;
    setRequest({ query, offset: result.options.length });
  }, [loading, query, result]);
  // Un objeto nuevo con los mismos datos basta para que el efecto repita la petición
  const retry = useCallback(() => setRequest((current) => ({ ...current })), []);

  // Las opciones de otra búsqueda no se enseñan; las de páginas anteriores sí, mientras llega la siguiente
  const stale = request.query !== query || (loading && request.offset === 0);
  return { options: stale ? [] : result.options, loading, failed: !loading && result.failed, loadMore, retry };
}
