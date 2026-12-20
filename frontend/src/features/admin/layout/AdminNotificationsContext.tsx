"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { API_PATHS } from "@/lib/constants";

export const NOTIFICATIONS_REFRESH_EVENT = "asoleg-admin-notifications-refresh";
const NOTIFICATIONS_POLL_MS = 60_000;

export type AdminNotification = {
  id: number;
  tipo: string;
  titulo: string;
  href: string;
  icon: "person_add" | string;
  createdAt: string;
  referenciaId: number;
};

type AdminNotificationsContextValue = {
  visibleNotifications: AdminNotification[];
  unreadCount: number;
  initialLoading: boolean;
  refresh: (options?: { silent?: boolean }) => Promise<void>;
  dismissOne: (id: number) => Promise<void>;
  dismissAll: () => Promise<void>;
};

const AdminNotificationsContext =
  createContext<AdminNotificationsContextValue | null>(null);

function sameList(a: AdminNotification[], b: AdminNotification[]): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (item, index) =>
      item.id === b[index]?.id && item.createdAt === b[index]?.createdAt,
  );
}

function mapApiRow(row: {
  id: number;
  tipo: string;
  titulo: string;
  ruta: string;
  icono: string;
  createdAt: string;
  referenciaId: number;
}): AdminNotification {
  return {
    id: row.id,
    tipo: row.tipo,
    titulo: row.titulo,
    href: row.ruta,
    icon: row.icono,
    createdAt: row.createdAt,
    referenciaId: row.referenciaId,
  };
}

/**
 * Estado de avisos en el layout del panel.
 * Fuente de verdad: API `/notificaciones` (BD + lectura por usuario).
 */
export function AdminNotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);

  const unreadCount = notifications.length;

  const refresh = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? false;
    const base = getPublicApiBase();
    if (!base) {
      setInitialLoading(false);
      return;
    }
    if (!silent) setInitialLoading(true);
    try {
      const res = await fetch(`${base}${API_PATHS.notificaciones}`, {
        headers: adminApiHeaders(),
      });
      const data = (await res.json().catch(() => null)) as
        | Array<{
            id: number;
            tipo: string;
            titulo: string;
            ruta: string;
            icono: string;
            createdAt: string;
            referenciaId: number;
          }>
        | null;
      if (!res.ok || !Array.isArray(data)) {
        if (!silent) setNotifications([]);
        return;
      }
      const next = data.map(mapApiRow);
      setNotifications((prev) => (sameList(prev, next) ? prev : next));
    } catch {
      if (!silent) setNotifications([]);
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh({ silent: false });
  }, [refresh]);

  useEffect(() => {
    const id = window.setInterval(() => {
      void refresh({ silent: true });
    }, NOTIFICATIONS_POLL_MS);
    return () => window.clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    const onNotifRefresh = () => {
      void refresh({ silent: true });
    };
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, onNotifRefresh);
    return () => {
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, onNotifRefresh);
    };
  }, [refresh]);

  const dismissOne = useCallback(
    async (id: number) => {
      const base = getPublicApiBase();
      // Optimistic UI: quitar ya del listado
      setNotifications((prev) => prev.filter((item) => item.id !== id));
      if (!base) return;
      try {
        await fetch(`${base}${API_PATHS.notificaciones}/${id}/leer`, {
          method: "POST",
          headers: adminApiHeaders(),
        });
      } catch {
        void refresh({ silent: true });
      }
    },
    [refresh],
  );

  const dismissAll = useCallback(async () => {
    const base = getPublicApiBase();
    setNotifications([]);
    if (!base) return;
    try {
      await fetch(`${base}${API_PATHS.notificaciones}/leer-todas`, {
        method: "POST",
        headers: adminApiHeaders(),
      });
    } catch {
      void refresh({ silent: true });
    }
  }, [refresh]);

  const value = useMemo(
    () => ({
      visibleNotifications: notifications,
      unreadCount,
      initialLoading,
      refresh,
      dismissOne,
      dismissAll,
    }),
    [notifications, unreadCount, initialLoading, refresh, dismissOne, dismissAll],
  );

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  );
}

export function useAdminNotifications(): AdminNotificationsContextValue {
  const ctx = useContext(AdminNotificationsContext);
  if (!ctx) {
    throw new Error(
      "useAdminNotifications debe usarse dentro de AdminNotificationsProvider",
    );
  }
  return ctx;
}
