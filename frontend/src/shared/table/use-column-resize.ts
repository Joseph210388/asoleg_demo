"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { clampColumnWidth } from "./column-preferences";
import { contentWidth } from "./use-content-widths";

type Widths = Record<string, number>;

const KEYBOARD_STEP = 16;

/** Ancho real de las columnas redimensionables (acciones y foto se ajustan solas a su contenido): al pasar a `table-fixed` ninguna debe dar un salto. */
function measureColumns(handle: HTMLElement): Widths {
  const cells = handle.closest("tr")?.querySelectorAll<HTMLElement>("th[data-resizable]") ?? [];
  return Object.fromEntries(
    Array.from(cells, (cell) => [cell.dataset.columnId!, Math.round(cell.getBoundingClientRect().width)]),
  );
}

/** Cambio de ancho con puntero o con las flechas. Mientras se arrastra vive en memoria y se guarda al soltar. */
export function useColumnResize(saved: Widths, save: (widths: Widths) => void) {
  const [draft, setDraft] = useState<Widths | null>(null);
  const drag = useRef<{ id: string; startX: number; titleWidth: number; base: Widths; current: Widths } | null>(null);

  // Lo medido manda sobre lo guardado; lo guardado conserva el ancho de las columnas ahora ocultas
  const baseFor = (handle: HTMLElement) => ({ ...saved, ...measureColumns(handle) });
  // El tope inferior es el título: por debajo se partiría
  const titleWidthOf = (handle: HTMLElement) => contentWidth(handle.closest("th")!);
  const resized = (base: Widths, id: string, delta: number, titleWidth: number) => ({
    ...base,
    [id]: clampColumnWidth((base[id] ?? 0) + delta, titleWidth),
  });

  const finish = () => {
    if (!drag.current) return;
    const { current, base } = drag.current;
    drag.current = null;
    if (current !== base) save(current);
    setDraft(null);
  };

  const handleProps = (id: string) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      const base = baseFor(event.currentTarget);
      drag.current = { id, startX: event.clientX, titleWidth: titleWidthOf(event.currentTarget), base, current: base };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (drag.current?.id !== id) return;
      drag.current.current = resized(drag.current.base, id, event.clientX - drag.current.startX, drag.current.titleWidth);
      setDraft(drag.current.current);
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!direction) return;
      event.preventDefault();
      save(resized(baseFor(event.currentTarget), id, direction * KEYBOARD_STEP, titleWidthOf(event.currentTarget)));
    },
  });

  return { widths: draft ?? saved, handleProps };
}
