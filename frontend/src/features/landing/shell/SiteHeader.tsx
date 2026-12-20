"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getClienteToken } from "@/features/auth/cliente/cliente-session";
import { ClienteSessionNav } from "@/features/cliente/session/ClienteSessionNav";
import { useClienteLogin } from "@/features/cliente/auth/ClienteLoginProvider";
import { ASOLEG_LOGO_URL } from "@/features/landing/assets/landing-media";
import { useI18n } from "@/i18n/I18nProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const { dictionary } = useI18n();
  const { openLogin } = useClienteLogin();
  const [menuOpen, setMenuOpen] = useState(false);
  const [clienteLoggedIn, setClienteLoggedIn] = useState(false);

  const navLinks = [
    { href: "/eres-abogado", label: dictionary.header.lawyers },
    { href: "/planes", label: dictionary.header.plans },
    { href: "/sobre-nosotros", label: dictionary.header.about },
  ] as const;

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const sync = () => setClienteLoggedIn(Boolean(getClienteToken()));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("asoleg-cliente-session", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("asoleg-cliente-session", sync);
    };
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  const desktopNavLinkClass = (href: string) =>
    `rounded px-2 py-2 font-label-caps text-label-caps uppercase transition-all duration-200 ease-out hover:bg-white/10 hover:text-on-primary ${
      pathname === href ? "text-on-primary" : "text-on-primary/75"
    }`;

  const mobileNavLinkClass = (href: string) =>
    `rounded-lg px-3 py-2.5 font-label-caps text-label-caps uppercase transition-colors hover:bg-surface-container-low ${
      pathname === href
        ? "bg-surface-container-low font-semibold text-primary-container"
        : "text-on-surface"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-primary-container shadow-[0_2px_12px_rgba(0,0,0,0.18)]">
      {menuOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-on-surface/25 md:hidden"
          aria-label="Cerrar menú"
          onClick={closeMenu}
        />
      ) : null}

      <div className="relative z-50 mx-auto w-full max-w-max-width">
        <div className="flex items-center gap-2 px-margin py-3 sm:gap-3 md:h-20 md:py-0">
          <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-2 transition-opacity duration-200 hover:opacity-90 sm:gap-3"
            onClick={closeMenu}
          >
            <Image
              src={ASOLEG_LOGO_URL}
              alt="Logotipo ASOLEG"
              width={40}
              height={40}
              className="h-9 w-9 shrink-0 rounded-md bg-white p-1 object-contain sm:h-10 sm:w-10"
              priority
            />
            <span className="truncate font-display-lg text-headline-sm tracking-tight text-on-primary">
              ASOLEG
            </span>
          </Link>

          <nav
            className="hidden min-w-0 flex-1 items-center justify-center gap-4 md:flex lg:gap-8"
            aria-label="Principal"
          >
            {navLinks.map((item) => (
              <Link key={item.href} href={item.href} className={desktopNavLinkClass(item.href)}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-2 md:flex">
              <LanguageSwitcher variant="dark" />
              {clienteLoggedIn ? (
                <>
                  <Link
                    href="/cliente/favoritos"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/25 text-on-primary transition-colors hover:bg-white/10"
                    aria-label={dictionary.common.favorites}
                  >
                    <MaterialIcon name="favorite" className="text-xl" />
                  </Link>
                  <ClienteSessionNav />
                </>
              ) : (
                <button
                  type="button"
                  onClick={openLogin}
                  className="min-h-11 rounded-lg bg-secondary px-6 py-3 text-center font-label-caps text-label-caps uppercase text-on-secondary shadow-sm transition-colors hover:bg-secondary/90"
                >
                  {dictionary.common.access}
                </button>
              )}
            </div>

            {clienteLoggedIn ? (
              <div className="flex items-center gap-1.5 md:hidden">
                <Link
                  href="/cliente/favoritos"
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/25 text-on-primary transition-colors hover:bg-white/10"
                  aria-label={dictionary.common.favorites}
                >
                  <MaterialIcon name="favorite" className="text-xl" />
                </Link>
                <ClienteSessionNav />
              </div>
            ) : null}

            <button
              type="button"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/25 text-on-primary md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="site-nav-mobile"
            >
              <MaterialIcon name={menuOpen ? "close" : "menu"} />
              <span className="sr-only">Menú</span>
            </button>
          </div>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="site-nav-mobile"
          className="absolute top-full right-0 left-0 z-50 flex max-h-[min(75dvh,28rem)] flex-col gap-1 overflow-y-auto overscroll-contain rounded-b-2xl border border-t-0 border-outline-variant/50 bg-surface-container-lowest px-margin pb-5 pt-3 shadow-[0_20px_48px_rgba(13,28,50,0.12)] md:hidden"
          aria-label="Principal móvil"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              className={mobileNavLinkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}

          <div className="mt-3 flex flex-col gap-2 border-t border-outline-variant/40 pt-3">
            <LanguageSwitcher variant="light" />
            {!clienteLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  openLogin();
                }}
                className="min-h-11 w-full rounded-lg bg-secondary px-4 py-2.5 text-center font-label-caps text-label-caps uppercase text-on-secondary shadow-sm transition-colors hover:bg-secondary/90"
              >
                {dictionary.common.access}
              </button>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
