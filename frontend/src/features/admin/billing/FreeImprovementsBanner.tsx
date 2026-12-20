"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { useI18n } from "@/i18n/I18nProvider";
import { toastService } from "@/lib/toast.service";

type Improvement = { organizationId: number; nombre: string };
type ApplyResult = { applied: number; mail: { configured: boolean; sent: number; failed: string[] } | null };

/** Cuentas cuyo plan ha mejorado sin costar más: el admin se lo activa a todas y les avisa. */
export function FreeImprovementsBanner({ onApplied }: { onApplied: () => void }) {
  const { billing: t, mail } = useI18n().dictionary.admin;
  const [accounts, setAccounts] = useState<Improvement[]>([]);
  const [notify, setNotify] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      adminRequest<Improvement[]>("/cobros/mejoras")
        .then(setAccounts)
        // El aviso es un extra: la tabla de cobros funciona sin él
        .catch(() => setAccounts([])),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  if (accounts.length === 0) return null;

  const apply = async () => {
    setConfirming(false);
    setBusy(true);
    try {
      const result = await adminRequest<ApplyResult>("/cobros/mejoras", "POST", { notify });
      toastService.success(t.improvementsApplied.replace("{count}", String(result.applied)));
      if (result.mail && !result.mail.configured) toastService.error(mail.notConfigured);
      else if (result.mail?.failed.length) toastService.error(mail.failed.replace("{names}", result.mail.failed.join(", ")));
      await load();
      onApplied();
    } catch (caught) {
      toastService.error((caught as Error).message || t.loadError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-6 flex flex-col gap-3 rounded-xl border border-secondary/40 bg-secondary-container/20 p-4">
      <p className="font-semibold text-on-surface">{t.improvementsTitle.replace("{count}", String(accounts.length))}</p>
      <p className="text-body-sm text-on-surface-variant">{accounts.map((account) => account.nombre).join(", ")}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-2 text-body-md text-on-surface">
          <input type="checkbox" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
          {t.improvementsNotify}
        </label>
        <button type="button" onClick={() => setConfirming(true)} disabled={busy} className={`${fichaButtonClass} bg-primary-container text-on-primary`}>
          {t.improvementsApply}
        </button>
      </div>
      <ConfirmDialog
        open={confirming}
        icon="upgrade"
        title={t.improvementsApply}
        message={t.improvementsConfirm.replace("{count}", String(accounts.length))}
        confirmLabel={t.improvementsApply}
        onConfirm={() => void apply()}
        onCancel={() => setConfirming(false)}
      />
    </section>
  );
}
