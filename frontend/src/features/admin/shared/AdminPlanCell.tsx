"use client";

import { PlanInsignia } from "@/components/ui/PlanInsigniaIcon";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { useI18n } from "@/i18n/I18nProvider";

/** Plan en las tablas del admin: etiqueta de color si es de pago, texto si es el básico. */
export function AdminPlanCell({ plan }: { plan: string | null | undefined }) {
  const { dictionary } = useI18n();
  const tier = plan ? normalizePlanTier(plan) : null;

  if (!tier) return "—";
  if (tier === "basico") return dictionary.plans.items.find((item) => item.id === tier)?.name ?? plan;
  // El admin necesita el nombre del plan, no el reclamo «Destacado» que ve el público
  return <PlanInsignia tier={tier} label={dictionary.plans.items.find((item) => item.id === tier)?.name} />;
}
