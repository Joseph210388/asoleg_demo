"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DROPDOWN_ICON_BUTTON_SIZE, DROPDOWN_MESSAGE_CLASS, DROPDOWN_OPTION_CLASS } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { filterOptionClass } from "@/features/search/filters/filter-field-styles";
import { useI18n } from "@/i18n/I18nProvider";
import type { BufeteMapMarker } from "@/models/bufete.model";

export type FavoritosAppliedFilters = {
  categories: string[];
  provinces: string[];
  localities: string[];
};

export type FilterField = "category" | "province" | "locality";

type FavoritosFiltersBarProps = {
  markers: BufeteMapMarker[];
  applied: FavoritosAppliedFilters;
  onApply: (filters: FavoritosAppliedFilters) => void;
  onClear: () => void;
  onClearField: (field: FilterField) => void;
  sortControls?: React.ReactNode;
  /** Superpuesto sobre el mapa: sin ordenar y menú con z-index alto */
  overlay?: boolean;
};

function buildProvinces(markers: BufeteMapMarker[], locale: string): string[] {
  const values = new Set<string>();
  for (const marker of markers) {
    if (marker.provincia?.trim()) values.add(marker.provincia.trim());
  }
  return Array.from(values).sort((a, b) => a.localeCompare(b, locale));
}

function buildLocalities(markers: BufeteMapMarker[], locale: string): string[] {
  const values = new Set<string>();
  for (const marker of markers) {
    if (marker.ciudad?.trim()) values.add(marker.ciudad.trim());
  }
  return Array.from(values).sort((a, b) => a.localeCompare(b, locale));
}

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

type FilterCheckboxListProps = {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  emptyLabel: string;
};

