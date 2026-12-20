"use client";

import { Reorder } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { DROPDOWN_ROW_HEIGHT, DROPDOWN_TRIGGER_SIZE } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useFloatingList } from "@/components/ui/use-floating-list";
import { useI18n } from "@/i18n/I18nProvider";
import { ColumnsMenuItem } from "./ColumnsMenuItem";
import { moveColumn, toggleHidden } from "./column-preferences";

type ColumnsMenuProps = {
  /** Columnas de datos en su orden actual, incluidas las ocultas. */
  columns: { id: string; label: string; locked?: boolean }[];
  hidden: readonly string[];
  onOrderChange: (order: string[]) => void;
  onHiddenChange: (hidden: string[]) => void;
  onReset: () => void;
};

const itemButtonClass =
  `flex ${DROPDOWN_ROW_HEIGHT} items-center rounded-lg text-body-sm outline-none transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent`;

/** Botón de la barra de la tabla, a juego con el de filtros, con el panel para mostrar, ocultar y ordenar columnas. */
export function ColumnsMenu({ columns, hidden, onOrderChange, onHiddenChange, onReset }: ColumnsMenuProps) {
  const t = useI18n().dictionary.admin.table;
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useFloatingList(open, anchorRef, panelRef, close, columns.length, { alignEnd: true, maxHeight: 352 });

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("button")?.focus();
    // En captura y cortando la propagación: Escape cierra solo este panel, no el diálogo que contenga la tabla
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      event.preventDefault();
      close();
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, [open, close]);

  const ids = columns.map((column) => column.id);
  const lockedIds = columns.filter((column) => column.locked).map((column) => column.id);
  // Con el teclado, en los extremos no hay destino y la pulsación se ignora
  const moveTo = (columnId: string, targetId: string | undefined) => {
    if (targetId) onOrderChange(moveColumn(ids, columnId, targetId));
  };

  return (
    <div
      ref={anchorRef}
      className="flex"
      onBlur={(event) => {
        // Salir con Tab cierra; un foco que se va a ninguna parte lo resuelve el clic fuera
        const next = event.relatedTarget as Node | null;
        if (next && !event.currentTarget.contains(next)) close();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className={`${DROPDOWN_TRIGGER_SIZE} inline-flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 font-medium text-on-surface shadow-[0_4px_16px_rgba(13,28,50,0.04)]`}
      >
        <MaterialIcon name="view_column" className="text-lg" />
        {t.columns}
        <MaterialIcon name={open ? "expand_less" : "expand_more"} className="text-lg" />
      </button>
      {open ? (
        <div
          ref={panelRef}
          id={id}
          role="group"
          aria-label={t.columns}
          popover="manual"
          className="right-auto m-0 w-60 max-w-[calc(100vw-1.5rem)] flex-col gap-1 overflow-y-auto overscroll-contain rounded-xl border border-outline-variant bg-surface-container-lowest p-1 text-left text-body-sm font-normal normal-case tracking-normal text-on-surface shadow-[0_8px_28px_rgba(13,28,50,0.12)] [&:popover-open]:flex"
        >
          <button type="button" onClick={onReset} className={`${itemButtonClass} shrink-0 justify-center gap-2 border border-primary-container/40 font-medium text-primary-container`}>
            <MaterialIcon name="restart_alt" className="text-lg" />
            {t.columnsReset}
          </button>
          <button type="button" aria-disabled={hidden.length === 0} onClick={() => onHiddenChange([])} className={`${itemButtonClass} shrink-0 gap-2 px-2.5 font-medium text-primary-container`}>
            <MaterialIcon name="visibility" className="text-lg" />
            {t.columnsShowAll}
          </button>
          <Reorder.Group as="ul" axis="y" values={ids} onReorder={onOrderChange} className="border-t border-outline-variant/70 pt-1">
            {columns.map((column, index) => {
              const visible = !hidden.includes(column.id);
              const lastVisible = visible && hidden.length === columns.length - 1;
              return (
                <ColumnsMenuItem
                  key={column.id}
                  id={column.id}
                  label={column.label}
                  visible={visible}
                  fixedVisible={Boolean(column.locked) || lastVisible}
                  title={lastVisible ? t.columnsLastVisible : undefined}
                  buttonClassName={itemButtonClass}
                  onToggle={() => onHiddenChange(toggleHidden(ids, hidden, column.id, lockedIds))}
                  onStep={(step) => moveTo(column.id, ids[index + step])}
                />
              );
            })}
          </Reorder.Group>
        </div>
      ) : null}
    </div>
  );
}
