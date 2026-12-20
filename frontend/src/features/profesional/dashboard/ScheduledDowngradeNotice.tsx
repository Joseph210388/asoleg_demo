"use client";

import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { profesionalPanelService } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate } from "@/lib/format-date";
import { toastService } from "@/lib/toast.service";

/** Recuerda la fecha en la que se acaba el plan y deja echarse atrás. */
export function ScheduledDowngradeNotice({ planName, date }: { planName: string; date: string }) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const { refresh } = useProfesionalResumen();
  const [saving, setSaving] = useState(false);

  const keepPlan = async () => {
    setSaving(true);
    try {
      await profesionalPanelService.cancelDowngrade();
      await refresh();
    } catch {
      toastService.error(t.genericError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-secondary/35 bg-secondary-container/30 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-body-md text-on-secondary-container">
        <MaterialIcon name="event" className="shrink-0 text-lg" />
        {t.scheduledNotice.replace("{plan}", planName).replace("{date}", formatDate(date, locale))}
      </p>
      <button type="button" onClick={keepPlan} disabled={saving} className="min-h-11 shrink-0 rounded-lg bg-primary-container px-5 text-body-md font-semibold text-on-primary disabled:opacity-60">
        {t.cancelKeepPlan}
      </button>
    </div>
  );
}
