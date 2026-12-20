"use client";

import { useEffect, useState } from "react";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { normalizePlanTier, type PlanTier } from "@/features/planes/plan-tier";
import type { Locale } from "@/i18n/config";

export type PublicPlan = {
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxLawyers: number;
  maxOffices: number;
  onlineChat: boolean;
};

export type BillingCycle = "monthly" | "yearly";

export type PublicPlans = Partial<Record<PlanTier, PublicPlan>>;

export function formatPrice(amount: number, locale: Locale): string {
  return amount.toLocaleString(locale === "es" ? "es-ES" : "en-GB", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

/** Límite de un plan en texto; -1 significa que no lo tiene. */
export function formatLimit(limit: number, unlimited: string): string {
  return limit === -1 ? unlimited : String(limit);
}

/** Importe siempre con céntimos, para desgloses y botones de pago. */
export function formatAmount(amount: number, locale: Locale): string {
  return amount.toLocaleString(locale === "es" ? "es-ES" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Separa un precio que ya lleva el IVA (21 %) en base e impuesto, sin perder céntimos. */
export function splitVat(total: number): { base: number; vat: number } {
  const base = Math.round((total / 1.21) * 100) / 100;
  return { base, vat: Math.round((total - base) * 100) / 100 };
}

/** Precios y límites que edita el admin: la única fuente para todas las pantallas. */
export function usePublicPlans(): { plans: PublicPlans | null; failed: boolean } {
  const [plans, setPlans] = useState<PublicPlans | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${getPublicApiBase()}/public/planes`, { cache: "no-store" })
      .then((response) => (response.ok ? (response.json() as Promise<PublicPlan[]>) : Promise.reject(response)))
      .then((list) => {
        if (!active) return;
        const byTier: PublicPlans = {};
        for (const plan of list) {
          const tier = normalizePlanTier(plan.name);
          if (tier) byTier[tier] = plan;
        }
        setPlans(byTier);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  return { plans, failed };
}
