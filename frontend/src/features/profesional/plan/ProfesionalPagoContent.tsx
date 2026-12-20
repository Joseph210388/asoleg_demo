"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { formatAmount, usePublicPlans, type BillingCycle } from "@/features/planes/plans.service";
import { PendingApprovalNotice } from "@/features/profesional/layout/PendingApprovalNotice";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { CheckoutBackLink, CheckoutMessage } from "@/features/profesional/plan/CheckoutMessage";
import { OrderSummary } from "@/features/profesional/plan/OrderSummary";
import { PaymentForm } from "@/features/profesional/plan/PaymentForm";
import { ProfesionalApiError, profesionalPanelService } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Espera fingida para que se vea como un pago procesándose. */
const PROCESSING_MS = 1500;

/** Contratación de un plan de pago con pago simulado. */
export function ProfesionalPagoContent() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const texts = dictionary.plans;
  const params = useSearchParams();
  const { resumen, failed, refresh } = useProfesionalResumen();
  const { plans, failed: plansFailed } = usePublicPlans();
  const [processing, setProcessing] = useState(false);
  // Guarda qué plan se pagó: si luego elige otro, vuelve a salir el formulario
  const [paidTier, setPaidTier] = useState<string | null>(null);

  const tier = normalizePlanTier(params.get("plan"));
  const billing: BillingCycle = params.get("billing") === "yearly" ? "yearly" : "monthly";

  if (!resumen || !plans) {
    const broken = failed || plansFailed;
    return <p className={`text-body-md ${broken ? "text-error" : "text-on-surface-variant"}`}>{broken ? t.loadError : t.loading}</p>;
  }

  // Sin verificar no se contrata nada: mejor explicarlo que decir que el pago no está disponible
  if (!resumen.lawyer.verified) return (
      <PendingApprovalNotice>
        <CheckoutBackLink />
      </PendingApprovalNotice>
    );

  const selfService = tier === "profesional" || tier === "premium" ? tier : null;
  const plan = selfService ? plans[selfService] : undefined;
  const planName = texts.items.find((item) => item.id === tier)?.name ?? "";
  const done = paidTier !== null && paidTier === tier;
  const unavailable = !resumen.planChangeEnabled || !resumen.plan || !plan;
  const alreadyMine = normalizePlanTier(resumen.plan?.name) === tier;

  if (done || unavailable || alreadyMine || !selfService) {
    return (
      <CheckoutMessage
        icon={done ? "check_circle" : "info"}
        text={done ? t.paymentDone.replace("{plan}", planName) : unavailable ? t.paymentUnavailable : t.upgradeCurrent}
      />
    );
  }

  const price = billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

  const pay = async () => {
    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, PROCESSING_MS));
      await profesionalPanelService.changePlan(selfService, billing);
      setPaidTier(selfService);
      await refresh();
    } catch (reason) {
      const status = reason instanceof ProfesionalApiError ? reason.status : 0;
      toastService.error(status === 409 ? t.paymentLimitError : status === 403 ? t.paymentUnavailable : t.genericError);
    } finally {
      setProcessing(false);
    }
  };

  const submitLabel = processing
    ? t.paymentProcessing
    : t.paymentPay.replace("{amount}", formatAmount(price, locale)).replace("{plan}", planName);

  return (
    // En móvil el resumen va primero: se ve qué se compra antes de rellenar la tarjeta
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
      <div className="order-2 flex flex-col gap-4 lg:order-1">
        <div>
          <h1 className="font-display-lg text-headline-md text-on-surface">{t.paymentTitle}</h1>
          <p className="text-body-md text-on-surface-variant">{t.paymentSubtitle}</p>
        </div>
        <p className="flex items-start gap-2 rounded-lg border border-secondary/35 bg-secondary-container/30 px-4 py-3 text-body-md text-on-secondary-container">
          <MaterialIcon name="info" className="shrink-0 text-lg" />
          <span>
            <strong>{t.paymentTestEnv}</strong> {t.paymentSimulated}
          </span>
        </p>
        <PaymentForm holderName={resumen.lawyer.fullName} processing={processing} submitLabel={submitLabel} onPay={pay} />
      </div>
      <div className="order-1 lg:order-2">
        <OrderSummary tier={selfService} billing={billing} price={price} />
      </div>
    </div>
  );
}
