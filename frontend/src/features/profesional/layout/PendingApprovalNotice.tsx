"use client";

import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

/** Aviso ámbar de cuenta pendiente: se usa en Inicio y en las páginas bloqueadas. */
export function PendingApprovalNotice({ title, body, children }: { title?: string; body?: string; children?: ReactNode }) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;

  return (
    <section role="status" className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
      <MaterialIcon name="schedule" className="shrink-0 text-amber-800" />
      <div>
        <p className="font-semibold text-on-surface">{title ?? t.pendingApprovalTitle}</p>
        <p className="mt-1 text-body-md text-on-surface-variant">{body ?? t.pendingApprovalBody}</p>
        {children ? <div className="mt-3 flex">{children}</div> : null}
      </div>
    </section>
  );
}
