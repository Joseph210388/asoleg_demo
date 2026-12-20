/** Identificadores de plan usados en UI, i18n y comparativa. */
export type PlanTier = "basico" | "profesional" | "premium" | "enterprise";

export type PaidPlanTier = Exclude<PlanTier, "basico">;

export const PLAN_TIERS: readonly PlanTier[] = [
  "basico",
  "profesional",
  "premium",
  "enterprise",
];

export const PAID_PLAN_TIERS: readonly PaidPlanTier[] = [
  "profesional",
  "premium",
  "enterprise",
];

export function isPaidPlanTier(tier: PlanTier): tier is PaidPlanTier {
  return tier !== "basico";
}

/** Normaliza nombres de plan desde API o BD al slug de la UI. */
export function normalizePlanTier(value: string | null | undefined): PlanTier | null {
  if (!value) return null;

  const key = value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");

  const aliases: Record<string, PlanTier> = {
    basico: "basico",
    basic: "basico",
    profesional: "profesional",
    professional: "profesional",
    pro: "profesional",
    premium: "premium",
    enterprise: "enterprise",
  };

  return aliases[key] ?? null;
}

export const PLAN_INSIGNIA_CONFIG: Record<
  PaidPlanTier,
  { icon: string; surfaceClassName: string }
> = {
  profesional: {
    icon: "trending_up",
    surfaceClassName:
      "border-secondary/35 bg-secondary-container text-on-secondary-container",
  },
  premium: {
    icon: "workspace_premium",
    surfaceClassName:
      "border-primary-container/40 bg-primary-fixed/35 text-on-surface",
  },
  enterprise: {
    icon: "corporate_fare",
    surfaceClassName:
      "border-outline-variant bg-surface-container-high text-on-surface",
  },
};
