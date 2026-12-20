"use client";

import { Switch } from "@/components/ui/Switch";
import { useFirmAction } from "@/features/profesional/despacho/use-firm-action";
import { profesionalPanelService, type ProfesionalFirm } from "@/features/profesional/services/profesional-panel.service";
import { useI18n } from "@/i18n/I18nProvider";

type FirmActiveSwitchProps = { firm: ProfesionalFirm; onToggled?: (active: boolean) => void };

/** Interruptor que publica o retira el despacho. Solo para su titular. */
export function FirmActiveSwitch({ firm, onToggled }: FirmActiveSwitchProps) {
  const { dictionary } = useI18n();
  const t = dictionary.professional;
  const { busy, run } = useFirmAction();
  const active = !firm.locked && !firm.deactivated;

  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-body-md text-on-surface">
      <Switch
        checked={active}
        disabled={busy}
        onChange={(event) => {
          const next = event.target.checked;
          void run(() => profesionalPanelService.setDespachoActivo(firm.id, next), next ? t.firmActivated : t.firmDeactivatedDone, () => onToggled?.(next));
        }}
      />
      {active ? t.firmActive : t.firmDeactivated}
    </label>
  );
}
