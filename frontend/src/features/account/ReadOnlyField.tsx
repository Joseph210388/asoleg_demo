import { popupLabelClass } from "@/features/account/popup-styles";

/** Dato que se puede consultar pero no cambiar, en los popups de perfil. */
export function ReadOnlyField({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className={`${popupLabelClass} ${className}`}>
      {label}
      <p className="min-h-11 break-words rounded-lg bg-surface-container px-3.5 py-2.5 font-normal text-on-surface">{value}</p>
    </div>
  );
}
