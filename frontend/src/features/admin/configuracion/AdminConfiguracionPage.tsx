"use client";

import { PopupHeader } from "@/components/ui/PopupHeader";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SecuritySettings } from "@/features/account/SecuritySettings";
import { SettingsGroup, type SettingsOption } from "@/features/account/SettingsGroup";
import { ADMIN_PROFILE_UPDATED_EVENT } from "@/features/admin/layout/AdminAccountDialog";
import { AdminPageHeading } from "@/features/admin/layout/AdminPageHeading";
import { useAdminPanel } from "@/features/admin/layout/AdminPanelContext";
import {
  CONFIG_PANEL_ICONS,
  getAdminSectionIcon,
} from "@/features/admin/layout/admin-panel-sections";
import { AdminPlanesPage } from "@/features/admin/planes/AdminPlanesPage";
import { AdminRolesPage } from "@/features/admin/roles/AdminRolesPage";
import { MailTemplatesPanel } from "@/features/admin/configuracion/MailTemplatesPanel";
import {
  SmtpConfigPanel,
  type SmtpForm,
} from "@/features/admin/configuracion/SmtpConfigPanel";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { API_PATHS } from "@/lib/constants";
import { toastService } from "@/lib/toast.service";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

type ConfigPanel = "smtp" | "plantillas" | "roles" | "planes" | null;
type ConfigAction = Exclude<ConfigPanel, null> | "profile";

function isConfigPanel(value: string | null): value is Exclude<ConfigPanel, null> {
  return value === "smtp" || value === "plantillas" || value === "roles" || value === "planes";
}

type ConfigGroup = {
  id: string;
  title: string;
  options: SettingsOption<ConfigAction>[];
};

/** La cabecera del panel muestra datos de la cuenta: se le avisa para que los relea. */
function notifyProfileChanged() {
  window.dispatchEvent(new CustomEvent(ADMIN_PROFILE_UPDATED_EVENT));
}

/**
 * Hub de configuración estilo tarjetas; textos desde el diccionario i18n.
 */
