import { loadProvinceOptions, loadTownOptions } from "@/features/locations/regions";
import { normalizePlanTier, PLAN_TIERS } from "@/features/planes/plan-tier";
import type { Dictionary } from "@/i18n/dictionaries/types";
import type { DataTableFilter } from "@/shared/table";

type Text = string | null | undefined;

/** Provincia y población con el catálogo completo, no solo lo que hay en la tabla; la población depende de la provincia. */
export function locationFilters<T>(
  labels: { province: string; city?: string },
  province: (row: T) => Text,
  city?: (row: T) => Text,
): DataTableFilter<T>[] {
  const filters: DataTableFilter<T>[] = [
    { id: "provincia", label: labels.province, loadOptions: loadProvinceOptions, getValue: (row) => province(row) ?? "" },
  ];
  if (city && labels.city) {
    filters.push({
      id: "poblacion",
      label: labels.city,
      dependsOn: "provincia",
      loadOptions: loadTownOptions,
      getValue: (row) => city(row) ?? "",
    });
  }
  return filters;
}

/** Filtro de plan; una fila puede tener varios (el propio y el de un despacho en el que está invitada). */
export function planFilter<T>(dictionary: Dictionary, plans: (row: T) => Text[]): DataTableFilter<T> {
  return {
    id: "plan",
    label: dictionary.admin.table.plan,
    options: PLAN_TIERS.map((tier) => ({ value: tier, label: dictionary.plans.items.find((item) => item.id === tier)?.name ?? tier })),
    getValue: (row) => plans(row).map((plan) => (plan ? (normalizePlanTier(plan) ?? "") : "")),
  };
}
