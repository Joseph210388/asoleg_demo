"use client";

import { Reorder, useDragControls } from "framer-motion";
import { DROPDOWN_ICON_BUTTON_SIZE } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

type ColumnsMenuItemProps = {
  id: string;
  label: string;
  visible: boolean;
  /** No se puede ocultar: es la columna que identifica la fila o la última que queda visible. */
  fixedVisible: boolean;
  title?: string;
  buttonClassName: string;
  onToggle: () => void;
  /** Desplaza la fila una posición: -1 sube y 1 baja. */
  onStep: (step: -1 | 1) => void;
};

const keySteps: Partial<Record<string, -1 | 1>> = { ArrowUp: -1, ArrowDown: 1 };

/** Fila del panel de columnas: el ojo muestra u oculta y el asa la arrastra. */
export function ColumnsMenuItem({ id, label, visible, fixedVisible, title, buttonClassName, onToggle, onStep }: ColumnsMenuItemProps) {
  const t = useI18n().dictionary.admin.table;
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      className="relative flex items-center rounded-lg bg-surface-container-lowest"
    >
      <button type="button" aria-pressed={visible} aria-disabled={fixedVisible} title={title} onClick={onToggle} className={`${buttonClassName} min-w-0 flex-1 gap-2 px-2.5`}>
        <MaterialIcon name={visible ? "visibility" : "visibility_off"} className={`text-lg ${visible ? "text-primary-container" : "text-on-surface-variant"}`} />
        <span className={`min-w-0 [overflow-wrap:anywhere] ${visible ? "" : "text-on-surface-variant"}`}>{label}</span>
      </button>
      {/* touch-none: en móvil el gesto sobre el asa debe arrastrar la fila y no desplazar la lista */}
      <button
        type="button"
        aria-label={t.columnDrag.replace("{name}", label)}
        onPointerDown={(event) => controls.start(event)}
        onKeyDown={(event) => {
          const step = keySteps[event.key];
          if (!step) return;
          event.preventDefault();
          onStep(step);
        }}
        className={`${buttonClassName} ${DROPDOWN_ICON_BUTTON_SIZE} shrink-0 cursor-grab touch-none justify-center text-on-surface-variant active:cursor-grabbing`}
      >
        <MaterialIcon name="drag_indicator" className="text-lg" />
      </button>
    </Reorder.Item>
  );
}
