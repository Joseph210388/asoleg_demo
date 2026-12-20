"use client";

import { useLayoutEffect, type RefObject } from "react";

type FloatingListOptions = {
  /** Conserva el ancho propio de la lista y la alinea con el borde derecho del control */
  alignEnd?: boolean;
  /** Alto máximo en px, para paneles con más contenido que una lista de opciones */
  maxHeight?: number;
};

// Medidas en px de la lista flotante: alto máximo, separación del control y aire hasta el borde
const LIST_MAX_HEIGHT = 256;
const LIST_GAP = 4;
const LIST_MARGIN = 12;

/**
 * Coloca la lista de un desplegable en la capa superior del navegador: flota sobre fichas y popups
 * sin agrandarlos ni quedar recortada. `version` recoloca cuando cambia el tamaño del control.
 */
export function useFloatingList(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  listRef: RefObject<HTMLElement | null>,
  close: () => void,
  version: unknown,
  { alignEnd = false, maxHeight = LIST_MAX_HEIGHT }: FloatingListOptions = {},
) {
  useLayoutEffect(() => {
    const list = listRef.current;
    const anchor = anchorRef.current;
    if (!open || !list || !anchor) return;
    if (!list.matches(":popover-open")) list.showPopover();
    // Se pega al control y se abre hacia arriba cuando abajo no cabe
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - LIST_MARGIN;
      const above = rect.top - LIST_MARGIN;
      const upwards = below < maxHeight && above > below;
      if (alignEnd) {
        const maxLeft = window.innerWidth - list.offsetWidth - LIST_MARGIN;
        list.style.left = `${Math.max(LIST_MARGIN, Math.min(rect.right - list.offsetWidth, maxLeft))}px`;
      } else {
        list.style.left = `${rect.left}px`;
        list.style.width = `${rect.width}px`;
      }
      list.style.maxHeight = `${Math.min(maxHeight, upwards ? above : below)}px`;
      list.style.top = upwards ? "auto" : `${rect.bottom + LIST_GAP}px`;
      list.style.bottom = upwards ? `${window.innerHeight - rect.top + LIST_GAP}px` : "auto";
    };
    place();
    const closeOutside = (event: PointerEvent) => {
      if (!anchor.contains(event.target as Node)) close();
    };
    // Con captura se entera también del desplazamiento interno de la ficha
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.addEventListener("pointerdown", closeOutside);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("pointerdown", closeOutside);
      // Hay quien deja la lista montada y solo cambia `open`: hay que sacarla de la capa superior
      if (list.isConnected && list.matches(":popover-open")) list.hidePopover();
    };
  }, [open, anchorRef, listRef, close, version, alignEnd, maxHeight]);
}
