"use client";

import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AddFirmButton } from "@/features/profesional/despacho/AddFirmButton";
import { FirmKpis } from "@/features/profesional/despacho/FirmKpis";
import { FirmListCard } from "@/features/profesional/despacho/FirmListCard";
import { FirmsMap } from "@/features/profesional/despacho/FirmsMap";
import { InvitationsNotice } from "@/features/profesional/despacho/InvitationsNotice";
import { LockedFirmCard } from "@/features/profesional/despacho/LockedFirmCard";
import { useProfesionalResumen } from "@/features/profesional/layout/ProfesionalResumenContext";
import { PlanDialog } from "@/features/profesional/plan/PlanDialog";
import { profesionalPanelService, type ProfesionalFirmList } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

type Filter = "all" | "active" | "inactive";

/** Lista de despachos del abogado, con buscador y cifras; cada uno abre su ficha. */
export function DespachoListContent() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const { resumen } = useProfesionalResumen();
  const [list, setList] = useState<ProfesionalFirmList | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [planOpen, setPlanOpen] = useState(false);
  // Cambia al aceptar una invitación, salir, eliminar o activar un despacho, y obliga a releer la lista
  const firmsKey = resumen?.firms.map((firm) => `${firm.id}:${firm.locked}:${firm.deactivated}`).join(",");

  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getDespachos(locale)
      .then((data) => active && setList(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [locale, firmsKey]);

  if (!list) {
    return <p className={`text-body-md ${failed ? "text-error" : "text-on-surface-variant"}`}>{failed ? t.loadError : t.loading}</p>;
  }
  const plan = resumen?.plan;
  const openPlans = resumen?.planChangeEnabled && plan ? () => setPlanOpen(true) : undefined;
  const addButton = <AddFirmButton allowed={list.canAddFirm} onUpgrade={openPlans} />;
  const planDialog = planOpen && plan ? <PlanDialog currentPlan={plan.name} onClose={() => setPlanOpen(false)} /> : null;
  if (list.firms.length === 0) {
    return (
      <>
        <InvitationsNotice />
        <p className="text-body-md text-on-surface-variant">{t.noFirms}</p>
        {addButton}
        {planDialog}
      </>
    );
  }

  const needle = query.trim().toLowerCase();
  const visible = list.firms.filter((firm) => {
    const inactive = firm.locked || firm.suspended || firm.deactivated;
    if (filter !== "all" && inactive !== (filter === "inactive")) return false;
    return [firm.name, firm.address, firm.city].some((value) => value?.toLowerCase().includes(needle));
  });
  const filters: [Filter, string][] = [
    ["all", t.filterAll],
    ["active", t.filterActive],
    ["inactive", t.filterInactive],
  ];
  return (
    <>
      <InvitationsNotice />

      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-start">
        <label className="flex min-h-11 flex-1 items-center gap-2 rounded-md border border-outline-variant bg-surface-container-lowest px-3 md:min-w-56 md:max-w-sm">
          <MaterialIcon name="search" className="text-lg text-on-surface-variant" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.firmSearch} aria-label={t.firmSearch} className="min-w-0 flex-1 bg-transparent text-body-md text-on-surface focus:outline-none" />
        </label>
        <div role="group" aria-label={t.firmFilter} className="flex flex-wrap gap-1 rounded-md border border-outline-variant bg-surface-container-lowest p-1">
          {filters.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`min-h-11 flex-1 whitespace-nowrap rounded px-3 text-label-caps ${filter === value ? "bg-primary-container text-on-primary" : "text-on-surface-variant hover:bg-surface-container"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="md:ml-auto">{addButton}</div>
      </div>

      <FirmKpis list={list} />

      {visible.length === 0 ? (
        <p className="text-body-md text-on-surface-variant">{t.noFirmMatches}</p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <ul className="flex min-w-0 flex-col gap-4">
            {visible.map((firm) => (
              <li key={firm.id}>{firm.locked || firm.suspended ? <LockedFirmCard firm={firm} onUpgrade={openPlans} /> : <FirmListCard firm={firm} />}</li>
            ))}
          </ul>
          <FirmsMap firms={visible} />
        </div>
      )}
      {planDialog}
    </>
  );
}
