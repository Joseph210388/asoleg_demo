import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { PLAN_PERKS, type Perk } from "@/features/planes/plan-perks";
import { useI18n } from "@/i18n/I18nProvider";

/** Lista completa de ventajas de un plan, con las que no incluye en gris para poder comparar. */
export function PerkList({ tier }: { tier: keyof Perk["values"] }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;

  return (
    <ul className="flex flex-col gap-2 border-t border-outline-variant/60 pt-3 text-sm">
      {PLAN_PERKS.map((perk) => {
        const value = perk.values[tier];
        const soon = value === "soon";
        return (
          <li key={perk.labelKey} className={`flex items-start gap-2 ${value === true || typeof value === "object" ? "text-on-surface" : "text-on-surface-variant/70"}`}>
            <MaterialIcon name={value === false ? "remove" : soon ? "schedule" : "check_circle"} className={`shrink-0 text-lg ${value === false || soon ? "" : "text-secondary"}`} />
            <span>
              {t[perk.labelKey]}
              {typeof value === "object" ? <strong className="block font-semibold">{t[value.text]}</strong> : null}
              {soon ? <span className="block">{t.perkSoon}</span> : null}
              {value === false ? <span className="sr-only">{dictionary.plans.comparisonNotIncluded}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
