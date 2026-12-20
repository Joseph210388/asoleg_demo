"use client";

import type { FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PLAN_PERKS, type Perk } from "@/features/planes/plan-perks";
import { formatAmount, splitVat, type BillingCycle } from "@/features/planes/plans.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";
import { useFormComplete } from "@/lib/use-form-complete";

type OrderSummaryProps = {
  tier: keyof Perk["values"];
  billing: BillingCycle;
  price: number;
};

/** Qué se está contratando y cuánto cuesta, con el IVA ya incluido en el precio. */
export function OrderSummary({ tier, billing, price }: OrderSummaryProps) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const texts = dictionary.plans;
  const planName = texts.items.find((item) => item.id === tier)?.name ?? "";
  const { base, vat } = splitVat(price);
  // Solo lo que ya funciona: lo anunciado como "próximamente" no se cobra
  const included = PLAN_PERKS.filter((perk) => perk.values[tier] !== false && perk.values[tier] !== "soon");
  const money = (amount: number) => `${formatAmount(amount, locale)} €`;
  const { formRef, complete } = useFormComplete();

  const applyCode = (event: FormEvent) => {
    event.preventDefault();
    toastService.error(t.promoUnavailable);
  };

  return (
    <aside className="flex flex-col gap-4 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm sm:p-6">
      <p className="text-label-caps uppercase text-on-surface-variant">{t.paymentSummary}</p>
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant/60 pb-4">
        <h2 className="font-display-lg text-headline-sm text-on-surface">
          Plan {planName} · {billing === "yearly" ? texts.yearly : texts.monthly}
        </h2>
        {tier === "profesional" ? (
          <span className="shrink-0 rounded-full bg-secondary-container px-3 py-1 text-label-caps uppercase text-on-secondary-container">{t.paymentPopular}</span>
        ) : null}
      </div>

      <ul className="flex flex-col gap-2 border-b border-outline-variant/60 pb-4 text-body-md text-on-surface">
        {included.map((perk) => (
          <li key={perk.labelKey} className="flex items-start gap-2">
            <MaterialIcon name="check_circle" className="shrink-0 text-lg text-secondary" />
            {t[perk.labelKey]}
          </li>
        ))}
      </ul>

      <form ref={formRef} onSubmit={applyCode} className="flex flex-col gap-1.5 border-b border-outline-variant/60 pb-4">
        <label htmlFor="promo-code" className="text-label-caps uppercase text-on-surface-variant">{t.promoLabel}</label>
        <div className="flex gap-2">
          <input id="promo-code" className="min-h-11 min-w-0 flex-1 rounded-md border border-outline-variant bg-surface-container-lowest px-3 text-body-md" autoComplete="off" placeholder="ASOLEG2027" required />
          <button type="submit" disabled={!complete} className="min-h-11 rounded-md border border-secondary px-4 text-body-md font-semibold text-secondary disabled:opacity-50">{t.promoApply}</button>
        </div>
      </form>

      <dl className="grid grid-cols-[1fr_auto] items-baseline gap-y-2 text-body-md text-on-surface-variant">
        <dt>{t.paymentSubtotal}</dt>
        <dd className="text-right text-on-surface">{money(base)}</dd>
        <dt>{t.paymentVat}</dt>
        <dd className="text-right text-on-surface">{money(vat)}</dd>
        <dt className="border-t border-outline-variant/60 pt-3 font-semibold text-on-surface">{t.paymentTotal}</dt>
        <dd className="border-t border-outline-variant/60 pt-3 text-right">
          <span className="font-display-lg text-headline-sm text-on-surface">{money(price)}</span>
          <span> {billing === "yearly" ? t.upgradePerYear : texts.perMonth}</span>
        </dd>
      </dl>

      <p className="rounded-lg bg-surface-container px-3 py-3 text-sm text-on-surface-variant">{t.paymentRenewal}</p>
    </aside>
  );
}
