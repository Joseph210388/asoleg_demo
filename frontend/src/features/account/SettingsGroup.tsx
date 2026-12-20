import { SectionTitle } from "@/components/ui/SectionTitle";

export type SettingsOption<Id extends string> = { id: Id; title: string; description: string };

type SettingsGroupProps<Id extends string> = {
  title: string;
  options: readonly SettingsOption<Id>[];
  /** `trigger` es la fila pulsada, para poder devolverle el foco al cerrar lo que abra */
  onSelect: (id: Id, trigger: HTMLButtonElement) => void;
};

/** Tarjeta de Configuración: un título y, debajo, las opciones que abren cada ajuste. */
export function SettingsGroup<Id extends string>({ title, options, onSelect }: SettingsGroupProps<Id>) {
  return (
    <section className="flex min-w-0 flex-col rounded-2xl border border-outline-variant/70 bg-surface-container-lowest p-5 shadow-[0_8px_28px_rgba(13,28,50,0.06)] sm:p-6">
      <SectionTitle>{title}</SectionTitle>
      <ul className="mt-4 flex flex-col divide-y divide-outline-variant/50">
        {options.map((option) => (
          <li key={option.id} className="py-1 first:pt-0 last:pb-0">
            <button
              type="button"
              onClick={(event) => onSelect(option.id, event.currentTarget)}
              className="group flex min-h-11 w-full flex-col items-start rounded-lg px-1 py-3 text-left outline-none transition-colors hover:bg-primary-container/5 focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="text-body-md font-semibold text-on-surface group-hover:text-primary-container">{option.title}</span>
              <span className="mt-0.5 text-body-sm text-on-surface-variant">{option.description}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
