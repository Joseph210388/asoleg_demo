"use client";

import type { ReactNode } from "react";
import { AdminPageHeading } from "@/features/admin/layout/AdminPageHeading";
import {
  getAdminSectionIcon,
  type AdminSectionIcon,
} from "@/features/admin/layout/admin-panel-sections";
import type { Dictionary } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/I18nProvider";

type AdminSectionId = keyof Dictionary["admin"]["sections"];

type AdminPageHeaderProps = {
  /** Id de sección: resuelve título (i18n) e icono del menú. */
  sectionId: AdminSectionId;
  /** Texto breve bajo el título; no mostrar detalles técnicos de API/tablas. */
  subtitle?: ReactNode;
  /** Override opcional del icono (p. ej. popups embebidos). */
  icon?: AdminSectionIcon | string;
};

/**
 * Cabecera común de listados del panel admin (título + icono + toolbar).
 * Sin botón «Actualizar»: tras crear/editar/borrar cada página recarga sola.
 */
export function AdminPageHeader({ sectionId, subtitle, icon }: AdminPageHeaderProps) {
  const { dictionary } = useI18n();
  const title = dictionary.admin.sections[sectionId];
  const resolvedIcon = icon ?? getAdminSectionIcon(sectionId);

  return (
    <AdminPageHeading title={title} icon={resolvedIcon} subtitle={subtitle} />
  );
}
