import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

type ChatEmptyStateProps = {
  icon: string;
  text: ReactNode;
  /** Siguiente paso que se le ofrece a la persona, si lo hay */
  action?: ReactNode;
};

/** Hueco sin contenido del chat: icono, explicación y, si procede, qué hacer ahora. */
export function ChatEmptyState({ icon, text, action }: ChatEmptyStateProps) {
  return (
    <div className="m-auto flex flex-col items-center gap-3 px-4 py-8 text-center text-on-surface-variant">
      <span className="flex size-14 items-center justify-center rounded-full bg-surface-container">
        <MaterialIcon name={icon} className="text-2xl" />
      </span>
      <p className="max-w-sm text-body-md text-pretty">{text}</p>
      {action}
    </div>
  );
}
