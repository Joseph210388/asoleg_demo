"use client";

import Link from "next/link";
import { PlanInsignia } from "@/components/ui/PlanInsigniaIcon";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PLAN_TIERS, type PlanTier } from "@/features/planes/plan-tier";
import type { Dictionary } from "@/i18n/dictionaries/types";

type BillingCycle = "monthly" | "yearly";

type PlanMeta = {
  id: PlanTier;
  monthlyPrice: number | null;
  yearlyTotal: number | null;
  ctaHref: string;
  available: boolean;
  isCustom: boolean;
};

type ComparisonCell = boolean | string;

const PLAN_IDS = PLAN_TIERS;

const PLAN_THEMES: Record<
  PlanTier,
  { header: string; body: string; featured?: boolean }
> = {
  basico: {
    header: "plans-comparison-header-basico",
    body: "plans-comparison-col-basico",
    featured: true,
  },
  profesional: {
    header: "plans-comparison-header-pro",
    body: "plans-comparison-col-pro",
  },
  premium: {
    header: "plans-comparison-header-premium",
    body: "plans-comparison-col-premium",
  },
  enterprise: {
    header: "plans-comparison-header-enterprise",
    body: "plans-comparison-col-enterprise",
  },
};

function yearlyMonthlyEquivalent(yearlyTotal: number): number {
  return Math.round((yearlyTotal / 12) * 100) / 100;
}

function planColumnClass(meta: PlanMeta, section: "header" | "body" | "footer"): string {
  const theme = PLAN_THEMES[meta.id];
  if (section === "header") {
    return `${theme.header}${theme.featured && meta.available ? " plans-comparison-col-featured" : ""}`;
  }
  if (!meta.available) return "plans-comparison-col-locked";
  return theme.body;
}

function ComparisonCellValue({
  value,
  notIncludedLabel,
  valueKind,
  planBadges,
}: {
  value: ComparisonCell;
  notIncludedLabel: string;
  valueKind?: "planBadge";
  planBadges: Dictionary["plans"]["planBadges"];
}) {
  if (value === true) {
    return (
      <span className="plan-comparison-check mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-on-surface">
        <MaterialIcon name="check" className="text-sm text-surface-container-lowest" />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="text-body-md text-on-surface-variant/70" aria-label={notIncludedLabel}>
        —
      </span>
    );
  }
  if (valueKind === "planBadge" && value in planBadges) {
    const tier = value as keyof typeof planBadges;
    return (
      <PlanInsignia tier={tier} />
    );
  }
  return (
    <div className="flex items-center justify-center">
      <span className="max-w-36 text-center text-body-sm leading-snug text-on-surface sm:text-body-md">
        {value}
      </span>
    </div>
  );
}

function PlanHeaderPrice({
  meta,
  plans,
  showYearly,
  formatPrice,
  missingPrice,
}: {
  meta: PlanMeta;
  plans: Dictionary["plans"];
  showYearly: boolean;
  formatPrice: (amount: number) => string;
  missingPrice: string;
}) {
  const isFree = meta.monthlyPrice === 0 && !meta.isCustom;
  const amount = showYearly
    ? meta.yearlyTotal === null ? null : yearlyMonthlyEquivalent(meta.yearlyTotal)
    : meta.monthlyPrice;

  let priceMain: string;
  if (isFree) {
    priceMain = plans.free;
  } else if (meta.isCustom) {
    priceMain = showYearly ? plans.customAnnual : plans.customMonthly;
  } else if (amount === null) {
    priceMain = missingPrice;
  } else {
    priceMain = `${formatPrice(amount)} €${plans.perMonth}`;
  }

  return (
    <div className="mt-3 text-left">
      <p className="text-body-md font-medium text-on-surface sm:text-body-lg">{priceMain}</p>
      {showYearly && !meta.isCustom && meta.yearlyTotal ? (
        <p className="mt-1 text-body-sm text-on-surface-variant/80">
          {plans.billedYearly.replace("{amount}", formatPrice(meta.yearlyTotal))}
        </p>
      ) : null}
    </div>
  );
}

