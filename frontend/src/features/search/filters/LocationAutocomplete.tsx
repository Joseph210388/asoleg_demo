"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { DROPDOWN_MESSAGE_CLASS, DROPDOWN_OPTION_CLASS } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  getCurrentPosition,
  getLocalityLabel,
  resolveLocalityFromCoords,
  searchLocalities,
  withGeolocation,
} from "@/features/search/services/localidades.service";
import { LocalitySuggestionItem } from "@/features/search/filters/LocalitySuggestionItem";
import type { SpainLocality } from "@/models/localidad.model";
import { useI18n } from "@/i18n/I18nProvider";

type LocationAutocompleteProps = {
  value: SpainLocality | null;
  onChange: (locality: SpainLocality | null) => void;
  onQueryChange?: (query: string) => void;
  required?: boolean;
  error?: string | null;
  /** inline = buscador del hero sin etiqueta visible */
  variant?: "default" | "inline";
  /** Enter dispara búsqueda en lugar de elegir del desplegable. */
  enterBehavior?: "select" | "submit";
  /** Recibe la opción marcada con las flechas, si la hay */
  onEnterPress?: (picked?: SpainLocality) => void;
  /** Solo provincias españolas (catálogo fijo ~52). */
  scope?: "provinces" | "full";
  /** Abrir mapa en modo navegación libre (sin círculo de zona). */
  onBrowseMap?: () => void;
  /** Oculta «Tu ubicación» / navegar por mapa (formularios de alta). */
  hideQuickActions?: boolean;
  className?: string;
};

