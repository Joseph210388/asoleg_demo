"use client";

import type { DragEventHandler, HTMLAttributes, ReactNode } from "react";

type DataTableHeaderCellProps = {
  columnId: string;
  className: string;
  children: ReactNode;
  /** Solo en columnas que se pueden arrastrar a otra posición. */
  reorder?: {
    onDragStart: () => void;
    onDrop: () => void;
  };
  /** Solo en columnas cuyo ancho se puede cambiar. */
  resize?: {
    label: string;
    width?: number;
    handlers: HTMLAttributes<HTMLSpanElement>;
  };
};

const allowDrop: DragEventHandler = (event) => event.preventDefault();

/** Cabecera de una columna, con arrastre para reordenar y asa en el borde derecho para el ancho. */
export function DataTableHeaderCell({ columnId, className, children, reorder, resize }: DataTableHeaderCellProps) {
  return (
    <th
      scope="col"
      data-column-id={columnId}
      data-resizable={resize ? "" : undefined}
      className={className}
      onDragOver={reorder ? allowDrop : undefined}
      onDrop={
        reorder
          ? (event) => {
              event.preventDefault();
              reorder.onDrop();
            }
          : undefined
      }
    >
      {reorder ? (
        // El arrastre vive en el rótulo y no en el th: así no compite con el asa de ancho
        <div
          draggable
          onDragStart={(event) => {
            // Firefox no inicia el arrastre si no viaja ningún dato
            event.dataTransfer.setData("text/plain", columnId);
            event.dataTransfer.effectAllowed = "move";
            reorder.onDragStart();
          }}
          className="cursor-grab active:cursor-grabbing"
        >
          {children}
        </div>
      ) : (
        children
      )}
      {resize ? (
        <span
          role="separator"
          aria-orientation="vertical"
          aria-label={resize.label}
          aria-valuenow={resize.width}
          tabIndex={0}
          {...resize.handlers}
          className="group/handle absolute inset-y-0 right-0 flex w-3 cursor-col-resize touch-none justify-end outline-none pointer-coarse:w-6"
        >
          <span aria-hidden className="w-0.5 transition-colors group-hover/handle:bg-white/60 group-focus-visible/handle:bg-white" />
        </span>
      ) : null}
    </th>
  );
}
