import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useI18n } from "@/i18n/I18nProvider";

/** Lo que se desbloquea al pagar. Sin cifras de ejemplo: parecerían datos del abogado. */
export function StatsTeaser({ onUpgrade }: { onUpgrade: () => void }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const perks = [
    { icon: "trending_up", text: t.statsPerkViews },
    { icon: "bar_chart", text: t.statsPerkMessages },
    { icon: "groups", text: t.statsPerkTeam },
  ];

  return (
    <section aria-labelledby="stats-teaser-title" className="flex flex-col gap-5 rounded-2xl border border-secondary/30 bg-surface-container-lowest p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <SectionTitle id="stats-teaser-title">{t.statsTeaserTitle}</SectionTitle>
        <p className="text-body-md text-on-surface-variant">{t.statsTeaserText}</p>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {perks.map((perk) => (
          <li key={perk.icon} className="flex items-center gap-3 text-body-md text-on-surface">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-secondary">
              <MaterialIcon name={perk.icon} className="text-xl" />
            </span>
            {perk.text}
          </li>
        ))}
      </ul>
      <button type="button" onClick={onUpgrade} className="min-h-11 rounded-lg bg-primary-container px-5 text-body-md font-semibold text-on-primary sm:self-start">
        {t.statsTeaserCta}
      </button>
    </section>
  );
}
