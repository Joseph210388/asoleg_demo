"use client";

import { SearchSelect } from "@/components/ui/SearchSelect";
import { useTowns } from "@/features/locations/regions";
import { useI18n } from "@/i18n/I18nProvider";

type TownSelectProps = {
  /** La lista de poblaciones depende de ella */
  province: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string | null;
};

/** Población (municipio) elegida de la lista oficial de la provincia. */
export function TownSelect({ province, disabled, ...props }: TownSelectProps) {
  const { locale, dictionary } = useI18n();
  const { form } = dictionary.lawyers.verification;
  const { options, loading } = useTowns(province, locale);
  const placeholder = !province ? form.cityPlaceholderDisabled : loading ? form.cityLoading : form.cityPlaceholder;
  return <SearchSelect {...props} options={options} placeholder={placeholder} disabled={disabled || !province || loading} />;
}
