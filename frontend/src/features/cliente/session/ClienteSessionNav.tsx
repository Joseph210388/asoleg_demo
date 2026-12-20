"use client";

import { endServerSession } from "@/features/auth/shared/session-revocation";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DROPDOWN_OPTION_CLASS } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  clearClienteSession,
  clienteApiHeaders,
  getClienteToken,
} from "@/features/auth/cliente/cliente-session";
import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { UnreadBadge } from "@/features/chat/UnreadBadge";
import { useClientChatNotifications } from "@/features/chat/useChatNotifications";
import { ClientePerfilDialog } from "@/features/cliente/profile/ClientePerfilDialog";
import { CLIENTE_PROFILE_UPDATED_EVENT } from "@/features/cliente/profile/ClienteProfilePageContent";
import { useI18n } from "@/i18n/I18nProvider";

type AccountProfile = {
  email: string;
  nombre: string;
  apellidos: string;
};

function initialsFromProfile(
  nombre: string,
  apellidos: string,
  email: string,
): string {
  const n = nombre.trim();
  const a = apellidos.trim();
  if (n && a) return `${n[0] ?? ""}${a[0] ?? ""}`.toUpperCase();
  if (n.length >= 2) return n.slice(0, 2).toUpperCase();
  const local = email.split("@")[0] ?? "";
  return local.slice(0, 2).toUpperCase() || "C";
}

/**
 * Avatar y menú desplegable cuando el cliente tiene sesión en la web pública.
 */
export function ClienteSessionNav() {
  const router = useRouter();
  const { dictionary } = useI18n();
  const { profile: t } = dictionary;
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  // Estable para que el diálogo no reinicie sus efectos en cada render
  const closeProfile = useCallback(() => setProfileOpen(false), []);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const unread = useClientChatNotifications(profile !== null);

  const loadProfile = useCallback(async () => {
    const base = getPublicApiBase();
    if (!base || !getClienteToken()) {
      setProfile(null);
      return;
    }
    try {
      const res = await fetch(`${base}/auth/me`, {
        headers: clienteApiHeaders(),
      });
      const data = (await res.json().catch(() => null)) as
        | AccountProfile
        | { message?: string | string[] }
        | null;
      if (res.ok && data && typeof data === "object" && "email" in data) {
        setProfile(data as AccountProfile);
      } else {
        setProfile(null);
      }
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
    const onSession = () => void loadProfile();
    window.addEventListener("storage", onSession);
    window.addEventListener("asoleg-cliente-session", onSession);
    window.addEventListener(CLIENTE_PROFILE_UPDATED_EVENT, onSession);
    return () => {
      window.removeEventListener("storage", onSession);
      window.removeEventListener("asoleg-cliente-session", onSession);
      window.removeEventListener(CLIENTE_PROFILE_UPDATED_EVENT, onSession);
    };
  }, [loadProfile]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const logout = () => {
    endServerSession("cliente");
    clearClienteSession();
    setOpen(false);
    setProfile(null);
    router.push("/");
    router.refresh();
  };

  const initial = initialsFromProfile(
    profile?.nombre ?? "",
    profile?.apellidos ?? "",
    profile?.email ?? "",
  );

  return (
    <div ref={rootRef} className="relative order-last sm:order-0">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!profile) void loadProfile();
        }}
        className="relative flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-primary bg-primary-container text-on-primary transition-colors hover:bg-primary-container/90"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t.menuLabel}
      >
        <span className="font-label-caps text-label-caps">{initial}</span>
        {/* El menú está cerrado casi siempre: el aviso tiene que verse también fuera */}
        <UnreadBadge count={unread} className="absolute -right-2 -top-2" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,13rem)] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest p-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setProfileOpen(true);
            }}
            className={`${DROPDOWN_OPTION_CLASS} font-medium text-on-surface transition-colors hover:bg-surface-container-low`}
          >
            <MaterialIcon name="person" className="text-lg text-primary-container" />
            {t.menuProfile}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              router.push("/cliente/mensajes");
            }}
            className={`${DROPDOWN_OPTION_CLASS} font-medium text-on-surface transition-colors hover:bg-surface-container-low`}
          >
            <MaterialIcon name="chat" className="text-lg text-primary-container" />
            {t.menuMessages}
            <UnreadBadge count={unread} className="ml-auto" />
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={logout}
            className={`${DROPDOWN_OPTION_CLASS} text-on-surface transition-colors hover:bg-surface-container-low`}
          >
            <MaterialIcon name="logout" className="text-lg text-outline" />
            {t.signOut}
          </button>
        </div>
      ) : null}

      <ClientePerfilDialog open={profileOpen} onClose={closeProfile} />
    </div>
  );
}
