"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

type AdminTableRowActionsProps = {
  /** Cómo se nombra la fila al leer en voz alta o al pasar el ratón por un icono */
  entityLabel: string;
  /** Solo salen los iconos de las acciones que se pasan */
  onMail?: () => void;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  disableView?: boolean;
  disableEdit?: boolean;
  disableDelete?: boolean;
  /** Acciones propias de una tabla (aprobar, guardar…), delante de las comunes */
  extra?: readonly RowAction[];
};

type RowAction = {
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
};

const tones = {
  normal: "text-primary hover:bg-surface-container",
  danger: "text-error hover:bg-error-container/30",
};

const buttonClass = "inline-flex size-9 pointer-coarse:size-11 items-center justify-center rounded-lg transition-colors disabled:opacity-40";

/** Iconos ver ficha (hoja), editar (lápiz) y eliminar (papelera roja) de las tablas del admin. */
export function AdminTableRowActions({
  entityLabel,
  onMail,
  onView,
  onEdit,
  onDelete,
  disableView,
  disableEdit,
  disableDelete,
  extra = [],
}: AdminTableRowActionsProps) {
  const { dictionary } = useI18n();
  const { table } = dictionary.admin;

  const named = (label: string) => label.replace("{entity}", entityLabel);
  const actions = [
    ...extra,
    { icon: "mail", label: named(table.mailEntity), onClick: onMail },
    { icon: "description", label: named(table.viewEntity), onClick: onView, disabled: disableView },
    { icon: "edit", label: named(table.editEntity), onClick: onEdit, disabled: disableEdit },
    { icon: "delete", label: named(table.deleteEntity), onClick: onDelete, disabled: disableDelete, danger: true },
  ];

  return (
    // Una fila en escritorio; en móvil se parte de dos en dos para que la columna fija no se coma la pantalla
    <div className="flex w-max items-center gap-0.5 max-sm:max-w-[5.75rem] max-sm:flex-wrap">
      {actions.map(({ icon, label, onClick, disabled, danger }) => {
        if (!onClick) return null;
        return (
          <button key={icon} type="button" onClick={onClick} disabled={disabled} className={`${buttonClass} ${danger ? tones.danger : tones.normal}`} aria-label={label} title={label}>
            <MaterialIcon name={icon} className="text-xl" />
          </button>
        );
      })}
    </div>
  );
}
