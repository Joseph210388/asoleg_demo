"use client";

import { useEffect, useRef, useState } from "react";
import { DROPDOWN_MESSAGE_CLASS, DROPDOWN_OPTION_CLASS, DROPDOWN_SEARCH_CLASS, DROPDOWN_TRIGGER_SIZE } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SlidingLevels } from "@/components/ui/SlidingLevels";
import { useI18n } from "@/i18n/I18nProvider";
import { belongsTo, getOptionsBatch, matchOptions, renderableOptions } from "./filter-options";
import type { DataTableFilter, DataTableFilterOption, DataTableOptionsLoader } from "./types";
import { useAsyncOptions } from "./use-async-options";

export type FilterValues = Record<string, readonly string[]>;

type TableFiltersProps<T> = {
  filters: readonly DataTableFilter<T>[];
  values: FilterValues;
  onChange: (values: FilterValues) => void;
};

function parentValues<T>(filter: DataTableFilter<T>, values: FilterValues) {
  return (filter.dependsOn && values[filter.dependsOn]) || NO_VALUES;
}

const NO_VALUES: readonly string[] = [];

/** Distancia en px al final de la lista a la que ya se pide la siguiente tanda. */
const LOAD_MORE_MARGIN = 48;

const rowClass =
  `${DROPDOWN_OPTION_CLASS} text-on-surface outline-none transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary`;

type OptionsViewProps = {
  /** Ya acotadas por la búsqueda y en el orden en que se pintan. */
  options: readonly DataTableFilterOption[];
  selected: readonly string[];
  onToggle: (option: DataTableFilterOption) => void;
  query: string;
  onSearch: (query: string) => void;
  onEndReached: () => void;
  searchable?: boolean;
  loading?: boolean;
  onRetry?: () => void;
};

/** Buscador, opciones y avisos de un filtro, vengan de memoria o del servidor. */
function OptionsView({ options, selected, onToggle, query, onSearch, onEndReached, searchable = true, loading = false, onRetry }: OptionsViewProps) {
  const t = useI18n().dictionary.admin.table;
  const listRef = useRef<HTMLUListElement>(null);

  const search = (value: string) => {
    onSearch(value);
    listRef.current?.scrollTo({ top: 0 });
  };
  const loadMoreAtEnd = (list: HTMLElement) => {
    if (list.scrollTop + list.clientHeight >= list.scrollHeight - LOAD_MORE_MARGIN) onEndReached();
  };
  const emptyMessage = searchable ? t.filterNoResults : t.noOptions;

  return (
    <div className="flex flex-col gap-1">
      {searchable ? (
        <div className="px-1">
          <input
            type="search"
            value={query}
            onChange={(event) => search(event.target.value)}
            placeholder={t.filterSearch}
            aria-label={t.filterSearch}
            className={DROPDOWN_SEARCH_CLASS}
          />
        </div>
      ) : null}
      {options.length > 0 ? (
        <ul
          ref={listRef}
          aria-busy={loading}
          onScroll={(event) => loadMoreAtEnd(event.currentTarget)}
          className="max-h-[min(42vh,16rem)] overflow-y-auto overscroll-contain"
        >
          {options.map((option) => (
            <li key={option.value}>
              <label className={`${DROPDOWN_OPTION_CLASS} cursor-pointer text-on-surface hover:bg-surface-container`}>
                <input type="checkbox" checked={selected.includes(option.value)} onChange={() => onToggle(option)} className="size-4 shrink-0" />
                {option.label}
              </label>
            </li>
          ))}
        </ul>
      ) : null}
      {onRetry ? (
        <div role="alert">
          <p className={`${DROPDOWN_MESSAGE_CLASS} text-error`}>{t.filterError}</p>
          <button type="button" onClick={onRetry} className={`${rowClass} font-semibold`}>
            <MaterialIcon name="refresh" className="text-lg text-on-surface-variant" />
            {t.filterRetry}
          </button>
        </div>
      ) : loading || options.length === 0 ? (
        <p role="status" className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>
          {loading ? t.filterLoading : emptyMessage}
        </p>
      ) : null}
    </div>
  );
}

