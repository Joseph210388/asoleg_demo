"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";
import {
  isPaidPlanTier,
  PLAN_INSIGNIA_CONFIG,
  type PlanTier,
} from "@/features/planes/plan-tier";

type PlanInsigniaProps = {
  tier: PlanTier | null | undefined;
  className?: string;
  /** Sustituye al texto público del plan. */
  label?: string;
};

/**
 * Etiqueta del plan de pago («Destacado», «Premium», «Enterprise»), siempre con su texto.
 * No usa estrellas ni el icono de verificado, para no confundirse con valoraciones ni con la verificación.
 */
export function PlanInsignia({ tier, className = "", label }: PlanInsigniaProps) {
  const { dictionary } = useI18n();

  if (!tier || !isPaidPlanTier(tier)) return null;

  const { icon, surfaceClassName } = PLAN_INSIGNIA_CONFIG[tier];

  return (
    <span className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 font-body-md text-xs font-medium leading-tight tracking-normal ${surfaceClassName} ${className}`}>
      <MaterialIcon name={icon} className="shrink-0 text-sm" />
      {label ?? dictionary.plans.planBadges[tier]}
    </span>
  );
}
