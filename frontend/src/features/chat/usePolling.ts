import { useEffect } from "react";

/** Cada cuánto se miran los mensajes nuevos. Sin conexión permanente: basta para empezar. */
const POLL_MS = 20_000;

/** Ejecuta `load` al entrar, cada poco con la pestaña a la vista y nada más volver a ella. */
export function usePolling(load: () => void): void {
  useEffect(() => {
    load();
    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    const timer = window.setInterval(refreshIfVisible, POLL_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [load]);
}