type OptionsListProps = Pick<OptionsViewProps, "selected" | "onToggle">;

/** Opciones que ya están en memoria: se pintan por tandas. */
function StaticOptionsList({ options, selected, onToggle }: OptionsListProps & { options: readonly DataTableFilterOption[] }) {
  const [batch] = useState(getOptionsBatch);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(batch);
  const matching = matchOptions(options, query);

  return (
    <OptionsView
      options={renderableOptions(matching, selected, limit)}
      selected={selected}
      onToggle={onToggle}
      searchable={options.length > 0}
      query={query}
      onSearch={(value) => {
        setQuery(value);
        setLimit(batch);
      }}
      onEndReached={() => {
        if (limit < matching.length) setLimit(limit + batch);
      }}
    />
  );
}

type AsyncOptionsListProps = OptionsListProps & {
  load: DataTableOptionsLoader;
  parents: readonly string[];
  /** Opciones marcadas, aunque su página no se haya cargado. */
  marked: readonly DataTableFilterOption[];
};

/** Opciones que llegan por páginas de una fuente asíncrona. */
function AsyncOptionsList({ load, parents, marked, selected, onToggle }: AsyncOptionsListProps) {
  const [batch] = useState(getOptionsBatch);
  const [query, setQuery] = useState("");
  const { options, loading, failed, loadMore, retry } = useAsyncOptions(load, parents, query, batch);
  const loaded = new Set(options.map((option) => option.value));
  const unloaded = matchOptions(marked.filter((option) => !loaded.has(option.value)), query);

  return (
    <OptionsView
      // Las marcadas sin cargar van detrás del límite, que es lo que renderableOptions sube arriba
      options={renderableOptions([...options, ...unloaded], selected, options.length)}
      selected={selected}
      onToggle={onToggle}
      query={query}
      onSearch={setQuery}
      onEndReached={loadMore}
      loading={loading}
      onRetry={failed ? retry : undefined}
    />
  );
}

