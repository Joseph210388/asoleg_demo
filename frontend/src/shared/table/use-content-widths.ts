"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

function innerWidth(cell: HTMLElement): number {
  // Con elemento se mide su caja: un rango incluiría también el panel de columnas cuando está abierto
  // En una cabecera manda su título, que puede ir dentro del rótulo arrastrable
  const child = cell.querySelector("[data-column-title]") ?? cell.firstElementChild;
  if (child instanceof HTMLElement) return child.offsetWidth;
  const range = document.createRange();
  range.selectNodeContents(cell);
  return range.getBoundingClientRect().width;
}

export function contentWidth(cell: HTMLElement): number {
  const style = getComputedStyle(cell);
  const extra = [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth];
  return Math.ceil(extra.reduce((sum, value) => sum + (parseFloat(value) || 0), innerWidth(cell)));
}

/**
 * Ancho que pide el contenido de unas columnas. Se mide en cada pintado y nunca se guarda: depende de las filas,
 * de los botones y del idioma del momento. Con `cellSelector` en `th` se mide solo el título.
 */
export function useContentWidths(
  ref: RefObject<HTMLTableElement | null>,
  ids: readonly string[],
  active: boolean,
  cellSelector = "",
) {
  const [widths, setWidths] = useState<Record<string, number>>({});
  useLayoutEffect(() => {
    const table = ref.current;
    if (!active || !table) return;
    const measured = Object.fromEntries(
      ids.map((id) => {
        const cells = table.querySelectorAll<HTMLElement>(`${cellSelector}[data-column-id="${CSS.escape(id)}"]`);
        return [id, Math.max(0, ...Array.from(cells, contentWidth))];
      }),
    );
    // `ids` es nuevo en cada pintado, así que se vuelve a medir siempre; esta comparación corta el bucle
    setWidths((current) => (ids.every((id) => current[id] === measured[id]) ? current : measured));
  }, [ref, ids, active, cellSelector]);
  return widths;
}
