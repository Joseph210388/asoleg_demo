"use client";

import { MultiSelectDropdown } from "@/components/ui/MultiSelectDropdown";
import { toggleModality, toModalityOptions, type ModalityOption } from "@/features/bufetes/modality";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

type ModalitySelectProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

/** Modalidad del despacho, igual en el panel del abogado y en el del admin. */
export function ModalitySelect({ value, onChange, disabled }: ModalitySelectProps) {
  const t = useI18n().dictionary.professional;

  const toggle = (option: ModalityOption) => {
    const next = toggleModality(value, option);
    if (next) onChange(next);
    else toastService.error(t.modalityNeedOne);
  };

  return (
    <MultiSelectDropdown<ModalityOption>
      label={t.firmModality}
      placeholder={t.firmModality}
      options={[
        { id: "presencial", label: t.modalityPresencial },
        { id: "online", label: t.modalityOnline },
      ]}
      selected={toModalityOptions(value)}
      onToggle={toggle}
      disabled={disabled}
    />
  );
}