export function AdminConfiguracionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useI18n();
  const { sections, config, common, account } = dictionary.admin;
  const { openAccount } = useAdminPanel();
  const [openPanel, setOpenPanel] = useState<ConfigPanel>(null);
  useLockBodyScroll(openPanel !== null);
  const [smtp, setSmtp] = useState<SmtpForm>({
    host: "",
    port: 587,
    user: "",
    pass: "",
    from: "",
    hasPassword: false,
    source: "none",
  });
  const [smtpLoading, setSmtpLoading] = useState(false);
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [smtpError, setSmtpError] = useState<string | null>(null);
  const [panelDirty, setPanelDirty] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const configGroups = useMemo((): ConfigGroup[] => {
    return [
      {
        id: "general",
        title: config.groupGeneral,
        options: [
          {
            id: "profile",
            title: config.profileTitle,
            description: config.profileDescription,
          },
          {
            id: "smtp",
            title: config.smtpTitle,
            description: config.smtpDescription,
          },
          {
            id: "plantillas",
            title: config.templatesTitle,
            description: config.templatesDescription,
          },
        ],
      },
      {
        id: "acceso",
        title: config.groupAccess,
        options: [
          {
            id: "roles",
            title: config.rolesTitle,
            description: config.rolesDescription,
          },
        ],
      },
      {
        id: "comercial",
        title: config.groupCommercial,
        options: [
          {
            id: "planes",
            title: config.planesTitle,
            description: config.planesDescription,
          },
        ],
      },
    ];
  }, [config]);

  const loadSmtp = useCallback(async () => {
    const base = getPublicApiBase();
    if (!base) {
      setSmtpError(common.missingApi);
      return;
    }
    setSmtpLoading(true);
    setSmtpError(null);
    try {
      const res = await fetch(`${base}${API_PATHS.configuracionSmtp}`, {
        headers: adminApiHeaders(),
      });
      const data = (await res.json().catch(() => null)) as SmtpForm | null;
      if (!res.ok || !data) {
        setSmtpError(config.smtpLoadError);
        return;
      }
      setSmtp({
        host: data.host ?? "",
        port: data.port || 587,
        user: data.user ?? "",
        pass: "",
        from: data.from ?? "",
        hasPassword: Boolean(data.hasPassword),
        source: data.source ?? "none",
      });
    } catch {
      setSmtpError(common.connectionError);
    } finally {
      setSmtpLoading(false);
    }
  }, [common.connectionError, common.missingApi, config.smtpLoadError]);

  useEffect(() => {
    if (openPanel === "smtp") void loadSmtp();
  }, [openPanel, loadSmtp]);

  // Deep-link desde la búsqueda del panel (?panel=planes|roles|smtp|profile)
  useEffect(() => {
    const panel = searchParams.get("panel");
    if (!panel) return;

    if (panel === "profile") {
      openAccount();
      router.replace("/admin/configuracion");
      return;
    }

    if (isConfigPanel(panel)) {
      setOpenPanel(panel);
    }
  }, [searchParams, openAccount, router]);

  const clearPanelQuery = useCallback(() => {
    if (searchParams.get("panel")) {
      router.replace("/admin/configuracion");
    }
  }, [router, searchParams]);

  const saveSmtp = async (event: React.FormEvent) => {
    event.preventDefault();
    const base = getPublicApiBase();
    if (!base) return;
    setSmtpSaving(true);
    setSmtpError(null);
    try {
      const res = await fetch(`${base}${API_PATHS.configuracionSmtp}`, {
        method: "PUT",
        headers: { ...adminApiHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({
          host: smtp.host,
          port: Number(smtp.port) || 587,
          user: smtp.user,
          from: smtp.from,
          ...(smtp.pass.trim() ? { pass: smtp.pass } : {}),
        }),
      });
      const data = (await res.json().catch(() => null)) as SmtpForm | null;
      if (!res.ok || !data) {
        setSmtpError(config.smtpSaveError);
        toastService.error(config.smtpSaveError);
        return;
      }
      setSmtp((prev) => ({
        ...prev,
        host: data.host,
        port: data.port,
        user: data.user,
        from: data.from,
        pass: "",
        hasPassword: data.hasPassword,
        source: data.source,
      }));
      toastService.success(config.smtpSaveOk);
    } catch {
      setSmtpError(common.connectionError);
      toastService.error(common.connectionError);
    } finally {
      setSmtpSaving(false);
    }
  };

  const closePanel = useCallback(() => {
    setConfirmCloseOpen(false);
    setPanelDirty(false);
    setOpenPanel(null);
    clearPanelQuery();
  }, [clearPanelQuery]);

  /** Cierra el popup; si hay cambios sin guardar, pide confirmación. */
  const requestClosePanel = useCallback(() => {
    if (panelDirty) {
      setConfirmCloseOpen(true);
      return;
    }
    closePanel();
  }, [openPanel, panelDirty, closePanel]);

  const handleOption = (id: ConfigAction) => {
    if (id === "profile") {
      openAccount();
      return;
    }
    setOpenPanel(id);
    router.replace(`/admin/configuracion?panel=${id}`);
  };

  const panelTitle =
    openPanel === "smtp"
      ? config.smtpConfiguratorTitle
      : openPanel === "plantillas"
        ? config.templatesTitle
      : openPanel === "roles"
        ? config.rolesTitle
        : openPanel === "planes"
          ? config.planesTitle
          : "";

  const panelIcon = openPanel ? CONFIG_PANEL_ICONS[openPanel] : null;

  return (
    <main>
      <AdminPageHeading
        title={sections.configuracion}
        icon={getAdminSectionIcon("configuracion")}
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 xl:gap-5">
        {configGroups.map((group) => (
          <SettingsGroup key={group.id} title={group.title} options={group.options} onSelect={handleOption} />
        ))}
        <SecuritySettings getHeaders={adminApiHeaders} onEmailChanged={notifyProfileChanged} />
      </div>

      {openPanel ? (
        <div
          className="fixed inset-0 z-600 flex items-end justify-center p-3 sm:items-center sm:p-6"
          role="presentation"
        >
          <div className="absolute inset-0 bg-on-surface/40" aria-hidden />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="config-panel-title"
            className={`relative z-10 flex max-h-[min(92vh,52rem)] w-full flex-col overflow-hidden rounded-2xl border border-outline-variant shadow-xl ${
              openPanel === "smtp" || openPanel === "plantillas"
                ? "max-w-6xl bg-surface-container-low"
                : "max-w-5xl bg-surface-container-lowest"
            }`}
          >
            <PopupHeader
              title={panelTitle}
              titleId="config-panel-title"
              icon={panelIcon ?? undefined}
              onClose={requestClosePanel}
              closeLabel={account.close}
            />

            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
              {openPanel === "smtp" ? (
                <SmtpConfigPanel
                  smtp={smtp}
                  setSmtp={setSmtp}
                  loading={smtpLoading}
                  saving={smtpSaving}
                  error={smtpError}
                  onSave={saveSmtp}
                  onDirtyChange={setPanelDirty}
                />
              ) : null}

              {openPanel === "plantillas" ? <MailTemplatesPanel onDirtyChange={setPanelDirty} /> : null}
              {openPanel === "roles" ? <AdminRolesPage embedded /> : null}
              {openPanel === "planes" ? <AdminPlanesPage embedded /> : null}
            </div>
          </section>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmCloseOpen}
        title={config.smtpUnsavedTitle}
        message={openPanel === "plantillas" ? config.templatesUnsavedMessage : config.smtpUnsavedMessage}
        confirmLabel={config.smtpUnsavedConfirm}
        icon="warning"
        onConfirm={closePanel}
        onCancel={() => setConfirmCloseOpen(false)}
      />
    </main>
  );
}
