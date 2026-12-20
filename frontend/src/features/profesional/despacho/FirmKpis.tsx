import { MaterialIcon } from "@/components/ui/MaterialIcon";
import type { ProfesionalFirmList } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

type Kpi = {
  label: string;
  icon: string;
  used: number;
  /** null: no hay tope que enseñar; -1: el plan no tiene límite */
  max: number | null;
  note: string | null;
};

function KpiTile({ kpi }: { kpi: Kpi }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const limited = kpi.max !== null && kpi.max > 0;
  const limitLabel = kpi.max === null ? null : kpi.max === -1 ? t.kpiNoLimit : t.kpiOfMax.replace("{max}", String(kpi.max));

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-on-surface-variant">{kpi.label}</p>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display-lg text-headline-sm tabular-nums text-on-surface">{kpi.used}</span>
            {limitLabel ? <span className="text-body-md text-on-surface-variant">{limitLabel}</span> : null}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-container text-on-surface">
          <MaterialIcon name={kpi.icon} />
        </span>
      </div>
      {limited ? (
        // La cifra ya está escrita arriba: la barra es solo apoyo visual
        <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-surface-container">
          <div className="h-full rounded-full bg-chart-2" style={{ width: `${Math.min(100, (kpi.used / kpi.max!) * 100)}%` }} />
        </div>
      ) : null}
      {kpi.note ? <p className="text-xs text-on-surface-variant">{kpi.note}</p> : null}
    </li>
  );
}

/** Cifras de los despachos del abogado frente a lo que permite su plan. Se ven en Inicio y en Mis despachos. */
export function FirmKpis({ list }: { list: ProfesionalFirmList }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { offices, seats, firms } = list;
  const guestFirms = firms.filter((firm) => !firm.isOwner && !firm.isFounder).length;
  const guestNote = guestFirms === 0 ? null : guestFirms === 1 ? t.kpiGuestOne : t.kpiGuestMany.replace("{count}", String(guestFirms));

  const kpis: Kpi[] = [
    { label: t.kpiOwnFirms, icon: "apartment", used: offices.used, max: offices.max, note: guestNote },
    { label: t.statVerified, icon: "verified", used: firms.filter((firm) => firm.verified).length, max: null, note: null },
  ];
  // Solo con despacho propio: los compañeros de un despacho ajeno no son su equipo
  if (seats) {
    kpis.push({ label: t.kpiTeamLawyers, icon: "groups", used: seats.used, max: seats.max, note: seats.pending > 0 ? t.kpiPending.replace("{count}", String(seats.pending)) : null });
  }

  return (
    <ul className={`grid grid-cols-1 gap-3 ${kpis.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {kpis.map((kpi) => (
        <KpiTile key={kpi.label} kpi={kpi} />
      ))}
    </ul>
  );
}
