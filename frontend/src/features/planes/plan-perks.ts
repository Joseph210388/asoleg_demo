import type { PlanTier } from "@/features/planes/plan-tier";

/**
 * Qué trae cada plan. "soon" = anunciado pero todavía sin construir: se enseña como
 * "Próximamente" para no vender algo que no existe.
 */
export type PerkValue = boolean | "soon" | { text: string };

export type Perk = {
  /** Clave del texto en dictionary.professional */
  labelKey: string;
  values: Record<Exclude<PlanTier, "enterprise">, PerkValue>;
};

const all = (value: PerkValue) => ({ basico: value, profesional: value, premium: value });
const paid = (value: PerkValue) => ({ basico: false, profesional: value, premium: value });

export const PLAN_PERKS: readonly Perk[] = [
  { labelKey: "perkVerified", values: all(true) },
  { labelKey: "perkContact", values: all(true) },
  { labelKey: "perkSearch", values: { basico: false, profesional: { text: "perkSearchHigh" }, premium: { text: "perkSearchTop" } } },
  { labelKey: "perkRecommended", values: paid(true) },
  { labelKey: "perkBadge", values: paid(true) },
  { labelKey: "perkTeam", values: paid(true) },
  { labelKey: "perkGallery", values: { basico: { text: "perkGalleryOne" }, profesional: { text: "perkGalleryFive" }, premium: { text: "perkGalleryFive" } } },
  { labelKey: "perkStats", values: paid("soon") },
  { labelKey: "perkLeads", values: { basico: false, profesional: false, premium: "soon" } },
  { labelKey: "perkChat", values: paid(true) },
];
