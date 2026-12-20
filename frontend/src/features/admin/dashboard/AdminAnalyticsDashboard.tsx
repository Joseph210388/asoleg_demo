"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { PeriodFilter } from "@/features/admin/dashboard/PeriodFilter";
import {
  groupSeries,
  madridToday,
  resolveRange,
  type PeriodSelection,
  type SeriesPoint,
} from "@/features/admin/dashboard/period";
import { formatRange, formatTick } from "@/features/admin/dashboard/period-format";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { useI18n } from "@/i18n/I18nProvider";
import { API_PATHS } from "@/lib/constants";
import type { AnalyticsOverview } from "@/models/analytics.model";
import { cn } from "@/lib/utils";

type SeriesKey = "abogado" | "cliente";

type Kpi = {
  id: string;
  label: string;
  value: string;
  icon: string;
};

type RankRow = {
  name: string;
  total: number;
};

const CHART_COLOR_VARS = [
  "var(--chart-5)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-1)",
] as const;

/** Clave estable para config/fill del pie. */
function planChartKey(nombre: string): string {
  const key = nombre
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return key || "plan";
}

/**
 * Dashboard con shadcn Chart/Card + datos analytics_* (overview API).
 */
export function AdminAnalyticsDashboard() {
  const { locale, dictionary } = useI18n();
  const { metrics, list } = dictionary.admin;
  const [period, setPeriod] = useState<PeriodSelection>({ id: "all" });
  /** Cambia con «Actualizar» para volver a pedir el mismo periodo. */
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /** Series visibles en la línea: ambas = comparar. */
  const [activeSeries, setActiveSeries] = useState<Set<SeriesKey>>(
    () => new Set(["abogado", "cliente"]),
  );

  const registrationsConfig = useMemo(
    (): ChartConfig => ({
      abogado: {
        label: metrics.chartSeriesAbogado,
        color: "var(--chart-1)",
      },
      cliente: {
        label: metrics.chartSeriesCliente,
        color: "var(--chart-3)",
      },
    }),
    [metrics.chartSeriesAbogado, metrics.chartSeriesCliente],
  );

  const categoriesConfig = useMemo(
    (): ChartConfig => ({
      total: {
        label: metrics.searches,
        color: "var(--chart-1)",
      },
    }),
    [metrics.searches],
  );

  const provincesConfig = useMemo(
    (): ChartConfig => ({
      total: {
        label: metrics.searches,
        color: "var(--chart-3)",
      },
    }),
    [metrics.searches],
  );

  useEffect(() => {
    // Al cambiar de periodo se cancela la petición anterior: una respuesta lenta no debe pisar a la nueva
    const controller = new AbortController();

    async function load() {
      const base = getPublicApiBase();
      if (!base) {
        setError(dictionary.admin.common.missingApi);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      // «Hoy» se calcula en cada petición, por si la pestaña lleva abierta desde ayer
      const range = resolveRange(period, madridToday(new Date()));
      const query = range ? `?${new URLSearchParams(range)}` : "";
      try {
        const res = await fetch(`${base}${API_PATHS.analytics.overview}${query}`, {
          headers: adminApiHeaders(),
          signal: controller.signal,
        });
        const json = (await res.json().catch(() => null)) as
          | AnalyticsOverview
          | { message?: string | string[] }
          | null;
        if (controller.signal.aborted) return;
        if (!res.ok || !json || !("resumen" in json)) {
          setError(parseApiMessage(json) || metrics.loadError);
          setData(null);
        } else {
          setData(json);
        }
      } catch {
        if (controller.signal.aborted) return;
        setError(metrics.connectionError);
        setData(null);
      }
      setLoading(false);
    }

    void load();
    return () => controller.abort();
  }, [period, reloadKey, dictionary.admin.common.missingApi, metrics.connectionError, metrics.loadError]);

  const kpis = useMemo((): Kpi[] => {
    const r = data?.resumen;
    return [
      {
        id: "searches",
        label: metrics.searches,
        value: String(r?.totalBusquedas ?? "—"),
        icon: "search",
      },
      {
        id: "empty",
        label: metrics.emptyPercent,
        value: r?.porcentajeSinResultados ?? "—",
        icon: "search_off",
      },
      {
        id: "views",
        label: metrics.views,
        value: String(r?.totalVistas ?? "—"),
        icon: "visibility",
      },
      {
        id: "regs",
        label: metrics.registrations,
        value: String(r?.totalRegistros ?? "—"),
        icon: "person_add",
      },
      {
        id: "contacts",
        label: metrics.contacts,
        value: String(r?.totalContactos ?? "—"),
        icon: "call",
      },
      {
        id: "noResults",
        label: metrics.noResults,
        value: String(r?.busquedasSinResultado ?? "—"),
        icon: "filter_alt_off",
      },
    ];
  }, [data?.resumen, metrics]);

  const { grouping, points: registrationsSeries } = useMemo(
    () => groupSeries(data?.registrosPorDia ?? []),
    [data?.registrosPorDia],
  );
  // Con uno o dos puntos no hay línea que ver: se pintan los propios puntos
  const showDots = registrationsSeries.length <= 2;
  const range = resolveRange(period, madridToday(new Date()));
  const registrationsHint = range
    ? [formatRange(range, locale), metrics.period.grouping[grouping], metrics.period.seriesHint].join(" · ")
    : metrics.chartRegistrationsHint;

  const seriesTotals = useMemo(() => {
    let abogado = 0;
    let cliente = 0;
    for (const row of registrationsSeries) {
      abogado += row.abogado;
      cliente += row.cliente;
    }
    return { abogado, cliente };
  }, [registrationsSeries]);

  const categorySeries = useMemo(
    () =>
      (data?.busquedasPorCategoria ?? []).map((row) => ({
        name: row.nombre,
        total: row.total,
      })),
    [data?.busquedasPorCategoria],
  );

  const provinceSeries = useMemo(
    () =>
      (data?.provinciasMasBuscadas ?? []).map((row) => ({
        name: row.provincia,
        total: row.total,
      })),
    [data?.provinciasMasBuscadas],
  );

  const firmsSeries = useMemo(
    (): RankRow[] =>
      (data?.perfilesBufete ?? []).map((row) => ({
        name: row.nombre,
        total: row.total,
      })),
    [data?.perfilesBufete],
  );

  const plansPie = useMemo(() => {
    const rows = data?.suscripcionesPorPlan ?? [];
    const series = rows.map((row, index) => {
      const key = planChartKey(row.nombre);
      return {
        plan: key,
        // El mismo nombre que ve el abogado, con cuántos hay: así también se leen los planes a cero
        label: `${dictionary.plans.items.find((item) => item.id === normalizePlanTier(row.nombre))?.name ?? row.nombre} (${row.total})`,
        total: row.total,
        fill: `var(--color-${key})`,
        color: CHART_COLOR_VARS[index % CHART_COLOR_VARS.length],
      };
    });
    const config: ChartConfig = {
      total: { label: metrics.chartPlans },
    };
    for (const item of series) {
      config[item.plan] = {
        label: item.label,
        color: item.color,
      };
    }
    return { series, config };
  }, [data?.suscripcionesPorPlan, dictionary.plans.items, metrics.chartPlans]);

  function toggleSeries(key: SeriesKey) {
    setActiveSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        // Al menos una serie visible para poder comparar o filtrar
        if (next.size === 1) return prev;
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  const showAbogado = activeSeries.has("abogado");
  const showCliente = activeSeries.has("cliente");

  return (
    <section className="flex flex-col gap-5 sm:gap-6">
      <div className="relative flex flex-wrap items-center justify-end gap-2">
        <PeriodFilter value={period} onChange={setPeriod} />
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={loading}
          className="inline-flex min-h-9 items-center pointer-coarse:min-h-11 gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 text-body-sm font-medium text-on-surface transition-colors hover:border-primary-container/40 hover:bg-primary-container/5 disabled:opacity-50"
        >
          <MaterialIcon name="refresh" className="text-xl" />
          {loading ? list.refreshing : metrics.refresh}
        </button>
      </div>

      <AdminErrorAlert message={error} />

      <div
        aria-busy={loading}
        // Mientras llega el periodo nuevo las cifras visibles son del anterior: se atenúan para no confundir
        className={cn("flex flex-col gap-5 transition-opacity sm:gap-6", loading && data && "opacity-60")}
      >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 xl:gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.id} size="sm" className="shadow-sm">
            <CardHeader className="pb-0">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MaterialIcon
                  name={kpi.icon}
                  className="text-xl text-primary-container"
                />
                <CardDescriptionLabel>{kpi.label}</CardDescriptionLabel>
              </div>
            </CardHeader>
            <CardContent>
              <p className="font-display-lg text-[clamp(1.35rem,2.8vw,1.85rem)] tabular-nums leading-none text-card-foreground">
                {kpi.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading && !data ? (
        <p className="text-body-md text-muted-foreground">{metrics.loading}</p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:gap-5 2xl:grid-cols-3">
        <Card className="lg:col-span-2 shadow-sm py-0">
          <CardHeader className="flex flex-col gap-3 border-b border-border py-4 sm:flex-row sm:items-stretch sm:justify-between sm:gap-0 sm:py-0">
            <div className="flex flex-col gap-1 sm:py-4">
              <CardTitle className="font-headline-sm text-[clamp(1rem,2vw,1.15rem)]">
                {metrics.chartRegistrations}
              </CardTitle>
              <CardDescription className="text-body-sm">
                {registrationsHint}
              </CardDescription>
            </div>
            <div className="flex w-full flex-col border-t border-border sm:w-auto sm:flex-row sm:border-t-0 sm:border-l">
              {(["abogado", "cliente"] as const).map((key) => {
                const active = activeSeries.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    data-active={active}
                    onClick={() => toggleSeries(key)}
                    className={cn(
                      "relative flex flex-1 flex-col justify-center gap-0.5 border-t border-border px-4 py-3 text-left transition-colors first:border-t-0 sm:border-t-0 sm:border-l sm:px-6 sm:py-4 sm:first:border-l-0",
                      "hover:bg-muted/50 data-[active=true]:bg-muted/80",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute inset-y-0 left-0 w-0.5 sm:w-1",
                        !active && "hidden",
                      )}
                      style={{
                        background:
                          key === "abogado"
                            ? "var(--chart-1)"
                            : "var(--chart-3)",
                      }}
                    />
                    <span className="text-label-caps text-muted-foreground uppercase tracking-wide">
                      {registrationsConfig[key]?.label}
                    </span>
                    <span className="font-display-lg text-[clamp(1.25rem,2.5vw,1.75rem)] leading-none tabular-nums text-card-foreground">
                      {seriesTotals[key].toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardHeader>
          <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
            {seriesTotals.abogado + seriesTotals.cliente > 0 ? (
              <ChartContainer
                config={registrationsConfig}
                className="aspect-auto h-[min(40vw,16rem)] w-full min-h-48 sm:min-h-56"
              >
                <LineChart
                  data={registrationsSeries}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="desde"
                    tickFormatter={(day: string) => formatTick(day, grouping, locale)}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={24}
                  />
                  <YAxis
                    allowDecimals={false}
                    width={32}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(_, payload) =>
                          payload?.[0] ? formatRange(payload[0].payload as SeriesPoint, locale) : ""
                        }
                      />
                    }
                  />
                  {showAbogado ? (
                    <Line
                      type="monotone"
                      dataKey="abogado"
                      stroke="var(--color-abogado)"
                      strokeWidth={2.5}
                      dot={showDots}
                      activeDot={{ r: 4 }}
                    />
                  ) : null}
                  {showCliente ? (
                    <Line
                      type="monotone"
                      dataKey="cliente"
                      stroke="var(--color-cliente)"
                      strokeWidth={2.5}
                      dot={showDots}
                      activeDot={{ r: 4 }}
                    />
                  ) : null}
                </LineChart>
              </ChartContainer>
            ) : (
              <ChartEmpty label={metrics.chartEmpty} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline-sm text-[clamp(1rem,2vw,1.15rem)]">
              {metrics.chartPlans}
            </CardTitle>
            {range ? (
              <CardDescription className="text-body-sm">{metrics.period.notFiltered}</CardDescription>
            ) : null}
          </CardHeader>
          <CardContent>
            {plansPie.series.some((plan) => plan.total > 0) ? (
              <ChartContainer
                config={plansPie.config}
                className="mx-auto aspect-square w-full max-w-[min(100%,18rem)] min-h-48 sm:max-w-72"
              >
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel nameKey="plan" />}
                  />
                  <Pie
                    data={plansPie.series}
                    dataKey="total"
                    nameKey="plan"
                    strokeWidth={0}
                  >
                    <LabelList
                      dataKey="total"
                      className="fill-background"
                      stroke="none"
                      fontSize={12}
                      // Un plan sin nadie sale en la leyenda, pero sin un «0» suelto sobre el gráfico
                      formatter={(value: unknown) => (value ? String(value) : "")}
                    />
                  </Pie>
                  <ChartLegend
                    // Del plan más barato al más caro, no por orden alfabético
                    itemSorter={null}
                    content={
                      <ChartLegendContent
                        nameKey="plan"
                        className="-translate-y-1 flex-wrap gap-2"
                      />
                    }
                  />
                </PieChart>
              </ChartContainer>
            ) : (
              <ChartEmpty label={metrics.chartEmpty} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline-sm text-[clamp(1rem,2vw,1.15rem)]">
              {metrics.chartCategories}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categorySeries.length > 0 ? (
              <ChartContainer
                config={categoriesConfig}
                className="aspect-auto h-56 w-full min-h-48 sm:h-64"
              >
                <BarChart
                  data={categorySeries}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 8, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={96}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="total"
                    fill="var(--color-total)"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={22}
                    activeBar={{ fill: "var(--chart-2)" }}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <ChartEmpty label={metrics.chartEmpty} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline-sm text-[clamp(1rem,2vw,1.15rem)]">
              {metrics.chartTopProvinces}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {provinceSeries.length > 0 ? (
              <ChartContainer
                config={provincesConfig}
                className="aspect-auto h-56 w-full min-h-48 sm:h-64"
              >
                <BarChart
                  data={provinceSeries}
                  margin={{ top: 8, right: 8, left: 0, bottom: 28 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    angle={-28}
                    textAnchor="end"
                    height={48}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    width={28}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="total"
                    fill="var(--color-total)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                    activeBar={{ fill: "var(--chart-5)" }}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <ChartEmpty label={metrics.chartEmpty} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline-sm text-[clamp(1rem,2vw,1.15rem)]">
              {metrics.chartTopFirms}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {firmsSeries.length > 0 ? (
              <FirmsRankingList rows={firmsSeries} viewsLabel={metrics.views} />
            ) : (
              <ChartEmpty label={metrics.chartEmpty} />
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </section>
  );
}

function CardDescriptionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="truncate text-label-caps uppercase tracking-wide">
      {children}
    </span>
  );
}

function ChartEmpty({ label }: { label: string }) {
  return (
    <div className="flex h-48 items-center justify-center rounded-xl bg-muted/60 text-body-md text-muted-foreground sm:h-56">
      {label}
    </div>
  );
}

/** Ranking compacto (mitad de fila junto a provincias; scroll si crece). */
function FirmsRankingList({
  rows,
  viewsLabel,
}: {
  rows: RankRow[];
  viewsLabel: string;
}) {
  const max = Math.max(...rows.map((r) => r.total), 1);

  return (
    <ol className="flex max-h-56 min-h-48 flex-col gap-2.5 overflow-y-auto select-none sm:max-h-64 sm:gap-3">
      {rows.map((row, index) => {
        const pct = Math.max(4, Math.round((row.total / max) * 100));
        return (
          <li
            key={`${row.name}-${index}`}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-1 sm:gap-x-3"
          >
            <span
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-container/10 text-label-sm font-semibold tabular-nums text-primary-container sm:size-7"
              aria-hidden
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="truncate text-body-sm font-medium text-card-foreground sm:text-body-md">
                {row.name}
              </p>
              <div
                className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted sm:h-2"
                role="presentation"
              >
                <div
                  className="h-full rounded-full bg-chart-2 transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            <span
              className="shrink-0 text-right text-body-sm tabular-nums text-muted-foreground"
              title={viewsLabel}
            >
              {row.total}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
