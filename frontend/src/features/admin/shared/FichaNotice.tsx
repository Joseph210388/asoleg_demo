import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { fichaButtonClass } from "@/features/admin/shared/FichaDialog";

type FichaNoticeProps = {
  text: string;
  action: string;
  onAction: () => void;
};

/** Aviso dentro de una ficha que explica qué falta y lleva a donde se resuelve. */
export function FichaNotice({ text, action, onAction }: FichaNoticeProps) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-xl border border-secondary/35 bg-secondary-container/30 p-4 sm:col-span-2 sm:flex-row sm:items-center">
      <p className="flex min-w-0 flex-1 items-start gap-3 text-body-md text-on-secondary-container">
        <MaterialIcon name="info" className="shrink-0 text-xl" />
        {text}
      </p>
      <button type="button" onClick={onAction} className={`${fichaButtonClass} shrink-0 border border-primary text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}>
        {action}
      </button>
    </div>
  );
}
