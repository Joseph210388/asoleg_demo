import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

type PopupHeaderProps = {
  title: string;
  /** Debe coincidir con el aria-labelledby del popup */
  titleId: string;
  icon?: string;
  onClose: () => void;
  closeLabel: string;
  subtitle?: ReactNode;
  /** Etiqueta de estado junto al título */
  badge?: ReactNode;
};

/** Cabecera azul común a todos los popups de la web. */
export function PopupHeader({ title, titleId, icon, onClose, closeLabel, subtitle, badge }: PopupHeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 bg-primary-container px-4 py-3 text-on-primary sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon ? (
          // Las fichas (con subtítulo) enmarcan el icono
          <span className={`flex shrink-0 items-center justify-center ${subtitle ? "size-11 rounded-lg border border-white/20 bg-white/5 text-secondary-container" : ""}`}>
            <MaterialIcon name={icon} className="text-headline-sm" />
          </span>
        ) : null}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 id={titleId} className="font-display-lg text-headline-sm">{title}</h2>
            {badge}
          </div>
          {subtitle ? <p className="text-sm text-on-primary/70">{subtitle}</p> : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10"
        aria-label={closeLabel}
      >
        <MaterialIcon name="close" />
      </button>
    </header>
  );
}
