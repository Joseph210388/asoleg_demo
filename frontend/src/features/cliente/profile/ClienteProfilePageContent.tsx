"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useRouter } from "next/navigation";
import {
  clienteApiHeaders,
  getClienteToken,
} from "@/features/auth/cliente/cliente-session";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import {
  buildSavedSearchHref,
  deleteSavedSearch,
  fetchSavedSearches,
  type SavedSearch,
} from "@/features/cliente/profile/saved-searches";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { toastService } from "@/lib/toast.service";
import { AvatarPicker } from "@/features/account/AvatarPicker";
import { popupFieldClass, popupTabClass } from "@/features/account/popup-styles";
import { SecuritySection } from "@/features/account/SecuritySection";
import { FieldError } from "@/components/ui/FieldError";
import { ProvinceSelect } from "@/features/locations/ProvinceSelect";
import { useI18n } from "@/i18n/I18nProvider";
import { DeleteAccountDialog } from "@/features/cliente/profile/DeleteAccountDialog";
import { useFormComplete } from "@/lib/use-form-complete";

export const CLIENTE_PROFILE_UPDATED_EVENT = "asoleg-cliente-profile-updated";

type ProfileSection = "data" | "security" | "saved-searches";

type AccountProfile = {
  id: number;
  email: string;
  nombre: string;
  apellidos: string;
  telefono: string | null;
  provincia: string | null;
  fotoUrl: string | null;
};

const inputClass =
  "min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 text-body-md text-on-surface outline-none transition-colors focus:border-primary-container focus:ring-2 focus:ring-primary-container/15";

const navButtonClass = (active: boolean) =>
  [
    "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-body-md font-medium transition-colors",
    active
      ? "bg-primary-container text-on-primary"
      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
  ].join(" ");

type ClienteProfilePageContentProps = {
  /** Dentro de un diálogo no repetimos el título ni el ancho de página */
  embedded?: boolean;
  /** En el diálogo se cierra al eliminar la cuenta; en la página se vuelve al inicio */
  onAccountDeleted?: () => void;
};

