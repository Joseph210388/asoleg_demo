"use client";

import { useEffect, useState } from "react";
import { FirmKpis } from "@/features/profesional/despacho/FirmKpis";
import { profesionalPanelService, type ProfesionalFirmList } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

/** Las mismas cifras de Mis despachos, para el resumen de Inicio. */
export function DashboardFirmKpis() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const [list, setList] = useState<ProfesionalFirmList | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getDespachos(locale)
      .then((data) => active && setList(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [locale]);

  if (list) return <FirmKpis list={list} />;
  if (failed) return <p role="alert" className="text-body-md text-error">{t.loadError}</p>;
  return (
    <div role="status" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <span className="sr-only">{t.loading}</span>
      {[0, 1, 2].map((slot) => (
        <div key={slot} className="h-28 animate-pulse rounded-xl bg-surface-container motion-reduce:animate-none" />
      ))}
    </div>
  );
}
