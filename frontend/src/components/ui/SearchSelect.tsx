"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { DROPDOWN_MESSAGE_CLASS, DROPDOWN_OPTION_CLASS } from "@/components/ui/dropdown-styles";
import { FieldError } from "@/components/ui/FieldError";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useFloatingList } from "@/components/ui/use-floating-list";
import { useI18n } from "@/i18n/I18nProvider";
import { normalizeText } from "@/lib/normalize-text";

export type SearchOption = { value: string; label: string };

type SearchSelectProps = {
  value: string;
  options: SearchOption[];
  onChange: (value: string) => void;
  className: string;
  id?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** Error que viene de fuera; los del propio campo salen solos */
  error?: string | null;
  "aria-label"?: string;
};

/**
 * Desplegable con buscador: se escribe para filtrar, pero solo se puede quedar un valor de la lista.
 * Así un nombre mal escrito no llega nunca a guardarse.
 */
export function SearchSelect({ value, options, onChange, className, placeholder, disabled, error, ...rest }: SearchSelectProps) {
  const { dictionary } = useI18n();
  const { common } = dictionary;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = options.find((option) => option.value === value);
  const needle = normalizeText(query);
  const matches = needle ? options.filter((option) => normalizeText(option.label).includes(needle)) : options;

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);
  useFloatingList(open, anchorRef, listRef, close, matches.length);

  // Un valor antiguo que no está en la lista se enseña, pero el formulario pide corregirlo
  const invalid = Boolean(value) && options.length > 0 && !selected;
  useEffect(() => {
    inputRef.current?.setCustomValidity(invalid ? common.pickFromList : "");
  }, [common.pickFromList, invalid]);

  useEffect(() => {
    if (open) listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (option: SearchOption) => {
    onChange(option.value);
    close();
  };

  /** Al salir se acepta lo escrito si coincide con una opción; si se borró todo, queda vacío. */
  const leave = () => {
    if (!open) return;
    const exact = options.find((option) => normalizeText(option.label) === needle);
    if (exact) onChange(exact.value);
    close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (matches.length ? (index + step + matches.length) % matches.length : 0));
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (matches[active]) choose(matches[active]);
    } else if (event.key === "Escape" && open) {
      // Cierra solo la lista, no la ficha que la contiene
      event.stopPropagation();
      close();
    }
  };

  const openList = () => {
    if (disabled || open) return;
    setOpen(true);
    setActive(Math.max(0, options.findIndex((option) => option.value === value)));
  };

  return (
    // El mensaje va fuera del ancla: dentro descolocaría la flecha, centrada sobre el campo
    <div className="min-w-0">
    <div ref={anchorRef} className="relative min-w-0">
      <input
        {...rest}
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        disabled={disabled}
        value={open ? query : (selected?.label ?? value)}
        placeholder={open ? (selected?.label ?? placeholder) : placeholder}
        onFocus={openList}
        onClick={openList}
        onBlur={leave}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          const next = event.target.value;
          setOpen(true);
          setQuery(next);
          setActive(0);
          if (!next) onChange("");
        }}
        className={`${className} w-full pr-9`}
      />
      <MaterialIcon name={open ? "expand_less" : "expand_more"} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xl text-on-surface-variant" />
      {open ? (
        <div ref={listRef} id={listId} popover="manual" role="listbox" className="fixed inset-auto m-0 overflow-y-auto overscroll-contain rounded-lg border border-outline-variant bg-surface-container-lowest p-1 text-left shadow-md">
          {matches.map((option, index) => (
            // Botón: dentro de un <label> no devuelve el foco al campo al pulsarlo
            <button
              key={option.value}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={option.value === value}
              data-active={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              className={`${DROPDOWN_OPTION_CLASS} font-normal normal-case tracking-normal text-on-surface hover:bg-surface-container ${index === active ? "bg-surface-container" : ""}`}
            >
              {option.label}
            </button>
          ))}
          {matches.length === 0 ? <p className={`${DROPDOWN_MESSAGE_CLASS} font-normal normal-case tracking-normal text-on-surface-variant`}>{common.noResults}</p> : null}
        </div>
      ) : null}
    </div>
    <FieldError error={error} />
    </div>
  );
}
