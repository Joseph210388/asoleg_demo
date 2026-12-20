"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PopupHeader } from "@/components/ui/PopupHeader";
import { normalizePlanTier, type PlanTier } from "@/features/planes/plan-tier";
import { formatLimit, formatPrice, usePublicPlans, type BillingCycle } from "@/features/planes/plans.service";
import { BillingToggle } from "@/features/profesional/plan/BillingToggle";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { NewTermsNotice } from "@/features/profesional/plan/NewTermsNotice";
import { PerkList } from "@/features/profesional/plan/PerkList";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

/** Planes que el abogado contrata solo; Enterprise lo registra el equipo. */
const SELF_SERVICE: PlanTier[] = ["basico", "profesional", "premium"];

const actionClass = "flex min-h-11 w-full items-center justify-center rounded-lg px-4 text-center text-body-md font-semibold";

export function PlanDialog({ currentPlan, onClose }: { currentPlan: string; onClose: () => void }) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const texts = dictionary.plans;
  const router = useRouter();
  const { plans, failed } = usePublicPlans();
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const current = normalizePlanTier(currentPlan);
  const own = useProfesionalResumen().resumen?.plan;

  useLockBodyScroll(true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const select = (tier: PlanTier) => {
    onClose();
    // Volver a Básico es dejar de pagar: tiene su propia confirmación
    router.push(tier === "basico" ? "/profesional/cancelar-plan" : `/profesional/pago?plan=${tier}&billing=${billing}`);
  };

  return (
    <div className="fixed inset-0 z-600 flex items-end justify-center bg-on-surface/40 sm:items-center sm:p-6" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profesional-plan-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-surface-container-lowest shadow-[0_20px_56px_rgba(13,28,50,0.16)] sm:rounded-2xl"
      >
        <PopupHeader title={t.upgradeTitle} titleId="profesional-plan-title" icon="workspace_premium" onClose={onClose} closeLabel={dictionary.common.close} />

        <div className="flex min-h-0 flex-col items-center gap-5 overflow-y-auto p-4 sm:p-6">
          <BillingToggle value={billing} onChange={setBilling} labels={{ group: texts.billingLabel, monthly: texts.monthly, yearly: texts.yearly }} />

          {!plans ? (
            <p className={`text-body-md ${failed ? "text-error" : "text-on-surface-variant"}`}>{failed ? t.loadError : t.loading}</p>
          ) : (
            <ul className="grid w-full grid-cols-1 gap-3 md:grid-cols-3">
              {SELF_SERVICE.map((tier) => {
                const plan = plans[tier];
                if (!plan) return null;
                const isCurrent = tier === current;
                const price = billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
                return (
                  <li key={tier} className={`flex flex-col gap-3 rounded-xl border p-4 ${isCurrent ? "border-secondary" : "border-outline-variant"}`}>
                    <h3 className="font-display-lg text-headline-sm text-on-surface">{texts.items.find((item) => item.id === tier)?.name}</h3>
                    <p className="text-body-lg font-semibold text-on-surface">
                      {price === 0 ? texts.free : `${formatPrice(price, locale)} €`}
                      {price > 0 ? <span className="text-body-md font-normal text-on-surface-variant">{billing === "yearly" ? t.upgradePerYear : texts.perMonth}</span> : null}
                    </p>
                    {isCurrent && own?.price ? (
                      // Su precio se fijó al contratar y puede no coincidir con la tarifa de arriba
                      <p className="text-body-md font-semibold text-secondary">
                        {t.yourPrice.replace("{price}", `${formatPrice(own.price, locale)} €${own.billingCycle === "yearly" ? t.upgradePerYear : texts.perMonth}`)}
                      </p>
                    ) : null}
                    <p className="text-body-md text-on-surface-variant">{t[`upgradeFor_${tier}`]}</p>
                    <ul className="flex flex-col gap-1 text-body-md font-semibold text-on-surface">
                      <li>{t.upgradeOffices.replace("{count}", formatLimit((isCurrent && own ? own : plan).maxOffices, texts.unlimited))}</li>
                      <li>{t.upgradeLawyers.replace("{count}", formatLimit((isCurrent && own ? own : plan).maxLawyers, texts.unlimited))}</li>
                    </ul>
                    <div className="flex-1">
                      <PerkList tier={tier as "basico" | "profesional" | "premium"} />
                    </div>
                    {isCurrent ? <NewTermsNotice /> : null}
                    {isCurrent ? (
                      <p className={`${actionClass} bg-surface-container text-on-surface-variant`}>{t.upgradeCurrent}</p>
                    ) : (
                      <button type="button" onClick={() => select(tier)} className={`${actionClass} ${tier === "basico" ? "border border-outline-variant text-on-surface hover:bg-surface-container" : "bg-primary-container text-on-primary"}`}>
                        {tier === "basico" ? t.upgradeStop : t.upgradeChoose}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="text-center text-body-md text-on-surface-variant">
            {t.upgradeEnterprise}{" "}
            <Link href="/soporte" className="font-semibold text-primary underline">
              {t.upgradeContact}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
