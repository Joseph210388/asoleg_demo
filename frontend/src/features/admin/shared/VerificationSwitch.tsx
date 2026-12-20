import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Switch } from "@/components/ui/Switch";
import { fichaLabelClass } from "@/features/admin/shared/FichaDialog";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { useI18n } from "@/i18n/I18nProvider";

type VerificationSwitchProps = {
  /** Lo que hay guardado en el servidor */
  saved: boolean;
  /** Lo que quedará al guardar */
  checked: boolean;
  /** false si, una vez verificado, no se puede quitar */
  reversible?: boolean;
  disabled?: boolean;
  /** Por qué no se puede verificar ahora; quitar la verificación sigue permitido */
  lockedReason?: string | null;
  onChange: (checked: boolean) => void;
  verifiedHint: string;
  unverifiedHint: string;
};

/** Estado de verificación de una ficha: se cambia aquí y se aplica al guardar. */
export function VerificationSwitch({ saved, checked, reversible = true, disabled = false, lockedReason = null, onChange, verifiedHint, unverifiedHint }: VerificationSwitchProps) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.ficha;
  const locked = Boolean(lockedReason) && !saved;
  const hint = locked ? lockedReason : checked === saved ? (checked ? verifiedHint : unverifiedHint) : checked ? t.approveHint : t.revokeHint;

  return (
    <div className={`${fichaLabelClass} sm:col-span-2`}>
      {t.verificationState}
      <label className="flex items-center gap-3 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 normal-case">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${checked ? verifiedToneClass : "bg-surface-container text-on-surface-variant"}`}>
          <MaterialIcon name={checked ? "verified" : "schedule"} className="text-lg" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-md font-semibold text-on-surface">{checked ? t.verifiedYes : t.verifiedNo}</span>
          <span className="block text-sm font-normal tracking-normal text-on-surface-variant">
            {hint}
          </span>
        </span>
        <Switch checked={checked} disabled={disabled || locked || (saved && !reversible)} onChange={(event) => onChange(event.target.checked)} />
      </label>
    </div>
  );
}
