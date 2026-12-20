"use client";

import { useState } from "react";
import { FadeIn } from "@/components/motion/FadeIn";
import { useI18n } from "@/i18n/I18nProvider";
import { PlanComparisonTable } from "@/features/landing/planes/PlanComparisonTable";
import { formatLimit, formatPrice, usePublicPlans, type BillingCycle } from "@/features/planes/plans.service";

/** Lo que no depende del precio; los importes llegan de la base de datos. */
const planMeta = [
  {
    id: "basico",
    ctaHref: "/profesional/registro",
    available: true,
    isCustom: false,
  },
  {
    id: "profesional",
    ctaHref: "/profesional/registro",
    available: false,
    isCustom: false,
  },
  {
    id: "premium",
    ctaHref: "/profesional/registro",
    available: false,
    isCustom: false,
  },
  {
    id: "enterprise",
    ctaHref: "/soporte",
    available: false,
    isCustom: true,
  },
] as const;

export function PlanesSection() {
  const { locale, dictionary } = useI18n();
  const { plans } = dictionary;
  const [billing, setBilling] = useState<BillingCycle>("yearly");

  const { plans: prices, failed } = usePublicPlans();

  // null mientras carga; "—" en pantalla si no se pudo leer
  const planMetaWithPrices = planMeta.map((meta) => ({
    ...meta,
    monthlyPrice: prices?.[meta.id]?.monthlyPrice ?? null,
    yearlyTotal: prices?.[meta.id]?.yearlyPrice ?? null,
  }));

  const missing = failed ? "—" : "…";

  // Cupos de cada plan: salen de la base de datos, así un cambio en el admin se ve aquí sin tocar código
  const limitRow = (label: string, key: "maxOffices" | "maxLawyers", hint?: string) => {
    const [basico, profesional, premium, enterprise] = planMeta.map(({ id }) => {
      const limit = prices?.[id]?.[key];
      return limit === undefined ? missing : formatLimit(limit, plans.unlimited);
    });
    return { label, hint, basico, profesional, premium, enterprise };
  };
  const comparisonCategories = [
    {
      name: plans.limitsCategory,
      icon: "groups",
      rows: [limitRow(plans.limitOffices, "maxOffices"), limitRow(plans.limitLawyers, "maxLawyers", plans.limitLawyersHint)],
    },
    ...plans.comparisonCategories,
  ];

  return (
    <section className="w-full bg-surface px-margin py-12 sm:py-16 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-max-width">
        <FadeIn>
          <header className="mx-auto max-w-3xl text-center">
            <h1 className="font-display-lg text-[clamp(1.75rem,4vw,2.75rem)] leading-tight text-on-surface">
              {plans.titleBefore}
              <span className="font-semibold">{plans.titleHighlight}</span>
              {plans.titleAfter}
            </h1>
            <p className="mt-3 text-body-md text-on-surface-variant sm:mt-4 sm:text-body-lg">
              {plans.subtitle}
            </p>

            <div
              className="mt-8 inline-flex flex-wrap items-center justify-center gap-2"
              role="group"
              aria-label={plans.billingLabel}
            >
              <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1">
                <button
                  type="button"
                  onClick={() => setBilling("monthly")}
                  className={`min-h-10 rounded-full px-5 py-2 text-body-md font-medium transition-colors ${
                    billing === "monthly"
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {plans.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setBilling("yearly")}
                  className={`min-h-10 rounded-full px-5 py-2 text-body-md font-medium transition-colors ${
                    billing === "yearly"
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {plans.yearly}
                </button>
              </div>
            </div>
          </header>
        </FadeIn>

        <p className="mx-auto mt-6 max-w-3xl text-center text-body-sm text-on-surface-variant">
          {plans.betaNote}
        </p>

        <FadeIn delay={0.12}>
          <PlanComparisonTable
            plans={{ ...plans, comparisonCategories }}
            planMeta={planMetaWithPrices}
            billing={billing}
            formatPrice={(amount) => formatPrice(amount, locale)}
            missingPrice={missing}
          />
        </FadeIn>
      </div>
    </section>
  );
}
