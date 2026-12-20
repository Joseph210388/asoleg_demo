"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Indica si la ventana cumple una media query. Sirve para no montar componentes
 * pesados (como un mapa) cuando en ese ancho no se van a ver.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    // En el servidor no hay ventana: se asume que no se cumple
    () => false,
  );
}
