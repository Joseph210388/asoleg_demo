"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)";

/**
 * Contenido de una pestaña. No se monta hasta que se abre por primera vez y después solo se oculta:
 * así no se recarga un iframe al volver y los campos siguen contando para validar el formulario.
 */
export function FichaTabPanel({ active, children }: { active: boolean; children: ReactNode }) {
  const [visited, setVisited] = useState(active);
  if (active && !visited) setVisited(true);
  const panel = useRef<HTMLDivElement>(null);
  const wasActive = useRef(active);

  useEffect(() => {
    const opened = active && !wasActive.current;
    wasActive.current = active;
    if (!opened) return;
    // Si se llega desde un botón del otro panel, ese botón queda oculto y el foco caería al body.
    // Desde la barra de pestañas el foco sigue a la vista y no se toca
    const focused = document.activeElement;
    if (focused && focused !== document.body && focused.getClientRects().length > 0) return;
    const controls = panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [];
    Array.from(controls)
      .find((control) => control.getClientRects().length > 0)
      ?.focus();
  }, [active]);

  if (!visited) return null;

  return (
    <div ref={panel} role="tabpanel" className={active ? "contents" : "hidden"}>
      {children}
    </div>
  );
}