/** Un solo desplegable: en el primer nivel los filtros y, con un empuje, las opciones del elegido. */
export function TableFilters<T>({ filters, values, onChange }: TableFiltersProps<T>) {
  const t = useI18n().dictionary.admin.table;
  const [open, setOpen] = useState(false);
  const [nested, setNested] = useState(false);
  // Se conserva al volver atrás: el segundo nivel debe seguir pintado mientras sale de escena
  const [sectionId, setSectionId] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const sectionButtons = useRef(new Map<string, HTMLButtonElement>());
  const wasNested = useRef(false);
  // Con fuentes asíncronas la lista cargada va y viene: lo marcado se recuerda aparte para pintarlo y saber de qué grupo es
  const [picked, setPicked] = useState<Record<string, readonly DataTableFilterOption[]>>({});
  const count = Object.values(values).reduce((total, selected) => total + selected.length, 0);
  const section = filters.find((filter) => filter.id === sectionId);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      setNested(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    // Escape retrocede primero de las opciones a la lista de filtros y después cierra
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Se corta aquí: la misma pulsación no debe cerrar un diálogo que contenga la tabla ni vaciar el buscador
      event.stopPropagation();
      event.preventDefault();
      if (nested) return setNested(false);
      close();
      // El panel se desmonta con el foco dentro: se devuelve al botón que lo abrió
      trigger.current?.focus();
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, nested]);

  // Al cambiar de nivel el botón pulsado queda inerte: el foco pasa al nivel nuevo, sin que el navegador desplace el carril
  useEffect(() => {
    if (nested === wasNested.current) return;
    wasNested.current = nested;
    const target = nested ? backButton.current : sectionButtons.current.get(sectionId ?? "");
    target?.focus({ preventScroll: true });
  }, [nested, sectionId]);

  const openSection = (id: string) => {
    setSectionId(id);
    setNested(true);
  };
  const toggleOpen = () => {
    setOpen(!open);
    setNested(false);
  };

  const markedOptions = (filter: DataTableFilter<T>, selected: readonly string[]) =>
    (filter.options ?? picked[filter.id] ?? []).filter((option) => selected.includes(option.value));

  const toggle = (id: string, option: DataTableFilterOption) => {
    const current = values[id] ?? [];
    const removing = current.includes(option.value);
    if (!removing) setPicked({ ...picked, [id]: [...(picked[id] ?? []).filter((item) => item.value !== option.value), option] });
    const next: Record<string, readonly string[]> = {
      ...values,
      [id]: removing ? current.filter((item) => item !== option.value) : [...current, option.value],
    };
    // Al cambiar la provincia se desmarcan las poblaciones que ya no pertenecen a ninguna de las marcadas
    for (const child of filters.filter((filter) => filter.dependsOn === id)) {
      const parents = parentValues(child, next);
      next[child.id] = markedOptions(child, next[child.id] ?? [])
        .filter((item) => belongsTo(item, parents))
        .map((item) => item.value);
    }
    onChange(next);
  };

  const renderOptions = (filter: DataTableFilter<T>) => {
    const selected = values[filter.id] ?? [];
    const parents = parentValues(filter, values);
    const shared = { selected, onToggle: (option: DataTableFilterOption) => toggle(filter.id, option) };
    // key: cada filtro, y cada combinación del filtro padre, estrena buscador y primera tanda
    const key = JSON.stringify([filter.id, parents]);
    return filter.loadOptions ? (
      <AsyncOptionsList key={key} {...shared} load={filter.loadOptions} parents={parents} marked={markedOptions(filter, selected)} />
    ) : (
      <StaticOptionsList key={key} {...shared} options={filter.options.filter((option) => belongsTo(option, parents))} />
    );
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className={`${DROPDOWN_TRIGGER_SIZE} inline-flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 font-medium text-on-surface shadow-[0_4px_16px_rgba(13,28,50,0.04)]`}
      >
        <MaterialIcon name="filter_list" className="text-lg" />
        {t.filters}
        {count > 0 ? <span className="rounded-full bg-primary-container px-2 py-0.5 text-body-sm text-on-primary">{count}</span> : null}
        <MaterialIcon name={open ? "expand_less" : "expand_more"} className="text-lg" />
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-30 mt-2 w-[min(15rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-xl">
          <SlidingLevels
            fitHeight
            nested={nested}
            levelClassName="p-1"
            first={
              <div className="max-h-[min(60vh,18rem)] overflow-y-auto overscroll-contain">
                {filters.map((filter) => {
                  const selected = values[filter.id] ?? [];
                  return (
                    <button
                      key={filter.id}
                      ref={(element) => {
                        if (element) sectionButtons.current.set(filter.id, element);
                        else sectionButtons.current.delete(filter.id);
                      }}
                      type="button"
                      onClick={() => openSection(filter.id)}
                      className={`${rowClass} justify-between font-semibold`}
                    >
                      <span>
                        {filter.label}
                        {selected.length > 0 ? <span className="ml-1 text-primary-container">({selected.length})</span> : null}
                      </span>
                      <MaterialIcon name="chevron_right" className="text-lg text-on-surface-variant" />
                    </button>
                  );
                })}
              </div>
            }
            second={
              section ? (
                <div className="flex flex-col gap-1">
                  <button ref={backButton} type="button" onClick={() => setNested(false)} className={`${rowClass} font-semibold`}>
                    <MaterialIcon name="arrow_back" className="text-lg text-on-surface-variant" />
                    {section.label}
                  </button>
                  {renderOptions(section)}
                </div>
              ) : null
            }
          />
        </div>
      ) : null}
    </div>
  );
}
