"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

// Se abre en su propia web y no incrustado: el censo rechaza las llamadas desde portales no autorizados
const CENSUS_URL = "https://www.abogacia.es/servicios-abogacia/censo-de-letrados/";

type IdentityCheckProps = {
  firstName: string | null;
  lastName: string | null;
  barNumber: string | null;
  barAssociation: string | null;
  /** Sin ella la pestaña es solo de consulta, como en un abogado ya verificado */
  confirmation?: { checked: boolean; onChange: (checked: boolean) => void };
};

/** Las dos comprobaciones antes de aprobar: que el abogado existe y que es quien se ha registrado. */
export function IdentityCheck({ firstName, lastName, barNumber, barAssociation, confirmation }: IdentityCheckProps) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.ficha;

  // En el mismo orden que el formulario del censo, para ir pegando de izquierda a derecha
  const fields = [
    { label: t.firstName, value: firstName },
    { label: t.lastName, value: lastName },
    { label: dictionary.admin.table.colegiado, value: barNumber },
    { label: t.barAssociation, value: barAssociation },
  ];

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toastService.success(t.censusCopied.replace("{value}", value));
    } catch {
      toastService.error(t.censusCopyError);
    }
  };

  return (
    <section className="min-w-0 sm:col-span-2">
      <SectionTitle>{t.identityTitle}</SectionTitle>
      <p className="mt-1 text-body-md text-on-surface-variant">{t.identitySteps}</p>
      <ul className="mt-3 divide-y divide-outline-variant/60 rounded-xl border border-outline-variant/60">
        {fields.map(({ label, value }) => (
          <li key={label} className="flex items-center gap-3 py-1 pr-1 pl-4">
            <div className="grid min-w-0 flex-1 gap-x-3 sm:grid-cols-[10rem_1fr] sm:items-baseline">
              <span className="text-label-caps uppercase text-on-surface-variant">{label}</span>
              <span className={`text-body-md break-words ${value ? "font-semibold text-on-surface" : "text-on-surface-variant"}`}>
                {value || t.barAssociationEmpty}
              </span>
            </div>
            {value ? (
              <button
                type="button"
                onClick={() => void copy(value)}
                aria-label={t.censusCopy.replace("{field}", label)}
                className="grid size-11 shrink-0 place-items-center rounded-lg text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary"
              >
                <MaterialIcon name="content_copy" className="text-xl" />
              </button>
            ) : (
              <span className="size-11 shrink-0" />
            )}
          </li>
        ))}
      </ul>
      {barNumber ? null : (
        <p className="mt-3 flex items-start gap-2 text-body-md text-error">
          <MaterialIcon name="warning" className="text-xl" />
          {t.censusMissingNumber}
        </p>
      )}
      <a href={CENSUS_URL} target="_blank" rel="noreferrer" className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full border border-primary bg-primary-container px-5 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <MaterialIcon name="open_in_new" className="text-lg" />
        {t.censusLink}
      </a>
      {confirmation ? (
        <label className="mt-3 flex min-h-11 items-start gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 text-body-md text-on-surface">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" checked={confirmation.checked} onChange={(event) => confirmation.onChange(event.target.checked)} />
          {t.identityConfirm}
        </label>
      ) : null}
    </section>
  );
}
