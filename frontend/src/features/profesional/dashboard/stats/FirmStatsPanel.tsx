"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatTile } from "@/features/profesional/dashboard/stats/StatTile";
import { TeamActivity } from "@/features/profesional/dashboard/stats/TeamActivity";
import { profesionalPanelService, type FirmStats } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

const PERIODS = [7, 30, 90];

const placeholderClass = "animate-pulse rounded-2xl bg-surface-container motion-reduce:animate-none";

// recharts pesa: solo se descarga cuando hay estadísticas que pintar
const StatsCharts = dynamic(() => import("./StatsCharts").then((module) => module.StatsCharts), {
  ssr: false,
  loading: () => <div className={`h-72 flex-1 ${placeholderClass}`} />,
});

/** Estadísticas del despacho para planes de pago. El servidor decide si se entregan. */
export function FirmStatsPanel() {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const [days, setDays] = useState(30);
  const [firmId, setFirmId] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [stats, setStats] = useState<FirmStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    profesionalPanelService
      .getStats(days, locale, firmId)
      .then((data) => {
        if (!active) return;
        setStats(data);
        setFailed(false);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [days, locale, firmId, attempt]);

  if (stats && !stats.available) return null;

  // Mientras llegan las cifras del filtro nuevo se dejan las anteriores atenuadas, para que la página no salte
  const loadingFilters = stats?.available === true && (stats.days !== days || stats.firmId !== firmId) && !failed;
  const firms = stats?.firms ?? [];
  const severalFirms = firms.length > 1;

  return (
    <section aria-labelledby="firm-stats-title" className="flex flex-col gap-3">
      {/* Título y filtros solo comparten fila cuando caben de verdad, contando el menú lateral */}
      <div className="@container">
      <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-center @4xl:justify-between">
        <SectionTitle id="firm-stats-title">{severalFirms && firmId === null ? t.statsTitleMany : t.statsTitle}</SectionTitle>
        <div className="flex min-w-0 flex-col gap-2 @xl:flex-row @xl:items-center">
          {severalFirms ? (
            <select
              value={firmId ?? ""}
              onChange={(event) => setFirmId(event.target.value ? Number(event.target.value) : null)}
              aria-label={t.statsFirmLabel}
              className="min-h-[3.375rem] w-full min-w-0 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 text-sm font-semibold text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary @xl:w-auto @xl:min-w-56 @xl:max-w-64"
            >
              <option value="">{t.statsAllFirms}</option>
              {firms.map((firm) => (
                <option key={firm.id} value={firm.id}>{firm.name}</option>
              ))}
            </select>
          ) : null}
          <SegmentedControl
            label={t.statsPeriodLabel}
            value={days}
            onChange={setDays}
            options={PERIODS.map((period) => ({ value: period, label: t.statsPeriod.replace("{days}", String(period)) }))}
          />
        </div>
      </div>
      </div>

      {failed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4">
          <p className="text-body-md text-error">{t.statsError}</p>
          <button type="button" onClick={() => setAttempt(attempt + 1)} className="min-h-11 rounded-lg border border-outline-variant px-4 text-body-md font-semibold text-on-surface hover:bg-surface-container">
            {t.statsRetry}
          </button>
        </div>
      ) : !stats ? (
        <div role="status" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <span className="sr-only">{t.loading}</span>
          {PERIODS.map((period) => (
            <div key={period} className={`h-32 ${placeholderClass}`} />
          ))}
        </div>
      ) : (
        <div aria-busy={loadingFilters} className={`flex flex-col gap-3 transition-opacity ${loadingFilters ? "opacity-60" : ""}`}>
          {stats.waiting > 0 ? (
            <Link href="/profesional/mensajes" className="flex min-h-11 items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-body-md font-medium text-amber-900 transition-colors hover:bg-amber-100">
              <MaterialIcon name="mark_chat_unread" className="text-xl" />
              <span className="flex-1">{stats.waiting === 1 ? t.statsWaitingOne : t.statsWaitingMany.replace("{count}", String(stats.waiting))}</span>
              <MaterialIcon name="chevron_right" className="text-xl" />
            </Link>
          ) : null}
          {/* Se decide por el ancho disponible y no por el de la pantalla: el menú lateral se pliega */}
          <div className="@container">
            {/* Las dos columnas se estiran a la misma altura: así no queda hueco gris bajo el equipo */}
            <div className="grid grid-cols-1 gap-3 @4xl:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]">
              <div className="@container flex min-w-0 flex-col">
                <div className="grid grid-cols-1 gap-3 @xl:grid-cols-3">
                  <StatTile label={t.statsViews} metric={stats.totals.views} />
                  <StatTile label={t.statsInquiries} metric={stats.totals.inquiries} />
                  <StatTile label={t.statsMessages} metric={stats.totals.messages} />
                </div>
                <div className="mt-3 flex flex-1 flex-col">
                  <StatsCharts series={stats.series} specialties={stats.specialties} />
                </div>
              </div>
              {/* En dos columnas la tarjeta va en absoluto: así la altura la fija la izquierda, por muchas filas que se elijan */}
              <div className="relative min-w-0">
                {/* La clave devuelve el paginador a la primera página al cambiar de despacho */}
                <TeamActivity key={stats.firmId ?? "all"} team={stats.team} firmId={stats.firmId} />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
