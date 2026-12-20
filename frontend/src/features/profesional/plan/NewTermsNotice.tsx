"use client";

import { useCallback, useEffect, useState } from "react";
import { formatAmount, formatLimit } from "@/features/planes/plans.service";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { profesionalPanelService, type ProfesionalNewTerms } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

/** Condiciones nuevas del plan que ya paga: puede aceptarlas para la próxima renovación o anularlo. */
export function NewTermsNotice() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const { resumen, refresh } = useProfesionalResumen();
  const [terms, setTerms] = useState<ProfesionalNewTerms | null>(null);
  const [busy, setBusy] = useState(false);
  const cycle = resumen?.plan?.billingCycle === "yearly" ? t.upgradePerYear : dictionary.plans.perMonth;

  const load = useCallback(
    () =>
      profesionalPanelService
        .getNewTerms()
        .then((data) => setTerms(data.terms))
        // Es un aviso opcional: si falla, el diálogo de planes sigue sirviendo
        .catch(() => setTerms(null)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  if (!terms) return null;

  const toggle = async () => {
    setBusy(true);
    try {
      await (terms.accepted ? profesionalPanelService.cancelNewTerms() : profesionalPanelService.acceptNewTerms());
      await Promise.all([load(), refresh()]);
    } catch (caught) {
      toastService.error((caught as Error).message || t.genericError);
    } finally {
      setBusy(false);
    }
  };

  const date = new Date(terms.appliesAt).toLocaleDateString(locale);

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-secondary/40 bg-secondary-container/20 p-3 text-body-md text-on-surface">
      <p className="font-semibold">{terms.accepted ? t.termsScheduled.replace("{date}", date) : terms.free ? t.termsFreeTitle : t.termsTitle}</p>
      <p>
        {`${formatAmount(terms.price, locale)} €${cycle} · `}
        {t.upgradeOffices.replace("{count}", formatLimit(terms.maxOffices, dictionary.plans.unlimited))}
        {" · "}
        {t.upgradeLawyers.replace("{count}", formatLimit(terms.maxLawyers, dictionary.plans.unlimited))}
      </p>
      {terms.accepted || terms.free ? null : <p className="text-body-sm text-on-surface-variant">{t.termsHint.replace("{date}", date)}</p>}
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={busy}
        className={`min-h-11 rounded-lg px-3 text-body-md font-semibold disabled:opacity-50 ${terms.accepted ? "border border-outline-variant text-on-surface" : "bg-primary-container text-on-primary"}`}
      >
        {terms.accepted ? t.termsCancel : terms.free ? t.termsFreeAccept : t.termsAccept}
      </button>
    </div>
  );
}
