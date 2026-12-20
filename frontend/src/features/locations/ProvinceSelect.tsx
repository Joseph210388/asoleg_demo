"use client";

import { SearchSelect } from "@/components/ui/SearchSelect";
import { useProvinces } from "@/features/locations/regions";
import { useI18n } from "@/i18n/I18nProvider";

type ProvinceSelectProps = {
  value: string;
  onChange: (value: string) => void;
  className: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string | null;
};

/** Provincia elegida de la lista oficial. */
export function ProvinceSelect(props: ProvinceSelectProps) {
  const { locale, dictionary } = useI18n();
  const { options } = useProvinces(locale);
  return <SearchSelect {...props} options={options} placeholder={dictionary.lawyers.verification.form.provincePlaceholder} />;
}