function AudienceTooltip({ text, label }: { text: string; label: string }) {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
        aria-label={label}
      >
        <MaterialIcon name="info" className="text-xl" />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-52 -translate-x-1/2 rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2 text-left text-body-sm leading-snug text-on-surface opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

function PlanCtaButton({
  meta,
  cta,
  lockedCta,
}: {
  meta: PlanMeta;
  cta: string;
  lockedCta: string;
}) {
  if (!meta.available) {
    return (
      <span
        className="inline-flex min-h-10 w-full cursor-not-allowed items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest/80 px-3 py-2 text-center text-body-sm font-medium text-on-surface-variant"
        aria-disabled="true"
      >
        {lockedCta}
      </span>
    );
  }

  return (
    <Link
      href={meta.ctaHref}
      className={`inline-flex min-h-10 w-full items-center justify-center rounded-full px-3 py-2 text-center text-body-sm font-medium transition-colors sm:text-body-md ${
        meta.id === "basico"
          ? "bg-primary-container text-on-primary hover:bg-primary-container/90"
          : meta.id === "profesional"
            ? "bg-secondary text-on-secondary hover:bg-secondary/90"
            : "border border-outline bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
      }`}
    >
      {cta}
    </Link>
  );
}

type PlanComparisonTableProps = {
  plans: Dictionary["plans"];
  planMeta: readonly PlanMeta[];
  billing: BillingCycle;
  formatPrice: (amount: number) => string;
  missingPrice: string;
};

export function PlanComparisonTable({
  plans,
  planMeta,
  billing,
  formatPrice,
  missingPrice,
}: PlanComparisonTableProps) {
  const showYearly = billing === "yearly";
  const categories = plans.comparisonCategories;

  return (
    <div className="plans-comparison-scroll mt-10 w-full overflow-x-auto md:mt-12">
      <table
        className="plans-comparison-table w-full min-w-176 border-collapse sm:min-w-208"
        aria-label={plans.comparisonAriaLabel}
      >
        <thead>
          <tr>
            <th
              scope="col"
              className="plans-comparison-sticky-corner w-[min(42%,11rem)] min-w-38 border-b border-outline-variant/60 bg-surface-container-lowest p-0 sm:min-w-48"
            />
            {planMeta.map((meta) => {
              const plan = plans.items.find((item) => item.id === meta.id);
              if (!plan) return null;

              return (
                <th
                  key={meta.id}
                  scope="col"
                  className={`min-w-34 border-b border-outline-variant/60 px-3 py-4 text-left align-top sm:min-w-40 sm:px-4 sm:py-5 ${planColumnClass(meta, "header")}`}
                >
                  <p className="font-display-lg text-headline-sm font-semibold leading-tight text-on-surface sm:text-[1.375rem]">
                    {plan.name}
                  </p>
                  <PlanHeaderPrice
                    meta={meta}
                    plans={plans}
                    showYearly={showYearly}
                    formatPrice={formatPrice}
                    missingPrice={missingPrice}
                  />
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {categories.map((category, index) => (
            <ComparisonCategoryBlock
              key={category.name}
              category={category}
              planMeta={planMeta}
              planItems={plans.items}
              planBadges={plans.planBadges}
              notIncludedLabel={plans.comparisonNotIncluded}
              audienceTooltipLabel={plans.comparisonAudienceTooltip}
              audienceRowLabel={plans.comparisonAudienceRowLabel}
              showAudienceRow={index === 0}
            />
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th
              scope="row"
              className="plans-comparison-sticky-corner border-t border-outline-variant/50 bg-surface-container-lowest px-3 py-4 text-left text-body-sm font-medium text-on-surface sm:px-4"
            >
              {plans.comparisonChoosePlan}
            </th>
            {planMeta.map((meta) => {
              const plan = plans.items.find((item) => item.id === meta.id);
              if (!plan) return null;
              return (
                <td
                  key={meta.id}
                  className={`border-t border-outline-variant/50 px-3 py-4 text-center sm:px-4 ${planColumnClass(meta, "footer")}`}
                >
                  <PlanCtaButton meta={meta} cta={plan.cta} lockedCta={plans.lockedCta} />
                </td>
              );
            })}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function ComparisonCategoryBlock({
  category,
  planMeta,
  planItems,
  planBadges,
  notIncludedLabel,
  audienceTooltipLabel,
  audienceRowLabel,
  showAudienceRow,
}: {
  category: Dictionary["plans"]["comparisonCategories"][number];
  planMeta: readonly PlanMeta[];
  planItems: Dictionary["plans"]["items"];
  planBadges: Dictionary["plans"]["planBadges"];
  notIncludedLabel: string;
  audienceTooltipLabel: string;
  audienceRowLabel: string;
  showAudienceRow: boolean;
}) {
  return (
    <>
      <tr className="plans-comparison-category-row">
        <td
          colSpan={planMeta.length + 1}
          className="border-b border-outline-variant/40 bg-surface-container px-3 py-2.5 text-left sm:px-4"
        >
          <span className="text-body-sm font-semibold text-on-surface sm:text-body-md">
            {category.name}
          </span>
        </td>
      </tr>
      {showAudienceRow ? (
        <tr>
          <th
            scope="row"
            className="plans-comparison-sticky-corner border-b border-outline-variant/30 bg-surface-container-lowest px-3 py-2.5 text-left align-middle sm:px-4 sm:py-3"
          >
            <span className="block max-w-44 text-left text-body-sm font-medium text-on-surface sm:max-w-none">
              {audienceRowLabel}
            </span>
          </th>
          {PLAN_IDS.map((planId) => {
            const meta = planMeta.find((item) => item.id === planId);
            const plan = planItems.find((item) => item.id === planId);
            if (!meta || !plan) return null;
            return (
                <td
                  key={planId}
                  className={`border-b border-outline-variant/30 px-2 py-2.5 text-center align-middle sm:px-3 sm:py-3 ${planColumnClass(meta, "body")}`}
                >
                  <div className="flex items-center justify-center">
                    <AudienceTooltip text={plan.description} label={audienceTooltipLabel} />
                  </div>
                </td>
            );
          })}
        </tr>
      ) : null}
      {category.rows.map((row) => (
        <tr key={row.label} className="group">
          <th
            scope="row"
            className="plans-comparison-sticky-corner border-b border-outline-variant/30 bg-surface-container-lowest px-3 py-2.5 text-left align-middle sm:px-4 sm:py-3"
          >
            <span className="block max-w-44 text-left text-body-sm font-medium text-on-surface sm:max-w-none">
              {row.label}
            </span>
            {row.hint ? (
              <span className="mt-0.5 block text-body-sm text-on-surface-variant">{row.hint}</span>
            ) : null}
          </th>
          {PLAN_IDS.map((planId) => {
            const meta = planMeta.find((item) => item.id === planId);
            if (!meta) return null;
            const value = row[planId] as ComparisonCell;
            return (
              <td
                key={planId}
                className={`border-b border-outline-variant/30 px-2 py-2.5 text-center align-middle sm:px-3 sm:py-3 ${planColumnClass(meta, "body")}`}
              >
                <div className="flex items-center justify-center">
                  <ComparisonCellValue
                    value={value}
                    notIncludedLabel={notIncludedLabel}
                    valueKind={row.valueKind}
                    planBadges={planBadges}
                  />
                </div>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