export function LocationAutocomplete({
  value,
  onChange,
  onQueryChange,
  required = false,
  error = null,
  variant = "default",
  enterBehavior = "select",
  onEnterPress,
  scope = "full",
  onBrowseMap,
  hideQuickActions = false,
  className = "",
}: LocationAutocompleteProps) {
  const { locale, dictionary } = useI18n();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [suggestions, setSuggestions] = useState<SpainLocality[]>([]);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const queryTrimmed = query.trim();
  // Sin texto: solo acciones rápidas (ubicación GPS + navegar por mapa)
  const showQuickActions = open && !queryTrimmed && !hideQuickActions;
  const showBrowseMap = showQuickActions && Boolean(onBrowseMap);
  const quickActionCount = showQuickActions ? (showBrowseMap ? 2 : 1) : 0;
  const listLength = quickActionCount + suggestions.length;

  const typeLabels = {
    province: dictionary.search.localityTypeProvince,
    municipality: dictionary.search.localityTypeMunicipality,
    zone: dictionary.search.localityTypeZone,
    community: dictionary.search.localityTypeCommunity,
  };

  useEffect(() => {
    if (value) {
      setQuery(
        value.isCurrentLocation
          ? dictionary.search.currentLocation
          : getLocalityLabel(value, locale),
      );
    }
  }, [value, locale, dictionary.search.currentLocation]);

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

  useEffect(() => {
    if (!open) return;

    // Vacío: no listar provincias; solo las acciones rápidas
    if (!queryTrimmed) {
      setSuggestions([]);
      setLoading(false);
      setActiveIndex(0);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        try {
          const results = await searchLocalities(
            queryTrimmed,
            locale,
            14,
            scope === "provinces" ? "provinces" : undefined,
          );
          if (!cancelled) {
            setSuggestions(results);
            setActiveIndex(0);
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [queryTrimmed, locale, open, scope]);

  useEffect(() => {
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, suggestions, showQuickActions, showBrowseMap]);

  const selectLocality = (locality: SpainLocality) => {
    onChange(locality);
    setQuery(
      locality.isCurrentLocation
        ? dictionary.search.currentLocation
        : getLocalityLabel(locality, locale),
    );
    setGeoError(null);
    setOpen(false);
  };

  const selectCurrentLocation = useCallback(async () => {
    setGeoLoading(true);
    setGeoError(null);
    try {
      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;
      const locality = await resolveLocalityFromCoords(latitude, longitude, locale);
      if (!locality) {
        setGeoError(dictionary.search.geolocationError);
        return;
      }
      selectLocality(withGeolocation(locality, latitude, longitude));
    } catch {
      setGeoError(dictionary.search.geolocationDenied);
    } finally {
      setGeoLoading(false);
    }
  }, [
    dictionary.search.geolocationDenied,
    dictionary.search.geolocationError,
    locale,
  ]);

  const selectBrowseMap = () => {
    setOpen(false);
    setGeoError(null);
    onBrowseMap?.();
  };

  const clearQuery = () => {
    setQuery("");
    onQueryChange?.("");
    onChange(null);
    setGeoError(null);
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const selectByIndex = (index: number) => {
    if (showQuickActions) {
      if (index === 0) {
        void selectCurrentLocation();
        return;
      }
      if (showBrowseMap && index === 1) {
        selectBrowseMap();
        return;
      }
    }
    const localityIndex = index - quickActionCount;
    const locality = suggestions[localityIndex];
    if (locality) selectLocality(locality);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`.trim()}>
      {variant === "default" ? (
        <label className="mb-2 block font-body-md text-body-md font-medium text-on-surface">
          {dictionary.search.locationFilter}
          {required ? <span className="text-error"> *</span> : null}
        </label>
      ) : (
        <span className="sr-only">{dictionary.search.locationFilter}</span>
      )}
      <div
        className={
          variant === "inline"
            ? `flex w-full items-center rounded-lg border border-transparent bg-surface-container-low px-4 py-4 transition-all focus-within:border-primary-container focus-within:bg-surface-container-lowest ${
                error || geoError ? "border-error" : ""
              }`
            : `flex min-h-11 items-center gap-2 rounded-lg border bg-surface-container-lowest px-3 py-2 ${
                error || geoError ? "border-error" : "border-outline-variant"
              }`
        }
      >
        <MaterialIcon name="location_on" className="mr-3 shrink-0 text-outline" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-required={required}
          aria-describedby={error || geoError ? `${listId}-error` : undefined}
          value={query}
          placeholder={dictionary.search.locationPlaceholder}
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            onQueryChange?.(nextQuery);
            onChange(null);
            setGeoError(null);
            setOpen(true);
            setActiveIndex(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
              setOpen(true);
              return;
            }
            if (event.key === "Enter" && enterBehavior === "submit") {
              event.preventDefault();
              const picked =
                open && activeIndex > 0 ? suggestions[activeIndex - quickActionCount] : undefined;
              if (picked) selectLocality(picked);
              setOpen(false);
              onEnterPress?.(picked);
              return;
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, Math.max(listLength - 1, 0)));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
            }
            if (event.key === "Enter" && listLength > 0) {
              event.preventDefault();
              selectByIndex(activeIndex);
            }
            if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          className="w-full min-w-0 border-none bg-transparent p-0 font-body-md text-on-surface outline-none placeholder:text-outline"
        />
        {loading || geoLoading ? (
          <MaterialIcon name="progress_activity" className="shrink-0 animate-spin text-outline" />
        ) : null}
        {query ? (
          <button
            type="button"
            aria-label={dictionary.search.clearLocation}
            className="shrink-0 text-outline hover:text-on-surface"
            onMouseDown={(event) => event.preventDefault()}
            onClick={clearQuery}
          >
            <MaterialIcon name="close" className="text-lg" />
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${listId}-error`} role="alert" className="mt-2 text-xs text-error">{error}</p>
      ) : geoError ? (
        <p id={`${listId}-error`} role="alert" className="mt-2 text-xs text-error">{geoError}</p>
      ) : null}
      {open && listLength > 0 ? (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          className="absolute top-full left-0 right-0 z-1100 mt-1 max-h-72 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container-lowest p-1 text-left shadow-lg"
        >
          {showQuickActions ? (
            <li role="option" aria-selected={activeIndex === 0} className="border-b border-outline-variant/40">
              <button
                ref={(element) => {
                  optionRefs.current[0] = element;
                }}
                type="button"
                className={`${DROPDOWN_OPTION_CLASS} transition-colors hover:bg-surface-container-low ${
                  activeIndex === 0 ? "bg-surface-container-low" : ""
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(0)}
                onClick={() => void selectCurrentLocation()}
              >
                <MaterialIcon
                  name="my_location"
                  className="shrink-0 text-lg text-primary-container"
                />
                <span className="flex min-w-0 flex-col items-start">
                  <span className="text-body-sm font-medium text-on-surface">
                    {dictionary.search.currentLocation}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {dictionary.search.currentLocationHint}
                  </span>
                </span>
              </button>
            </li>
          ) : null}
          {showBrowseMap ? (
            <li role="option" aria-selected={activeIndex === 1}>
              <button
                ref={(element) => {
                  optionRefs.current[1] = element;
                }}
                type="button"
                className={`${DROPDOWN_OPTION_CLASS} transition-colors hover:bg-surface-container-low ${
                  activeIndex === 1 ? "bg-surface-container-low" : ""
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(1)}
                onClick={selectBrowseMap}
              >
                <MaterialIcon name="map" className="shrink-0 text-lg text-primary-container" />
                <span className="flex min-w-0 flex-col items-start">
                  <span className="text-body-sm font-medium text-on-surface">
                    {dictionary.search.browseViaMap}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {dictionary.search.browseViaMapHint}
                  </span>
                </span>
              </button>
            </li>
          ) : null}
          {suggestions.map((item, index) => {
            const optionIndex = quickActionCount + index;
            return (
              <li key={item.id} role="option" aria-selected={optionIndex === activeIndex}>
                <LocalitySuggestionItem
                  item={item}
                  locale={locale}
                  query={query}
                  active={optionIndex === activeIndex}
                  typeLabels={typeLabels}
                  onSelect={() => selectLocality(item)}
                  onMouseEnter={() => setActiveIndex(optionIndex)}
                  buttonRef={(element) => {
                    optionRefs.current[optionIndex] = element;
                  }}
                />
              </li>
            );
          })}
        </ul>
      ) : null}
      {open && !loading && suggestions.length === 0 && queryTrimmed ? (
        <p className={`${DROPDOWN_MESSAGE_CLASS} absolute top-full left-0 right-0 z-1100 mt-1 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface-variant shadow-lg`}>
          {dictionary.search.noLocalities}
        </p>
      ) : null}
    </div>
  );
}

export { getLocalitySearchValue } from "@/features/search/services/localidades.service";
