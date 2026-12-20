"use client";

import { useEffect, useRef } from "react";

/** El contenedor con scroll se reutiliza entre páginas: sin esto, la página nueva se abriría por el final. */
export function useScrollReset(page: number, pageSize: number) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [page, pageSize]);
  return ref;
}
