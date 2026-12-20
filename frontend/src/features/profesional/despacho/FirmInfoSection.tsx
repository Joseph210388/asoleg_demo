"use client";

import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { MultiSelectDropdown } from "@/components/ui/MultiSelectDropdown";
import { ModalitySelect } from "@/features/bufetes/ModalitySelect";
import { inputClass, labelClass } from "@/features/profesional/despacho/firm-field-styles";
import { DESCRIPTION_MAX, type FirmForm } from "@/features/profesional/despacho/firm-form";
import { FieldError } from "@/components/ui/FieldError";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

type FirmInfoSectionProps = {
  form: FirmForm;
  categories: string[];
  options: { id: number; name: string }[];
  canEdit: boolean;
  onChange: (changes: Partial<FirmForm>) => void;
};

/** Datos públicos del despacho: nombre, descripción, modalidad y especialidades. */
export function FirmInfoSection({ form, categories, options, canEdit, onChange }: FirmInfoSectionProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  // Con una sola opción no hay nada que elegir
  const choosable = options.length > 1;

  const toggle = (id: number) => {
    const next = form.categoriaIds.includes(id) ? form.categoriaIds.filter((current) => current !== id) : [...form.categoriaIds, id];
    if (next.length > 0) onChange({ categoriaIds: next });
    else toastService.error(t.specialtiesNeedOne);
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
      <label className={`${labelClass} md:col-span-2`}>
        {t.firmName}
        <input className={inputClass} value={form.name} disabled={!canEdit} onChange={(event) => onChange({ name: event.target.value })} required minLength={2} maxLength={150} />
        <FieldError />
      </label>
      <label className={labelClass}>
        <span className="flex justify-between gap-3">
          {t.firmDescription}
          <span className="normal-case">{t.characters.replace("{count}", String(form.description.length)).replace("{max}", String(DESCRIPTION_MAX))}</span>
        </span>
        <textarea className={`${inputClass} min-h-28 flex-1`} value={form.description} disabled={!canEdit} maxLength={DESCRIPTION_MAX} onChange={(event) => onChange({ description: event.target.value })} />
      </label>
      <div className="flex min-w-0 flex-col gap-4">
        <div className={labelClass}>
          {t.firmModality}
          <ModalitySelect value={form.modality} disabled={!canEdit} onChange={(modality) => onChange({ modality })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1">
            <p className="text-label-caps uppercase text-on-surface-variant">{t.firmSpecialtiesTitle}</p>
            <InfoTooltip label={t.specialtiesInfo} content={choosable ? t.specialtiesChoose : t.specialtiesNote} />
          </div>
          {choosable ? (
            <MultiSelectDropdown
              label={t.firmSpecialtiesTitle}
              placeholder={t.firmNoSpecialties}
              options={options.map((option) => ({ id: option.id, label: option.name }))}
              selected={form.categoriaIds}
              onToggle={toggle}
              disabled={!canEdit}
            />
          ) : categories.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {categories.map((name) => (
                <li key={name} className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-on-surface">{name}</li>
              ))}
            </ul>
          ) : (
            <p className="text-body-md text-on-surface-variant">{t.firmNoSpecialties}</p>
          )}
        </div>
      </div>
    </div>
  );
}
