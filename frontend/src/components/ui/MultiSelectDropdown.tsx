"use client";

import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";
import { DROPDOWN_MESSAGE_CLASS, DROPDOWN_OPTION_CLASS, DROPDOWN_SEARCH_CLASS } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useFloatingList } from "@/components/ui/use-floating-list";
import { useI18n } from "@/i18n/I18nProvider";
import { normalizeText } from "@/lib/normalize-text";

/** A partir de cuántas opciones compensa ofrecer un buscador. */
const SEARCH_THRESHOLD = 8;

type MultiSelectDropdownProps<Id extends string | number> = {
  options: { id: Id; label: string }[];
  selected: readonly Id[];
  onToggle: (id: Id) => void;
  disabled?: boolean;
  /** Texto cuando no hay nada elegido */
  placeholder: string;
  /** Nombre accesible del control */
  label: string;
};

/** Desplegable de selección múltiple: lo elegido se ve cerrado y las opciones solo al abrir. */
export function MultiSelectDropdown<Id extends string | number>({ options, selected, onToggle, disabled = false, placeholder, label }: MultiSelectDropdownProps<Id>) {
  const t = useI18n().dictionary.admin.table;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const needle = normalizeText(query);
  const matching = needle ? options.filter((option) => normalizeText(option.label).includes(needle)) : options;
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const chosen = options.filter((option) => selected.includes(option.id));

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);
  // Se recoloca al marcar (el botón puede crecer) y al buscar (la lista cambia de alto)
  useFloatingList(open, containerRef, listRef, close, `${selected.join()}|${query}`);

  // Escape cierra solo la lista, no la ficha que la contiene
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    // Sin esto, el Escape dentro del buscador solo lo vaciaría
    event.preventDefault();
    close();
    // La lista se desmonta con el foco dentro: se devuelve a quien la abrió
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        disabled={disabled}
        aria-expanded={open}
        aria-controls={listId}
        // El aria-label sustituye al contenido: sin lo elegido, un lector de pantalla no lo oiría
        aria-label={chosen.length > 0 ? `${label}: ${chosen.map((option) => option.label).join(", ")}` : label}
        className="flex min-h-12 w-full items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-left font-normal normal-case tracking-normal focus:outline-none focus:ring-2 focus:ring-primary-container disabled:opacity-60"
      >
        <span className="flex min-w-0 flex-1 flex-wrap gap-2">
          {chosen.length > 0 ? (
            chosen.map((option) => (
              <span key={option.id} className="rounded-md bg-surface-container px-2.5 py-1 text-sm text-on-surface">
                {option.label}
              </span>
            ))
          ) : (
            <span className="text-body-md text-on-surface-variant">{placeholder}</span>
          )}
        </span>
        <MaterialIcon name={open ? "expand_less" : "expand_more"} className="shrink-0 text-on-surface-variant" />
      </button>

      {open && !disabled ? (
        <div ref={listRef} id={listId} popover="manual" role="group" aria-label={label} className="fixed inset-auto m-0 overflow-y-auto overscroll-contain rounded-lg border border-outline-variant bg-surface-container-lowest p-1 font-normal normal-case tracking-normal shadow-md">
          {options.length > SEARCH_THRESHOLD ? (
            <div className="mb-1">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                // Intro en el buscador no debe enviar el formulario que contiene el desplegable
                onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                placeholder={t.filterSearch}
                aria-label={t.filterSearch}
                className={DROPDOWN_SEARCH_CLASS}
              />
            </div>
          ) : null}
          {matching.length === 0 ? (
            <p role="status" className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>{t.filterNoResults}</p>
          ) : null}
          {matching.map((option) => (
            <label key={option.id} className={`${DROPDOWN_OPTION_CLASS} cursor-pointer text-on-surface hover:bg-surface-container`}>
              <input type="checkbox" className="size-4 shrink-0 accent-primary" checked={selected.includes(option.id)} onChange={() => onToggle(option.id)} />
              {option.label}
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
