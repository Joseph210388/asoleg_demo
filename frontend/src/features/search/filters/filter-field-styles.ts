import { DROPDOWN_OPTION_CLASS } from "@/components/ui/dropdown-styles";

/** Campo de filtro: misma altura, borde y fondo en autocomplete y selects. */
export const FILTER_FIELD_CLASS =
  "flex min-h-11 w-full items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface transition-colors";

export const FILTER_FIELD_OPEN_CLASS = "border-primary";

export const FILTER_LISTBOX_CLASS =
  "absolute top-full left-0 right-0 z-1100 mt-1 max-h-64 min-h-10 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container-lowest p-1 text-left shadow-lg";

/** Desplegable alineado a la derecha (p. ej. selector de idioma en navbar). */
export const FILTER_LISTBOX_END_CLASS =
  "absolute top-full right-0 z-1100 mt-1 min-w-[10rem] max-h-64 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container-lowest p-1 text-left shadow-lg";

export function filterOptionClass(isActive: boolean, isSelected: boolean): string {
  return `${DROPDOWN_OPTION_CLASS} text-on-surface transition-colors hover:bg-surface-container-low ${
    isActive || isSelected ? "bg-surface-container-low" : ""
  }`;
}