export function ClienteProfilePageContent({
  embedded = false,
  onAccountDeleted,
}: ClienteProfilePageContentProps) {
  const { locale, dictionary } = useI18n();
  const { profile: t, favorites: fav } = dictionary;
  const router = useRouter();
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);

  const [activeSection, setActiveSection] = useState<ProfileSection>("data");
  // En el diálogo los campos van sin borde, sobre fondo gris, como en el diseño de referencia
  const fieldClass = embedded ? popupFieldClass : inputClass;
  // En el popup la pestaña ocupa toda la altura fija: así el botón de guardar queda abajo
  const sectionClass = embedded
    ? "flex flex-1 flex-col p-0"
    : "rounded-2xl border border-outline-variant/80 bg-surface-container-lowest p-4 sm:p-6";

  const [account, setAccount] = useState<AccountProfile | null>(null);
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [telefono, setTelefono] = useState("");
  const [provincia, setProvincia] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { formRef, complete } = useFormComplete();

  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);

  const resetForm = useCallback((data: AccountProfile) => {
    setAccount(data);
    setNombre(data.nombre);
    setApellidos(data.apellidos);
    setTelefono(data.telefono ?? "");
    setProvincia(data.provincia ?? "");
  }, []);

  const loadProfile = useCallback(async () => {
    const base = getPublicApiBase();
    if (!base || !getClienteToken()) {
      setAccount(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${base}/auth/me`, { headers: clienteApiHeaders() });
      const data = (await res.json().catch(() => null)) as
        | AccountProfile
        | { message?: string | string[] }
        | null;
      if (!res.ok || !data || typeof data !== "object" || !("email" in data)) {
        toastService.error(parseApiMessage(data) || t.loadError);
        setAccount(null);
        return;
      }
      resetForm(data as AccountProfile);
    } catch {
      toastService.error(t.connectionError);
      setAccount(null);
    } finally {
      setLoading(false);
    }
  }, [resetForm, t.connectionError, t.loadError]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  // Las búsquedas viven en el servidor: se piden al abrir el perfil y tras cada borrado
  const loadSavedSearches = useCallback(async () => {
    setSavedSearches(await fetchSavedSearches(locale));
  }, [locale]);

  useEffect(() => {
    void loadSavedSearches();
  }, [loadSavedSearches]);

  const handleAccountDeleted = () => {
    if (onAccountDeleted) {
      onAccountDeleted();
    } else {
      router.push("/");
    }
  };

  const handleRemoveSavedSearch = async (id: number) => {
    const result = await deleteSavedSearch(id);
    if (result.ok) {
      toastService.success(t.searchRemovedToast);
      await loadSavedSearches();
    } else {
      toastService.error(t.searchRemoveError);
    }
  };

  const isDirty = useMemo(() => {
    if (!account) return false;
    return (
      nombre.trim() !== account.nombre ||
      apellidos.trim() !== account.apellidos ||
      telefono.trim() !== (account.telefono ?? "") ||
      provincia.trim() !== (account.provincia ?? "")
    );
  }, [account, apellidos, nombre, provincia, telefono]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !isDirty) return;
    const base = getPublicApiBase();
    if (!base) {
      toastService.error(t.missingApi);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${base}/auth/me`, {
        method: "PATCH",
        headers: clienteApiHeaders(),
        body: JSON.stringify({
          nombre: nombre.trim(),
          apellidos: apellidos.trim(),
          telefono: telefono.trim() || null,
          provincia: provincia.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | AccountProfile
        | { message?: string | string[] }
        | null;
      if (!res.ok || !data || typeof data !== "object" || !("email" in data)) {
        toastService.error(parseApiMessage(data) || t.saveError);
        return;
      }
      resetForm(data as AccountProfile);
      toastService.success(t.saveSuccess);
      window.dispatchEvent(new CustomEvent(CLIENTE_PROFILE_UPDATED_EVENT));
    } catch {
      toastService.error(t.connectionError);
    } finally {
      setSaving(false);
    }
  };

  const navItems: { id: ProfileSection; label: string; icon: string }[] = [
    { id: "data", label: t.navData, icon: "person" },
    { id: "security", label: t.navSecurity, icon: "lock" },
    { id: "saved-searches", label: t.navSavedSearches, icon: "notifications" },
  ];

  return (
    <div
      className={
        embedded
          ? "flex w-full flex-1 flex-col"
          : "mx-auto w-full max-w-5xl px-margin py-8 sm:py-10"
      }
    >
      <div
        className={
          embedded
            ? "flex flex-1 flex-col gap-6"
            : "flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8"
        }
      >
        <nav
          aria-label={t.navLabel}
          className={
            embedded
              ? "flex w-full gap-6 overflow-x-auto border-b border-outline-variant/50"
              : "flex w-full shrink-0 flex-row gap-2 overflow-x-auto pb-1 lg:w-56 lg:flex-col lg:overflow-visible lg:pb-0"
          }
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              aria-current={activeSection === item.id ? "page" : undefined}
              className={
                embedded
                  ? popupTabClass(activeSection === item.id)
                  : `${navButtonClass(activeSection === item.id)} shrink-0 lg:shrink`
              }
            >
              {embedded ? null : (
                <MaterialIcon
                  name={item.icon}
                  className={`text-lg ${activeSection === item.id ? "text-on-primary" : "text-primary-container"}`}
                />
              )}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          {activeSection === "data" ? (
            <section className={sectionClass}>

              {account && !loading ? (
                <div className={embedded ? "" : "mt-2"}>
                  <AvatarPicker
                    mediaUrl={account.fotoUrl}
                    getToken={getClienteToken}
                    initials={`${nombre.trim().charAt(0)}${apellidos.trim().charAt(0)}`.toUpperCase() || account.email.charAt(0).toUpperCase()}
                    onUploaded={(fotoUrl) => {
                      setAccount((prev) => (prev ? { ...prev, fotoUrl } : prev));
                      // Avisa al menú de cuenta para que refresque sus iniciales o foto
                      window.dispatchEvent(new CustomEvent(CLIENTE_PROFILE_UPDATED_EVENT));
                    }}
                  />
                </div>
              ) : null}

              {loading ? (
                <p className="mt-6 text-body-md text-on-surface-variant">{t.loading}</p>
              ) : null}

              {account && !loading ? (
                <form ref={formRef} onSubmit={handleSave} className={embedded ? "mt-3 flex flex-1 flex-col gap-3" : "mt-6 flex flex-col gap-4"}>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-2">
                      <span className="text-body-md font-medium text-on-surface-variant">
                        {t.firstName}
                      </span>
                      <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                        autoComplete="given-name"
                        className={fieldClass}
                      />
                      <FieldError />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="text-body-md font-medium text-on-surface-variant">
                        {t.lastName}
                      </span>
                      <input
                        type="text"
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        required
                        autoComplete="family-name"
                        className={fieldClass}
                      />
                      <FieldError />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-2">
                      <span className="text-body-md font-medium text-on-surface-variant">
                        {t.phone}
                      </span>
                      <input
                        type="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        autoComplete="tel"
                        className={fieldClass}
                      />
                    </label>
                    <div className="flex min-w-0 flex-col gap-2">
                      <label htmlFor="cliente-perfil-provincia" className="text-body-md font-medium text-on-surface-variant">
                        {t.province}
                      </label>
                      <ProvinceSelect id="cliente-perfil-provincia" value={provincia} onChange={setProvincia} className={fieldClass} />
                    </div>
                  </div>
                  <div className="mt-auto flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setShowDeleteAccount(true)}
                      className="min-h-11 rounded-lg bg-error px-5 py-2.5 text-body-md font-semibold text-on-error transition-opacity hover:opacity-90"
                    >
                      {t.deleteAccountTitle}
                    </button>
                    <button
                      type="submit"
                      disabled={!isDirty || saving || !complete}
                      className="min-h-11 rounded-lg bg-primary-container px-5 py-2.5 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {saving ? t.saving : t.saveChanges}
                    </button>
                  </div>
                </form>
              ) : null}
            </section>
          ) : null}

          {activeSection === "security" && account ? (
            <section className={sectionClass}>
              <SecuritySection
                email={account.email}
                getHeaders={clienteApiHeaders}
                fieldClass={fieldClass}
                onEmailChanged={(email) => {
                  setAccount((prev) => (prev ? { ...prev, email } : prev));
                  window.dispatchEvent(new CustomEvent(CLIENTE_PROFILE_UPDATED_EVENT));
                }}
              />
            </section>
          ) : null}

          {activeSection === "saved-searches" ? (
            <section className={sectionClass}>

              {savedSearches.length === 0 ? (
                <p className="mt-4 text-body-md text-on-surface-variant">{t.savedSearchesEmpty}</p>
              ) : (
                <ul className="mt-4 divide-y divide-outline-variant/50 rounded-xl border border-outline-variant/60">
                  {savedSearches.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-body-md font-medium text-on-surface">
                          {item.ubicacion}
                        </p>
                        {item.categoriaLabel ? (
                          <p className="mt-0.5 truncate text-body-sm text-on-surface-variant">
                            {item.categoriaLabel}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-body-sm text-on-surface-variant">
                            {fav.allCategories}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Link
                          href={buildSavedSearchHref(item)}
                          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary-container px-3 py-2 text-body-md font-medium text-on-primary transition-colors hover:bg-primary-container/90"
                        >
                          {t.runSearch}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleRemoveSavedSearch(item.id)}
                          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-error px-3 py-2 text-body-md font-medium text-on-error transition-colors hover:bg-error/90"
                        >
                          {t.removeSearch}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}
        </div>
      </div>

      {showDeleteAccount ? (
        <DeleteAccountDialog
          onCancel={() => setShowDeleteAccount(false)}
          onDeleted={handleAccountDeleted}
        />
      ) : null}
    </div>
  );
}
