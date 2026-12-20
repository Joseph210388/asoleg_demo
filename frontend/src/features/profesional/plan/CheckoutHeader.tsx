"use client";

import Link from "next/link";
import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { PlanDialog } from "@/features/profesional/plan/PlanDialog";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { getInitials } from "@/lib/get-initials";

/** Cabecera de las pantallas de plan: volver al panel, cambiar de plan y quién está pagando. */
export function CheckoutHeader({ title }: { title: string }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { resumen } = useProfesionalResumen();
  const [planOpen, setPlanOpen] = useState(false);

  const currentPlan = resumen?.lawyer.verified && resumen.planChangeEnabled ? resumen.plan?.name : undefined;

  return (
    <header className="flex items-center justify-between gap-3 border-b border-outline-variant/60 bg-surface-container-lowest px-4 py-3 sm:px-8">
      <nav aria-label={title} className="flex min-w-0 items-center gap-2 text-body-md">
        <Link href="/profesional/dashboard" aria-label={t.paymentBack} className="flex size-11 shrink-0 items-center justify-center text-on-surface-variant hover:text-on-surface">
          <MaterialIcon name="arrow_back" className="text-xl" />
        </Link>
        {currentPlan ? (
          <button type="button" onClick={() => setPlanOpen(true)} className="min-h-11 text-on-surface-variant hover:text-on-surface">
            {t.paymentBreadcrumbPlans}
          </button>
        ) : (
          <span className="text-on-surface-variant">{t.paymentBreadcrumbPlans}</span>
        )}
        <span aria-hidden className="text-outline-variant">/</span>
        <span className="truncate font-semibold text-on-surface">{title}</span>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        {resumen?.lawyer.verified ? (
          <p className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-label-caps uppercase sm:flex ${verifiedToneClass}`}>
            <MaterialIcon name="verified" className="text-base" />
            {t.paymentVerified}
          </p>
        ) : null}
        <span aria-hidden className="flex size-10 items-center justify-center rounded-lg border border-outline-variant text-sm font-semibold text-primary">
          {getInitials(resumen?.lawyer.fullName ?? "")}
        </span>
      </div>

      {planOpen && currentPlan ? <PlanDialog currentPlan={currentPlan} onClose={() => setPlanOpen(false)} /> : null}
    </header>
  );
}
