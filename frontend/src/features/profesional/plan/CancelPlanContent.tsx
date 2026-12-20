"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PLAN_PERKS, type Perk } from "@/features/planes/plan-perks";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { PendingApprovalNotice } from "@/features/profesional/layout/PendingApprovalNotice";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { CheckoutBackLink, CheckoutMessage } from "@/features/profesional/plan/CheckoutMessage";
import { profesionalPanelService } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate } from "@/lib/format-date";
import { toastService } from "@/lib/toast.service";

const cardClass = "rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-6";
const buttonClass = "flex min-h-12 flex-1 items-center justify-center rounded-md px-4 text-center text-body-md font-semibold disabled:opacity-50";

type PaidTier = Exclude<keyof Perk["values"], "basico">;

/** Ventajas que hoy funcionan con ese plan y que Básico no tiene o recorta (la galería). */
function lostPerks(tier: PaidTier) {
  return PLAN_PERKS.filter(
    (perk) => (perk.values.basico === false || perk.labelKey === "perkGallery") && perk.values[tier] !== false && perk.values[tier] !== "soon",
  );
}

/** "¿Seguro que quieres dejar de pagar?": fecha, despacho que se conserva y lo que se pierde. */
export function CancelPlanContent() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const { resumen, failed, refresh } = useProfesionalResumen();
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!resumen) {
    return <p className={`text-body-md ${failed ? "text-error" : "text-on-surface-variant"}`}>{failed ? t.loadError : t.loading}</p>;
  }

  if (!resumen.lawyer.verified) return (
      <PendingApprovalNotice>
        <CheckoutBackLink />
      </PendingApprovalNotice>
    );

  const tier = normalizePlanTier(resumen.plan?.name);
  if (!resumen.planChangeEnabled || !resumen.subscription || (tier !== "profesional" && tier !== "premium")) {
    return <CheckoutMessage icon="info" text={tier === "basico" ? t.cancelAlreadyFree : t.paymentUnavailable} />;
  }

  const planName = dictionary.plans.items.find((item) => item.id === tier)?.name ?? "";
  const { downgradeAt, periodEnd } = resumen.subscription;
  const date = formatDate(downgradeAt ?? periodEnd, locale);
  const fill = (text: string) => text.replace("{plan}", planName).replace("{date}", date);

  if (downgradeAt) return <CheckoutMessage icon="event" text={fill(t.cancelScheduled)} />;

  const offices = resumen.firms.filter((firm) => firm.isOwner && !firm.locked && !firm.deactivated);
  // Sin elección del usuario queda marcado el primero
  const keepId = chosenId ?? offices[0]?.id ?? null;
  const lockedCount = Math.max(offices.length - 1, 0);

  const confirm = async (event: FormEvent) => {
    event.preventDefault();
    if (keepId === null) return;
    setSaving(true);
    try {
      await profesionalPanelService.scheduleDowngrade(keepId);
      await refresh();
    } catch {
      toastService.error(t.genericError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={confirm} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="font-display-lg text-headline-md text-on-surface">{fill(t.cancelTitle)}</h1>
          <p className="text-body-md text-on-surface-variant">{t.cancelSubtitle}</p>
        </div>
        <p className="flex items-start gap-2 rounded-lg border border-secondary/35 bg-secondary-container/30 px-4 py-3 text-body-md text-on-secondary-container">
          <MaterialIcon name="event" className="shrink-0 text-lg" />
          {fill(t.cancelUntil)}
        </p>

        <p className="flex items-start gap-2 text-body-md text-on-surface-variant">
          <MaterialIcon name="group" className="shrink-0 text-lg" />
          {t.cancelTeamNote}
        </p>

        <fieldset className={`${cardClass} flex flex-col gap-3`}>
          <legend className="sr-only">{t.cancelChooseTitle}</legend>
          <h2 aria-hidden className="font-display-lg text-headline-sm text-on-surface">{t.cancelChooseTitle}</h2>
          <p className="text-body-md text-on-surface-variant">{t.cancelChooseHint}</p>
          {offices.map((office) => {
            const kept = office.id === keepId;
            return (
              <label
                key={office.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${kept ? "border-secondary" : "border-outline-variant bg-surface-container-low opacity-70"}`}
              >
                <input type="radio" name="keep" checked={kept} onChange={() => setChosenId(office.id)} className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-body-md font-semibold text-on-surface">{office.name}</span>
                  <span className="block text-sm text-on-surface-variant">{[office.city, office.province].filter(Boolean).join(", ")}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-label-caps uppercase text-on-surface-variant">
                  <MaterialIcon name={kept ? "check_circle" : "lock"} className="text-base" />
                  {kept ? t.cancelKeeps : t.cancelWillLock}
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>

      <aside className={`${cardClass} flex flex-col gap-4`}>
        <p className="text-label-caps uppercase text-on-surface-variant">{t.cancelLoses}</p>
        <ul className="flex flex-col gap-2 border-b border-outline-variant/60 pb-4 text-body-md text-on-surface">
          {lockedCount > 0 ? (
            <li className="flex items-start gap-2 font-semibold">
              <MaterialIcon name="lock" className="shrink-0 text-lg text-error" />
              {t.cancelLockedCount.replace("{count}", String(lockedCount))}
            </li>
          ) : null}
          {lostPerks(tier).map((perk) => (
            <li key={perk.labelKey} className="flex items-start gap-2">
              <MaterialIcon name="cancel" className="shrink-0 text-lg text-error" />
              {t[perk.labelKey]}
            </li>
          ))}
        </ul>

        <label className="flex items-start gap-2 text-body-md text-on-surface">
          <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 size-4 shrink-0" />
          {t.cancelAccept}
        </label>

        {/* Quedarse es la acción principal; la baja exige marcar la casilla */}
        <div className="flex flex-col gap-2">
          <Link href="/profesional/dashboard" className={`${buttonClass} bg-primary-container text-on-primary`}>
            {t.cancelKeepPlan}
          </Link>
          <button type="submit" disabled={!accepted || saving || keepId === null} className={`${buttonClass} border border-error text-error`}>
            {saving ? t.cancelProcessing : t.cancelConfirm}
          </button>
        </div>
      </aside>
    </form>
  );
}
