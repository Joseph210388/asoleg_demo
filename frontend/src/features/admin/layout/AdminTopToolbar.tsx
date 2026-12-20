"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DROPDOWN_MESSAGE_CLASS, DROPDOWN_OPTION_CLASS, DROPDOWN_ROW_HEIGHT } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AdminProfileMenu } from "@/features/admin/layout/AdminProfileMenu";
import { ADMIN_PROFILE_UPDATED_EVENT } from "@/features/admin/layout/AdminAccountDialog";
import {
  useAdminNotifications,
  type AdminNotification,
} from "@/features/admin/layout/AdminNotificationsContext";
import {
  getAdminPanelSections,
  searchAdminPanelSections,
} from "@/features/admin/layout/admin-panel-sections";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { useI18n } from "@/i18n/I18nProvider";
import { SITE_EASE } from "@/lib/site-motion";

function initialsFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase() || "?";
}

function initialsFromProfile(
  nombre: string,
  apellidos: string,
  email: string,
): string {
  const n = nombre.trim();
  const a = apellidos.trim();
  if (n && a) return `${n[0] ?? ""}${a[0] ?? ""}`.toUpperCase();
  if (n.length >= 2) return n.slice(0, 2).toUpperCase();
  return initialsFromEmail(email);
}

/** Tiempo relativo corto para la lista de notificaciones. */
function formatRelativeTime(
  iso: string,
  ui: {
    now: string;
    minutesAgo: string;
    hoursAgo: string;
    yesterday: string;
    daysAgo: string;
  },
  locale: string,
): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diffSec = Math.round((Date.now() - then) / 1000);
  if (diffSec < 60) return ui.now;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return ui.minutesAgo.replace("{n}", String(diffMin));
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return ui.hoursAgo.replace("{n}", String(diffH));
  const diffD = Math.round(diffH / 24);
  if (diffD === 1) return ui.yesterday;
  if (diffD < 7) return ui.daysAgo.replace("{n}", String(diffD));
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
  });
}

/**
 * Barra superior del panel: búsqueda de secciones, notificaciones y menú de cuenta.
 * El estado de avisos vive en AdminNotificationsProvider (layout) para no parpadear.
 */