function FilterCheckboxList({
  options,
  selected,
  onToggle,
  emptyLabel,
}: FilterCheckboxListProps) {
  if (options.length === 0) {
    return <p className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>{emptyLabel}</p>;
  }

  return (
    <ul className="max-h-64 overflow-y-auto p-1" role="group">
      {options.map((option) => {
        const checked = selected.includes(option);
        return (
          <li key={option}>
            <label
              className={`${DROPDOWN_OPTION_CLASS} cursor-pointer transition-colors hover:bg-surface-container-low ${
                checked ? "bg-surface-container-low/80" : ""
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(option)}
                className="size-4 shrink-0 rounded border-outline-variant accent-primary"
              />
              <span className="min-w-0 flex-1 text-on-surface">{option}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export function FavoritosFiltersBar({
  markers,
  applied,
  onApply,
  onClear,
  onClearField,
  sortControls,
  overlay = false,
}: FavoritosFiltersBarProps) {
  const { locale, dictionary } = useI18n();
  const { favorites: t, common } = dictionary;
  const menuRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeField, setActiveField] = useState<FilterField | null>(null);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const provinces = useMemo(
    () => buildProvinces(markers, locale),
    [markers, locale],
  );
  const localities = useMemo(
    () => buildLocalities(markers, locale),
    [markers, locale],
  );

  useEffect(() => {
    const base = getPublicApiBase();
    if (!base) {
      setCategoriesLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`${base}/categorias?lang=${locale}`);
        if (!res.ok) return;
        const data = (await res.json()) as { nombre: string }[];
        if (!cancelled) {
          setAllCategories(
            data
              .map((item) => item.nombre.trim())
              .filter(Boolean)
              .sort((a, b) => a.localeCompare(b, locale)),
          );
        }
      } catch {
        if (!cancelled) setAllCategories([]);
      } finally {
        if (!cancelled) setCategoriesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const activeCount =
    applied.categories.length + applied.provinces.length + applied.localities.length;
  const hasActiveFilters = activeCount > 0;

  const closeMenu = () => {
    setMenuOpen(false);
    setActiveField(null);
  };

  const toggleFilter = (field: FilterField, value: string) => {
    if (field === "category") {
      onApply({ ...applied, categories: toggleValue(applied.categories, value) });
    }
    if (field === "province") {
      onApply({ ...applied, provinces: toggleValue(applied.provinces, value) });
    }
    if (field === "locality") {
      onApply({ ...applied, localities: toggleValue(applied.localities, value) });
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      closeMenu();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [menuOpen]);

  const filterOptions: { id: FilterField; label: string; icon: string }[] = [
    { id: "category", label: t.filterCategory, icon: "gavel" },
    { id: "province", label: t.filterProvince, icon: "map" },
    { id: "locality", label: t.filterLocality, icon: "location_on" },
  ];

  const activeFieldLabel =
    activeField === "category"
      ? t.filterCategory
      : activeField === "province"
        ? t.filterProvince
        : activeField === "locality"
          ? t.filterLocality
          : "";

  const activeOptions =
    activeField === "category"
      ? allCategories
      : activeField === "province"
        ? provinces
        : activeField === "locality"
          ? localities
          : [];

  const activeSelected =
    activeField === "category"
      ? applied.categories
      : activeField === "province"
        ? applied.provinces
        : activeField === "locality"
          ? applied.localities
          : [];

  const groupedChips = useMemo(() => {
    const chips: {
      field: FilterField;
      label: string;
      displayValue: string;
      multiple: boolean;
    }[] = [];

    const pushGroup = (field: FilterField, label: string, values: string[]) => {
      if (values.length === 0) return;
      chips.push({
        field,
        label,
        displayValue: values.length > 1 ? t.filterSeveral : values[0]!,
        multiple: values.length > 1,
      });
    };

    pushGroup("category", t.filterCategory, applied.categories);
    pushGroup("province", t.filterProvince, applied.provinces);
    pushGroup("locality", t.filterLocality, applied.localities);
    return chips;
  }, [applied, t.filterCategory, t.filterLocality, t.filterProvince, t.filterSeveral]);

  return (
    <div className="w-full">
      {/* En móvil el orden va arriba y los filtros debajo (column-reverse); desde sm vuelve la fila original */}
      <div
        className={`flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center ${
          sortControls ? "sm:justify-between" : ""
        }`}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <div ref={menuRef} className={`relative shrink-0 ${overlay ? "z-600" : ""}`}>
            <button
              type="button"
              onClick={() => {
                if (menuOpen) closeMenu();
                else setMenuOpen(true);
              }}
              aria-expanded={menuOpen}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 py-2 text-body-sm font-medium transition-colors ${
                menuOpen
                  ? "border-primary bg-primary-container/10 text-primary"
                  : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <MaterialIcon name="tune" className="text-lg" />
              {t.filtersButton}
              {activeCount > 0 ? (
                <span className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary-container px-1.5 text-body-sm font-semibold text-on-primary">
                  {activeCount}
                </span>
              ) : null}
              <MaterialIcon
                name="expand_more"
                className={`text-lg transition-transform ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {menuOpen ? (
              <div
                className={`absolute top-full left-0 mt-2 w-[min(100vw-2rem,15rem)] ${
                  overlay ? "z-600" : "z-30"
                }`}
              >
                {!activeField ? (
                  <ul
                    className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-1 shadow-lg"
                    role="menu"
                  >
                    {filterOptions.map((option) => (
                      <li key={option.id} role="none">
                        <button
                          type="button"
                          role="menuitem"
                          className={filterOptionClass(false, false)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => setActiveField(option.id)}
                        >
                          <MaterialIcon name={option.icon} className="text-lg text-outline" />
                          {option.label}
                          <MaterialIcon
                            name="chevron_right"
                            className="ml-auto text-lg text-outline"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg">
                    <div className="flex items-center gap-2 border-b border-outline-variant/40 p-1">
                      <button
                        type="button"
                        onClick={() => setActiveField(null)}
                        className={`${DROPDOWN_ICON_BUTTON_SIZE} inline-flex shrink-0 items-center justify-center rounded-md text-primary transition-colors hover:bg-surface-container-low`}
                        aria-label={t.backToFilterMenu}
                      >
                        <MaterialIcon name="arrow_back" className="text-lg leading-none" />
                      </button>
                      <h3 className="min-w-0 flex-1 truncate text-body-sm font-medium text-on-surface">
                        {activeFieldLabel}
                      </h3>
                    </div>
                    {activeField === "category" && categoriesLoading ? (
                      <p className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>
                        {common.loading}
                      </p>
                    ) : activeField ? (
                      <FilterCheckboxList
                        options={activeOptions}
                        selected={activeSelected}
                        onToggle={(value) => toggleFilter(activeField, value)}
                        emptyLabel={t.noFilterOptions}
                      />
                    ) : null}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-error"
              aria-label={t.clearFilters}
            >
              <MaterialIcon name="delete_outline" className="text-xl" />
            </button>
          ) : null}

          {groupedChips.map((chip) => (
            <span
              key={chip.field}
              className="inline-flex max-w-full shrink-0 items-center gap-0.5 rounded-full border border-outline-variant bg-surface-container-low py-0.5 pr-1 pl-2.5 text-body-sm text-on-surface"
            >
              <span className={chip.multiple ? "" : "whitespace-nowrap"}>
                <span className="font-medium">{chip.label}:</span> {chip.displayValue}
              </span>
              <button
                type="button"
                onClick={() => onClearField(chip.field)}
                className="shrink-0 rounded-full p-0.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                aria-label={`${t.removeFilter} ${chip.label}`}
              >
                <MaterialIcon name="close" className="text-sm" />
              </button>
            </span>
          ))}
        </div>

        {sortControls ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{sortControls}</div>
        ) : null}
      </div>
    </div>
  );
}
