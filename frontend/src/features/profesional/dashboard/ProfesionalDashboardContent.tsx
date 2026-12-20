"use client";

import Link from "next/link";
import { useState } from "react";
import { getBufeteDetailPath } from "@/features/bufetes/bufete-routes";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { FirmStatsPanel } from "@/features/profesional/dashboard/stats/FirmStatsPanel";
import { StatsTeaser } from "@/features/profesional/dashboard/stats/StatsTeaser";
import { DashboardFirmKpis } from "@/features/profesional/dashboard/DashboardFirmKpis";
import { ScheduledDowngradeNotice } from "@/features/profesional/dashboard/ScheduledDowngradeNotice";
import { PlanDialog } from "@/features/profesional/plan/PlanDialog";
import { InvitationsNotice } from "@/features/profesional/despacho/InvitationsNotice";
import { FirmLogoImage } from "@/features/profesional/despacho/FirmLogoImage";
import { LockedFirmCard } from "@/features/profesional/despacho/LockedFirmCard";
import { PendingApprovalNotice } from "@/features/profesional/layout/PendingApprovalNotice";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { PROFESIONAL_FIRM_HREF } from "@/features/profesional/layout/profesional-panel-sections";
import type { ProfesionalFirm } from "@/features/profesional/services/profesional-panel.service";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";

const buttonClass = "inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-body-md font-semibold";

type FirmCardProps = {
  firm: ProfesionalFirm;
  approved: boolean;
  /** Datos del plan que se repiten al pie de cada tarjeta */
  stats: { label: string; value: string }[];
};

/** Tarjeta de un despacho: identidad, estado, plan y accesos (bloqueados sin aprobación). */
function FirmCard({ firm, approved, stats }: FirmCardProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const lockedClass = `${buttonClass} cursor-not-allowed border border-outline-variant text-on-surface-variant/60`;

  // La etiqueta habla del despacho, que se verifica aparte del abogado
  const verified = approved && firm.verified;
  const statusLabel = !approved ? t.pendingVerification : firm.verified ? t.verifiedLabel : t.firmUnverified;

  return (
    <article className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <span aria-hidden className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container font-display-lg text-headline-sm text-on-surface">
          <FirmLogoImage firm={firm} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display-lg text-headline-sm text-on-surface">{firm.name}</h2>
          <p className="text-body-md text-on-surface-variant">{[firm.city, firm.province].filter(Boolean).join(", ")}</p>
        </div>
        <p
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
            verified ? verifiedToneClass : "bg-amber-50 text-amber-800"
          }`}
        >
          <MaterialIcon name={verified ? "verified" : "schedule"} className="text-base" />
          {statusLabel}
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-4 border-t border-outline-variant/60 pt-5 md:flex-row md:items-center md:justify-between">
        <dl className="flex flex-wrap gap-x-8 gap-y-3 text-body-md">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-on-surface-variant">{stat.label}</dt>
              <dd className="font-semibold text-on-surface">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-3 sm:flex-row">
          {approved ? (
            <>
              {firm.deactivated ? null : (
                <Link href={getBufeteDetailPath(firm.ref)} target="_blank" rel="noopener noreferrer" className={`${buttonClass} gap-2 border border-outline-variant text-on-surface hover:bg-surface-container`}>
                  {t.openFirm}
                  <MaterialIcon name="open_in_new" className="text-lg" />
                  <span className="sr-only">{t.opensInNewTab}</span>
                </Link>
              )}
              <Link href={`${PROFESIONAL_FIRM_HREF}/${firm.id}`} className={`${buttonClass} bg-primary-container text-on-primary`}>
                {firm.isOwner || firm.isFounder ? t.quickFirm : t.viewFirm}
              </Link>
            </>
          ) : (
            <>
              <button type="button" disabled title={t.navLockedHint} className={lockedClass}>
                {t.openFirm}
              </button>
              <button type="button" disabled title={t.navLockedHint} className={lockedClass}>
                {t.quickFirm}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/** Inicio del portal: estado de la cuenta, plan contratado y despachos. */
export function ProfesionalDashboardContent() {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { resumen, failed } = useProfesionalResumen();
  const [planOpen, setPlanOpen] = useState(false);

  if (!resumen) {
    return failed ? (
      <p className="text-body-md text-error">{t.loadError}</p>
    ) : (
      <p className="text-body-md text-on-surface-variant">{t.loading}</p>
    );
  }

  const { plan, lawyer, firms, firmCount, subscription } = resumen;
  const planName = dictionary.plans.items.find((item) => item.id === normalizePlanTier(plan?.name))?.name ?? "—";
  const openPlans = resumen.planChangeEnabled && lawyer.verified && plan ? () => setPlanOpen(true) : undefined;
  const maxOffices = plan?.maxOffices ?? 0;
  const officesLabel =
    maxOffices === -1 ? t.planOfficesUnlimited : t.firmsUsed.replace("{used}", String(firmCount)).replace("{max}", String(maxOffices));
  const stats = [
    { label: t.planLabel, value: planName },
    { label: t.firmsCount, value: officesLabel },
    { label: t.onlineChat, value: plan?.onlineChat ? t.onlineChatYes : t.onlineChatNo },
  ];

  // En un despacho ajeno el plan propio no pinta nada
  const guestStats = [{ label: t.yourRole, value: t.roleGuest }];

  // Las estadísticas son del titular: a un invitado no se le enseñan ni se le venden
  const ownsFirm = lawyer.verified && firms.some((firm) => firm.isOwner);
  const freePlan = normalizePlanTier(plan?.name) === "basico";

  return (
    <>
      {lawyer.verified ? null : <PendingApprovalNotice />}

      {subscription?.downgradeAt ? <ScheduledDowngradeNotice planName={planName} date={subscription.downgradeAt} /> : null}

      <InvitationsNotice />

      {lawyer.verified && firms.length > 0 ? <DashboardFirmKpis /> : null}

      {ownsFirm && plan && !freePlan ? <FirmStatsPanel /> : null}

      {ownsFirm && !freePlan && firms.length > 0 ? <SectionTitle>{t.statsFirmsTitle}</SectionTitle> : null}

      {firms.length === 0 ? (
        <p className="text-body-md text-on-surface-variant">{t.noFirms}</p>
      ) : (
        firms.map((firm) =>
          firm.locked || firm.suspended ? (
            <LockedFirmCard key={firm.id} firm={firm} onUpgrade={openPlans} />
          ) : (
            <FirmCard key={firm.id} firm={firm} approved={lawyer.verified} stats={firm.isOwner || firm.isFounder ? stats : guestStats} />
          ),
        )
      )}

      {ownsFirm && freePlan && openPlans ? <StatsTeaser onUpgrade={openPlans} /> : null}

      {planOpen && plan ? <PlanDialog currentPlan={plan.name} onClose={() => setPlanOpen(false)} /> : null}
    </>
  );
}