export function AdminTopToolbar() {
  const router = useRouter();
  const { dictionary, locale } = useI18n();
  const { admin } = dictionary;
  const notifUi = admin.notificationsUi;
  const reduceMotion = useReducedMotion();
  const listboxId = useId();
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [avatarLabel, setAvatarLabel] = useState("AD");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarCacheKey, setAvatarCacheKey] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [expandedSearchWidth, setExpandedSearchWidth] = useState(288);

  const searchMotion = reduceMotion
    ? { duration: 0.01 }
    : { duration: 0.42, ease: SITE_EASE };

  const {
    visibleNotifications,
    unreadCount,
    initialLoading,
    refresh,
    dismissOne,
    dismissAll,
  } = useAdminNotifications();

  const sections = useMemo(() => getAdminPanelSections(admin), [admin]);
  const results = searchAdminPanelSections(query, sections, admin.config);

  const loadProfile = useCallback(async () => {
    const base = getPublicApiBase();
    if (!base) return;
    try {
      const res = await fetch(`${base}/auth/me`, { headers: adminApiHeaders() });
      const data = (await res.json().catch(() => null)) as {
        email?: string;
        nombre?: string;
        apellidos?: string;
        fotoUrl?: string | null;
      } | null;
      if (res.ok && data?.email) {
        setAvatarLabel(
          initialsFromProfile(data.nombre ?? "", data.apellidos ?? "", data.email),
        );
        setAvatarUrl(data.fotoUrl ?? null);
      }
    } catch {
      // Sin perfil cargado se mantiene el fallback
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    const onProfileUpdated = () => {
      setAvatarCacheKey(Date.now());
      void loadProfile();
    };
    window.addEventListener(ADMIN_PROFILE_UPDATED_EVENT, onProfileUpdated);
    return () => {
      window.removeEventListener(ADMIN_PROFILE_UPDATED_EVENT, onProfileUpdated);
    };
  }, [loadProfile]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useLayoutEffect(() => {
    if (!searchExpanded) return;
    searchInputRef.current?.focus({ preventScroll: true });
  }, [searchExpanded]);

  useEffect(() => {
    const syncWidth = () => {
      const vw = window.innerWidth;
      if (vw < 480) setExpandedSearchWidth(Math.min(vw - 112, 260));
      else if (vw < 768) setExpandedSearchWidth(288);
      else setExpandedSearchWidth(320);
    };
    syncWidth();
    window.addEventListener("resize", syncWidth);
    return () => window.removeEventListener("resize", syncWidth);
  }, []);

  const collapseSearch = useCallback(() => {
    setQuery("");
    setSearchExpanded(false);
  }, []);

  const expandSearch = useCallback(() => {
    setNotifOpen(false);
    setSearchExpanded(true);
  }, []);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const typing =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable);

      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        expandSearch();
        return;
      }
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        expandSearch();
      }
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, [expandSearch]);

  useEffect(() => {
    if (!searchExpanded && !notifOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (searchRef.current?.contains(event.target as Node)) return;
      if (notifRef.current?.contains(event.target as Node)) return;
      collapseSearch();
      setNotifOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        collapseSearch();
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchExpanded, notifOpen, collapseSearch]);

  const openNotification = (item: AdminNotification) => {
    void dismissOne(item.id);
    setNotifOpen(false);
    router.push(item.href);
  };

  const markAllDone = () => {
    void dismissAll();
  };

  const toggleNotifications = () => {
    collapseSearch();
    const opening = !notifOpen;
    setNotifOpen(opening);
    // Refresco silencioso: no vacía la lista ni enseña «Actualizando…»
    if (opening) void refresh({ silent: true });
  };

  const navigateToSection = (href: string) => {
    collapseSearch();
    router.push(href);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (results.length === 0) return;
    navigateToSection(results[Math.min(activeIndex, results.length - 1)]!.href);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      collapseSearch();
      return;
    }

    if (!query.trim() || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    }
  };

  const showResults = searchExpanded && query.trim().length > 0;

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2 sm:flex-nowrap sm:gap-3 md:flex-1">
      <div ref={searchRef} className="relative shrink-0">
        <motion.div
          initial={false}
          animate={{
            width: searchExpanded ? expandedSearchWidth : 40,
            borderColor: searchExpanded
              ? "color-mix(in srgb, var(--color-primary-container, #0d1c32) 45%, transparent)"
              : "color-mix(in srgb, var(--color-outline-variant, #c4c7cc) 100%, transparent)",
            boxShadow: searchExpanded
              ? "0 10px 28px rgba(13, 28, 50, 0.12)"
              : "0 0 0 rgba(13, 28, 50, 0)",
          }}
          transition={searchMotion}
          className={`relative h-10 overflow-hidden rounded-full border bg-surface-container-lowest ${
            searchExpanded
              ? "text-on-surface"
              : "text-on-surface-variant hover:border-primary-container/40 hover:bg-primary-container/5 hover:text-primary-container"
          }`}
        >
          <AnimatePresence initial={false}>
            {!searchExpanded ? (
              <motion.button
                key="search-trigger"
                type="button"
                onPointerDown={(event) => {
                  // Evita que el botón robe el foco; el input se activa al expandir
                  event.preventDefault();
                  expandSearch();
                }}
                onClick={expandSearch}
                initial={{ opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={searchMotion}
                className="absolute inset-0 z-10 flex items-center justify-center"
                aria-label={admin.searchAria}
                title={`${admin.searchPlaceholder} (⌘K / Ctrl+K)`}
              >
                <MaterialIcon name="search" className="text-xl" />
              </motion.button>
            ) : null}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {searchExpanded ? (
              <motion.form
                key="search-form"
                role="search"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={searchMotion}
                onAnimationComplete={() => {
                  searchInputRef.current?.focus({ preventScroll: true });
                }}
                className="absolute inset-0 z-20"
              >
                <MaterialIcon
                  name="search"
                  className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-xl text-on-surface-variant"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  autoFocus
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={admin.searchPlaceholder}
                  aria-label={admin.searchAria}
                  aria-expanded={showResults && results.length > 0}
                  aria-controls={showResults ? listboxId : undefined}
                  aria-autocomplete="list"
                  className="h-full w-full bg-transparent py-2 pl-10 pr-10 text-body-md text-on-surface outline-none placeholder:text-on-surface-variant/70"
                />
                <motion.button
                  type="button"
                  onClick={collapseSearch}
                  initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  transition={
                    reduceMotion
                      ? { duration: 0.01 }
                      : { duration: 0.3, delay: 0.08, ease: SITE_EASE }
                  }
                  className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  aria-label={admin.account.close}
                >
                  <MaterialIcon name="close" className="text-lg" />
                </motion.button>
              </motion.form>
            ) : null}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {showResults ? (
            <motion.div
              key="search-results"
              id={listboxId}
              role="listbox"
              initial={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -8, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.98 }
              }
              transition={searchMotion}
              className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(calc(100vw-1.5rem),15rem)] origin-top-right overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-[0_12px_40px_rgba(13,28,50,0.12)]"
            >
              {results.length > 0 ? (
                <ul className="max-h-64 overflow-y-auto p-1">
                  {results.map((hit, index) => (
                    <li key={hit.id} role="presentation">
                      <Link
                        href={hit.href}
                        role="option"
                        aria-selected={index === activeIndex}
                        className={`${DROPDOWN_OPTION_CLASS} transition-colors ${
                          index === activeIndex
                            ? "bg-surface-container text-on-surface"
                            : "text-on-surface hover:bg-surface-container-low"
                        }`}
                        onClick={collapseSearch}
                      >
                        <MaterialIcon
                          name="arrow_forward"
                          className="text-lg text-on-surface-variant"
                        />
                        {hit.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`${DROPDOWN_MESSAGE_CLASS} text-on-surface-variant`}>
                  {admin.searchEmpty.replace("{query}", query.trim())}
                </p>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div ref={notifRef} className="relative shrink-0">
        <button
          type="button"
          className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
            notifOpen
              ? "border-primary-container bg-primary-container text-on-primary"
              : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary-container/40 hover:bg-primary-container/5 hover:text-primary-container"
          }`}
          aria-label={
            unreadCount > 0
              ? `${admin.notifications}: ${unreadCount} nuevas`
              : admin.notifications
          }
          aria-expanded={notifOpen}
          aria-haspopup="dialog"
          onClick={toggleNotifications}
        >
          <MaterialIcon
            name="notifications"
            className="text-xl"
            filled={unreadCount > 0 || notifOpen}
          />
          {unreadCount > 0 ? (
            <span
              className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-error px-1 text-[0.625rem] font-semibold leading-none text-on-error ring-2 ring-surface-container-lowest"
              aria-hidden
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </button>

        {notifOpen ? (
          <div
            role="dialog"
            aria-label={admin.notifications}
            className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(100vw-1.5rem,18rem)] overflow-hidden rounded-2xl border border-primary-container/25 bg-surface-container-lowest shadow-[0_20px_50px_rgba(13,28,50,0.22)]"
          >
            <div className="relative overflow-hidden bg-primary-container px-3 py-2 text-on-primary">
              <div
                className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/10"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -bottom-10 left-8 h-24 w-24 rounded-full bg-secondary/30"
                aria-hidden
              />
              <div className="relative flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <MaterialIcon name="notifications" className="text-lg" filled />
                </span>
                <p className="font-display-lg text-body-md leading-tight text-on-primary">
                  {admin.notifications}
                </p>
              </div>
            </div>

            {initialLoading && unreadCount === 0 ? (
              <p className="px-3 py-5 text-center text-body-sm text-on-surface-variant">
                {notifUi.updating}
              </p>
            ) : unreadCount === 0 ? (
              <div className="flex flex-col items-center gap-2 bg-primary-fixed/40 px-4 py-5 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-on-primary shadow-[0_8px_24px_rgba(13,28,50,0.2)]">
                  <MaterialIcon name="notifications" className="text-2xl" />
                </span>
                <p className="text-body-sm font-medium text-primary-container">
                  {notifUi.empty}
                </p>
              </div>
            ) : (
              <div className="bg-primary-fixed/25">
                <div className="flex justify-end border-b border-primary-container/10 p-1">
                  <button
                    type="button"
                    onClick={markAllDone}
                    className={`${DROPDOWN_ROW_HEIGHT} inline-flex items-center gap-1 rounded-lg px-2.5 text-body-sm font-medium text-primary-container transition-colors hover:bg-primary-container/10`}
                  >
                    <MaterialIcon name="done_all" className="text-lg" />
                    {notifUi.markAll}
                  </button>
                </div>
                <ul className="max-h-[min(50vh,18rem)] overflow-y-auto p-1">
                  {visibleNotifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`${DROPDOWN_OPTION_CLASS} transition-colors hover:bg-primary-container/10`}
                        onClick={() => openNotification(item)}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary"
                          aria-hidden
                        >
                          <MaterialIcon name={item.icon} className="text-lg" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate text-body-sm font-semibold text-primary-container">
                              {item.tipo === "solicitud_alta"
                                ? notifUi.newRequest
                                : item.titulo}
                            </span>
                            <span className="shrink-0 text-[0.6875rem] text-on-surface-variant">
                              {formatRelativeTime(
                                item.createdAt,
                                notifUi,
                                locale === "en" ? "en-GB" : "es-ES",
                              )}
                            </span>
                          </span>
                        </span>
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-secondary"
                          aria-hidden
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <AdminProfileMenu
        avatarLabel={avatarLabel}
        avatarUrl={avatarUrl}
        avatarCacheKey={avatarCacheKey}
      />
    </div>
  );
}
