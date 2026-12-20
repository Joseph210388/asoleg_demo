import { MaterialIcon } from "@/components/ui/MaterialIcon";
import type { FirmStatsMetric } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

type Growth = { icon: string; tone: string; text: string };

function useGrowth({ current, previous }: FirmStatsMetric): Growth {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const flat = "text-on-surface-variant";
  if (current === previous) return { icon: "trending_flat", tone: flat, text: t.statsSame };
  // Sin periodo anterior no hay porcentaje posible: sería dividir entre cero
  if (previous === 0) return { icon: "trending_up", tone: "text-emerald-800", text: t.statsFirstData };
  // El sentido sale de las cifras y no del porcentaje: una subida mínima redondea a 0
  const up = current > previous;
  const rounded = Math.round((Math.abs(current - previous) / previous) * 100);
  const percent = rounded === 0 ? "<1" : String(rounded);
  return up
    ? { icon: "trending_up", tone: "text-emerald-800", text: t.statsUp.replace("{percent}", percent) }
    : { icon: "trending_down", tone: "text-error", text: t.statsDown.replace("{percent}", percent) };
}

export function StatTile({ label, metric }: { label: string; metric: FirmStatsMetric }) {
  const { locale } = useI18n();
  const growth = useGrowth(metric);
  return (
    <article className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4 sm:p-5">
      <h3 className="text-body-md text-on-surface-variant">{label}</h3>
      <p className="mt-1 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-tight tabular-nums text-on-surface">
        {metric.current.toLocaleString(locale)}
      </p>
      <p className={`mt-1 flex items-start gap-1.5 text-sm font-medium ${growth.tone}`}>
        <MaterialIcon name={growth.icon} className="text-lg" />
        {growth.text}
      </p>
    </article>
  );
}
