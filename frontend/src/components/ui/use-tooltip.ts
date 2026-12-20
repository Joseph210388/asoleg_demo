"use client";

import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useFloatingList } from "@/components/ui/use-floating-list";

/**
 * Comportamiento común de un tooltip: sale con el ratón, con el foco de teclado o al tocar,
 * y se cierra al salir, al perder el foco o con Escape.
 */
export function useTooltip<T extends HTMLElement>(content: ReactNode) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<T>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const close = useCallback(() => setOpen(false), []);
  // Va en la capa superior del navegador: dentro del flujo lo recortarían tablas, tarjetas y popups
  useFloatingList(open, anchorRef, tooltipRef, close, content, { alignEnd: true });

  // En el documento y no en el control: abierto con el ratón, el control no tiene el foco
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && close();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, close]);

  const show = () => setOpen(true);
  return {
    open,
    close,
    anchorRef,
    bubbleProps: { id, ref: tooltipRef },
    triggerProps: {
      // Al tocar, el ratón no existe: solo cuenta el hover de un puntero real
      onPointerEnter: (event: PointerEvent) => event.pointerType === "mouse" && show(),
      onPointerLeave: (event: PointerEvent) => event.pointerType === "mouse" && close(),
      onFocus: show,
      onBlur: close,
      // Safari no enfoca al tocar y sin foco no se cerraría al tocar fuera
      onClick: (event: MouseEvent) => {
        // Un enlace, botón o campo dentro del ancla conserva su foco: robárselo sacaría de sitio a quien usa teclado
        const control = (event.target as Element).closest("a, button, input, select, textarea");
        if (control && control !== anchorRef.current) return;
        anchorRef.current?.focus();
        show();
      },
    },
  };
}
