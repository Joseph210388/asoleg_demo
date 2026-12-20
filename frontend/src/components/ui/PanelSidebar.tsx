"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { UnreadBadge } from "@/features/chat/UnreadBadge";
import { ASOLEG_LOGO_URL } from "@/features/landing/assets/landing-media";
import { useI18n } from "@/i18n/I18nProvider";
import { useLockBodyScroll } from "@/lib/lock-body-scroll";

export type PanelNavItem = {
  href: string;
  label: string;
  icon: string;
  /** Si existe, la entrada está bloqueada: no es un enlace, muestra candado y este texto */
  lockedHint?: string;
  /** Mensajes sin leer: se enseña como «+N» */
  count?: number;
};

type PanelSidebarProps = {
  panelLabel: string;
  navLabel: string;
  items: PanelNavItem[];
  pathname: string;
  /** Clave donde se recuerda si el usuario fijó el menú abierto */
  storageKey: string;
  mobileOpen: boolean;
  onMobileClose: () => void;
};

type SidebarContentProps = Pick<PanelSidebarProps, "panelLabel" | "navLabel" | "items" | "pathname"> & {
  collapsed: boolean;
  onNavigate?: () => void;
};

function navItemClass(tone: "active" | "idle" | "locked", collapsed: boolean) {
  const layout = collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5";
  const tones = {
    active: "bg-white/15 font-semibold text-on-primary",
    idle: "font-medium text-on-primary/80 hover:bg-white/10 hover:text-on-primary",
    locked: "cursor-not-allowed font-medium text-on-primary/45",
  };
  return `flex w-full items-center rounded-lg text-body-md transition-colors ${layout} ${tones[tone]}`;
}

/** La sección sigue marcada en sus subpáginas (lista → ficha). */
export function isWithin(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({ panelLabel, navLabel, items, pathname, collapsed, onNavigate }: SidebarContentProps) {
  return (
    <>
      <div className={`border-b border-white/10 ${collapsed ? "px-2 py-4 text-center" : "px-4 py-4"}`}>
        {collapsed ? (
          // Cuadro blanco: el símbolo es azul marino y no se vería sobre el fondo azul del menú
          <Image
            src={ASOLEG_LOGO_URL}
            alt="ASOLEG"
            title="ASOLEG"
            width={36}
            height={36}
            className="mx-auto h-9 w-9 rounded-md bg-white p-1 object-contain"
          />
        ) : (
          <>
            <p className="font-display-lg text-headline-sm text-on-primary">ASOLEG</p>
            <p className="mt-1 text-label-caps uppercase tracking-wide text-on-primary/70">{panelLabel}</p>
          </>
        )}
      </div>

      <nav
        className={`flex flex-1 flex-col gap-1 overflow-y-auto py-4 ${collapsed ? "px-2" : "px-3"}`}
        aria-label={navLabel}
      >
        {items.map((item) => {
          const content = (
            <>
              <span className="relative flex shrink-0">
                <MaterialIcon name={item.icon} className="text-xl" />
                {/* Plegado no hay sitio al lado del texto: va sobre el icono */}
                {collapsed ? <UnreadBadge count={item.count ?? 0} className="absolute -top-2 left-3" /> : null}
              </span>
              <span className={collapsed ? "sr-only" : "truncate"}>{item.label}</span>
              {collapsed ? null : <UnreadBadge count={item.count ?? 0} className="ml-auto shrink-0" />}
              {item.lockedHint && !collapsed ? (
                <MaterialIcon name="lock" className="ml-auto shrink-0 text-base" />
              ) : null}
            </>
          );

          return item.lockedHint ? (
            <span
              key={item.href}
              aria-disabled="true"
              title={item.lockedHint}
              className={navItemClass("locked", collapsed)}
            >
              {content}
              <span className="sr-only">{item.lockedHint}</span>
            </span>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isWithin(pathname, item.href) ? "page" : undefined}
              className={navItemClass(isWithin(pathname, item.href) ? "active" : "idle", collapsed)}
              title={collapsed ? item.label : undefined}
            >
              {content}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/**
 * Menú lateral de los paneles (admin y abogado): en escritorio está plegado, se abre al pasar
 * el ratón y se puede fijar; en móvil y tablet es un cajón que abre la cabecera.
 */
export function PanelSidebar({ storageKey, mobileOpen, onMobileClose, ...content }: PanelSidebarProps) {
  const { dictionary } = useI18n();
  const t = dictionary.common;
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const expanded = pinned || hovered;

  useEffect(() => {
    // La preferencia solo existe en el navegador: leerla antes rompería el renderizado del servidor
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPinned(localStorage.getItem(storageKey) === "1");
    setHydrated(true);
  }, [storageKey]);

  useLockBodyScroll(mobileOpen);

  const togglePin = () => {
    const nextPinned = !pinned;
    setPinned(nextPinned);
    setHovered(false);
    if (nextPinned) {
      localStorage.setItem(storageKey, "1");
    } else {
      localStorage.removeItem(storageKey);
    }
  };

  const width = expanded ? "w-56 xl:w-64" : "w-[4.5rem]";
  // Sin transición hasta leer la preferencia: evita que el menú "salte" al cargar
  const transition = hydrated ? "transition-[width] duration-300 ease-out" : "";

  return (
    <>
      <div className={`relative hidden h-full shrink-0 lg:block ${width} ${transition}`}>
        <aside
          className={`flex h-full flex-col bg-primary-container text-on-primary ${width} ${transition}`}
          onMouseEnter={() => {
            if (!pinned) setHovered(true);
          }}
          onMouseLeave={() => {
            if (!pinned) setHovered(false);
          }}
        >
          <SidebarContent {...content} collapsed={!expanded} />
        </aside>

        <button
          type="button"
          onClick={togglePin}
          className={`absolute -right-3 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border bg-primary-container text-on-primary shadow-[0_2px_12px_rgba(0,0,0,0.25)] transition-colors hover:bg-white/10 ${
            pinned ? "border-secondary bg-white/10" : "border-white/30"
          }`}
          title={pinned ? t.pinCloseHint : t.pinOpen}
          aria-label={pinned ? t.pinClose : t.pinOpen}
          aria-pressed={pinned}
        >
          <MaterialIcon name="push_pin" className={`text-xl ${pinned ? "text-secondary" : ""}`} filled={pinned} />
        </button>
      </div>

      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label={t.closeMenu}
          onClick={onMobileClose}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,16rem)] flex-col bg-primary-container text-on-primary shadow-xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <SidebarContent {...content} collapsed={false} onNavigate={onMobileClose} />
      </aside>
    </>
  );
}

/** Botón de hamburguesa que abre el cajón en móvil y tablet. */
export function PanelMenuButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  const { dictionary } = useI18n();
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full border border-white/25 text-on-primary lg:hidden"
      aria-label={dictionary.common.openMenu}
      aria-expanded={open}
    >
      <MaterialIcon name="menu" />
    </button>
  );
}
