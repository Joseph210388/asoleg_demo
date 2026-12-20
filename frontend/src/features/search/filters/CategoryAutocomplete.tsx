"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DROPDOWN_MESSAGE_CLASS } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import {
  FILTER_FIELD_CLASS,
  FILTER_FIELD_OPEN_CLASS,
  FILTER_LISTBOX_CLASS,
  filterOptionClass,
} from "@/features/search/filters/filter-field-styles";
import { useI18n } from "@/i18n/I18nProvider";

export type CategoriaOption = {
  id: number;
  nombre: string;
};

type CategoryAutocompleteProps = {
  value: CategoriaOption | null;
  onChange: (category: CategoriaOption | null) => void;
  variant?: "default" | "inline" | "filter";
  className?: string;
};

export function CategoryAutocomplete({
  value,
  onChange,
  variant = "default",
  className = "",
}: CategoryAutocompleteProps) {
  const { locale, dictionary } = useI18n();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [options, setOptions] = useState<CategoriaOption[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const base = getPublicApiBase();
    if (!base) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`${base}/categorias?lang=${locale}`);
        if (!res.ok) return;
        const data = (await res.json()) as CategoriaOption[];
        if (!cancelled) setOptions(data);
      } catch {
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    if (value) setQuery(value.nombre);
    else setQuery("");
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const normalizedQuery = query.trim().toLowerCase();
  const suggestions = options.filter((item) =>
    !normalizedQuery ? true : item.nombre.toLowerCase().includes(normalizedQuery),
  ).slice(0, 12);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, suggestions]);

  const selectCategory = (category: CategoriaOption | null) => {
    onChange(category);
    setQuery(category?.nombre ?? "");
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`.trim()}>
      {variant === "default" ? (
        <label className="mb-2 block font-body-md text-body-md font-medium text-on-surface">
          {dictionary.search.categoryFilter}
        </label>
      ) : (
        <span className="sr-only">{dictionary.search.categoryFilter}</span>
      )}
      <div
        className={
          variant === "inline"
            ? "flex w-full items-center rounded-lg border border-transparent bg-surface-container-low px-4 py-4 transition-all focus-within:border-primary-container focus-within:bg-surface-container-lowest"
            : variant === "filter"
              ? `${FILTER_FIELD_CLASS} ${open ? FILTER_FIELD_OPEN_CLASS : ""} focus-within:border-primary`
              : "flex min-h-11 items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2"
        }
      >
        {variant !== "filter" ? (
          <MaterialIcon
            name={variant === "inline" ? "search" : "gavel"}
            className="mr-3 shrink-0 text-outline"
          />
        ) : null}
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          value={query}
          placeholder={
            loading ? dictionary.common.loading : dictionary.search.categoryPlaceholder
          }
          onChange={(event) => {
            setQuery(event.target.value);
            onChange(null);
            setOpen(true);
            setActiveIndex(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, suggestions.length));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            }
            if (event.key === "Enter") {
              event.preventDefault();
              if (activeIndex === 0) selectCategory(null);
              else selectCategory(suggestions[activeIndex - 1] ?? null);
            }
            if (event.key === "Escape") setOpen(false);
          }}
          className="w-full min-w-0 border-none bg-transparent p-0 font-body-md text-on-surface outline-none placeholder:text-outline"
        />
        {value ? (
          <button
            type="button"
            aria-label="Limpiar especialidad"
            className="shrink-0 text-outline hover:text-on-surface"
            onClick={() => selectCategory(null)}
          >
            <MaterialIcon name="close" className="text-lg" />
          </button>
        ) : null}
      </div>
      {open ? (
        <ul id={listId} role="listbox" className={FILTER_LISTBOX_CLASS}>
          <li role="option" aria-selected={activeIndex === 0}>
            <button
              ref={(element) => {
                optionRefs.current[0] = element;
              }}
              type="button"
              className={filterOptionClass(activeIndex === 0, !value)}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(0)}
              onClick={() => selectCategory(null)}
            >
              {dictionary.search.categoryPlaceholder}
            </button>
          </li>
          {loading ? (
            <li className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>
              {dictionary.common.loading}
            </li>
          ) : null}
          {suggestions.map((item, index) => (
            <li key={item.id} role="option" aria-selected={value?.id === item.id}>
              <button
                ref={(element) => {
                  optionRefs.current[index + 1] = element;
                }}
                type="button"
                className={filterOptionClass(
                  index + 1 === activeIndex,
                  value?.id === item.id,
                )}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index + 1)}
                onClick={() => selectCategory(item)}
              >
                {item.nombre}
              </button>
            </li>
          ))}
          {!loading && options.length === 0 ? (
            <li className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>
              {dictionary.search.loadError}
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
