"use client";

import { useI18n } from "@/i18n/I18nProvider";

type InlineEditFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  disabled?: boolean;
  inputLabel: string;
};

/**
 * Campo de texto con botones Guardar / Cancelar para edición en tabla.
 */
export function InlineEditField({
  value,
  onChange,
  onSave,
  onCancel,
  disabled = false,
  inputLabel,
}: InlineEditFieldProps) {
  const { dictionary } = useI18n();
  const { table } = dictionary.admin;

  return (
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="min-h-10 w-full min-w-0 rounded-lg border border-outline bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
        aria-label={inputLabel}
      />
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={disabled}
          className="min-h-10 rounded-lg bg-primary px-3 py-2 text-body-md font-medium text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {table.save}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={disabled}
          className="min-h-10 rounded-lg border border-outline px-3 py-2 text-body-md font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
        >
          {table.cancel}
        </button>
      </div>
    </div>
  );
}
