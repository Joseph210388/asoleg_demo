"use client";

import { useState, type ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { FirmStatsDay, FirmStatsSpecialty } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

// Con más barras los rótulos dejan de leerse en una tarjeta estrecha: el resto se suma en «Otras»
const MAX_SPECIALTY_BARS = 6;

const chartClass = "absolute inset-0 aspect-auto";

type ChartCardProps = {
  title: string;
  empty: boolean;
  controls: ReactNode;
  children: ReactNode;
};

/** Marco común de las gráficas: título, controles opcionales y estado vacío. */
function ChartCard({ title, empty, controls, children }: ChartCardProps) {
  const { dictionary } = useI18n();
  return (
    <article className="flex min-w-0 flex-1 flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4 sm:p-5">
      <div className="@container">
        <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
          <h3 className="text-body-md font-semibold text-on-surface">{title}</h3>
          {controls}
        </div>
      </div>
      {empty ? (
        <p className="flex min-h-52 flex-1 items-center justify-center rounded-xl bg-surface-container px-4 text-center text-body-md text-on-surface-variant">
          {dictionary.professional.statsChartEmpty}
        </p>
      ) : (
        // La gráfica ocupa en absoluto el hueco: recharts necesita un alto definido y así crece con la tarjeta
        <div className="relative min-h-52 flex-1">{children}</div>
      )}
    </article>
  );
}

function DailyChart({ series, dataKey }: { series: FirmStatsDay[]; dataKey: "views" | "messages" }) {
  const { dictionary, locale } = useI18n();
  const t = dictionary.professional;
  const formatDay = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "short" });
  const config = {
    views: { label: t.statsViewsChart, color: "var(--chart-2)" },
    messages: { label: t.statsMessagesChart, color: "var(--chart-2)" },
  };
  const color = `var(--color-${dataKey})`;
  const Chart = dataKey === "views" ? AreaChart : BarChart;

  return (
    <ChartContainer config={config} className={chartClass}>
      <Chart data={series} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatDay} tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} />
        <YAxis allowDecimals={false} width={28} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, payload) => formatDay(String(payload?.[0]?.payload?.date))} />} />
        {dataKey === "views" ? (
          <Area dataKey={dataKey} type="monotone" stroke={color} strokeWidth={2} fill={color} fillOpacity={0.12} />
        ) : (
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={24} />
        )}
      </Chart>
    </ChartContainer>
  );
}

type SpecialtyTickProps = { x?: number | string; y?: number | string; payload?: { value: string } };

/** Rótulo en HTML: el texto SVG de recharts no sabe cortar a dos líneas. El nombre entero sale en el tooltip. */
function SpecialtyTick({ x = 0, y = 0, payload }: SpecialtyTickProps) {
  return (
    <foreignObject x={Number(x) - 104} y={Number(y) - 14} width={100} height={28}>
      <div className="flex h-full items-center justify-end">
        <span className="line-clamp-2 text-right text-xs leading-[0.875rem] text-muted-foreground [overflow-wrap:anywhere]">{payload?.value}</span>
      </div>
    </foreignObject>
  );
}

function SpecialtyChart({ specialties }: { specialties: FirmStatsSpecialty[] }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  // Llegan ordenadas de más a menos; solo se agrupa si sobran, para no dejar un «Otras» de una sola
  const visible = specialties.length > MAX_SPECIALTY_BARS ? specialties.slice(0, MAX_SPECIALTY_BARS - 1) : specialties;
  const rest = specialties.slice(visible.length).reduce((sum, row) => sum + row.total, 0);
  const data = visible.map((row) => ({ name: row.name ?? t.statsSpecialtyNone, total: row.total }));
  if (rest > 0) data.push({ name: t.statsSpecialtyOther, total: rest });
  const config = { total: { label: t.statsSpecialtySeries, color: "var(--chart-2)" } };

  return (
    <ChartContainer config={config} className={chartClass}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }} accessibilityLayer>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis type="category" dataKey="name" width={104} interval={0} tick={<SpecialtyTick />} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="total" fill="var(--color-total)" radius={[0, 4, 4, 0]} maxBarSize={24} />
      </BarChart>
    </ChartContainer>
  );
}

type View = "views" | "messages" | "specialties";

type StatsChartsProps = { series: FirmStatsDay[]; specialties: FirmStatsSpecialty[] };

/** Una gráfica cada vez: la pestaña ya dice qué se mide, así que no hace falta leyenda. */
export function StatsCharts({ series, specialties }: StatsChartsProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const [view, setView] = useState<View>("views");
  const empty = view === "specialties" ? specialties.length === 0 : !series.some((day) => day[view] > 0);

  return (
    <ChartCard
      title={t.statsDailyTitle}
      empty={empty}
      controls={
        <SegmentedControl<View>
          label={t.statsDailyLabel}
          value={view}
          onChange={setView}
          options={[
            { value: "views", label: t.statsDailyViews },
            { value: "messages", label: t.statsDailyMessages },
            { value: "specialties", label: t.statsDailySpecialties },
          ]}
        />
      }
    >
      {view === "specialties" ? <SpecialtyChart specialties={specialties} /> : <DailyChart series={series} dataKey={view} />}
    </ChartCard>
  );
}
