"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DROPDOWN_OPTION_CLASS } from "@/components/ui/dropdown-styles";
import { LocaleFlag, useLocaleOptions } from "@/components/ui/LocaleFlag";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { SlidingLevels } from "@/components/ui/SlidingLevels";
import { useI18n } from "@/i18n/I18nProvider";

type AccountMenuProps = {
  /** Contenido del botón redondo (foto o iniciales) */
  avatar: ReactNode;
  /** Colores y borde del botón, propios de cada panel */
  avatarClassName: string;
  labels: { menu: string; profile: string; language: string; logout: string; upgrade?: string };
  onProfile: () => void;
  /** Solo quien puede cambiar de plan ve la opción */
  onUpgrade?: () => void;
  onLogout: () => void;
};

const menuItemClass =
  `${DROPDOWN_OPTION_CLASS} text-on-surface transition-colors hover:bg-surface-container`;

/** Menú de cuenta de los paneles: perfil, idioma (en un segundo nivel deslizante) y salida. */
export function AccountMenu({ avatar, avatarClassName, labels, onProfile, onUpgrade, onLogout }: AccountMenuProps) {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    setLanguageOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    };
    // Escape retrocede primero del idioma al menú y después cierra
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (languageOpen) setLanguageOpen(false);
      else closeMenu();
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeMenu, languageOpen, open]);

  const languageOptions = useLocaleOptions();

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => (open ? closeMenu() : setOpen(true))}
        className={`relative flex items-center justify-center overflow-hidden rounded-full text-body-md font-semibold transition-colors ${avatarClassName}`}
        aria-label={labels.menu}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {avatar}
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-[min(14rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest py-1 text-on-surface shadow-[0_12px_40px_rgba(13,28,50,0.12)]"
        >
          <SlidingLevels
            nested={languageOpen}
            levelClassName="px-1"
            first={
            <div>
              <button
                type="button"
                role="menuitem"
                className={menuItemClass}
                onClick={() => {
                  closeMenu();
                  onProfile();
                }}
              >
                <MaterialIcon name="person" className="text-lg text-on-surface-variant" />
                {labels.profile}
              </button>

              <button
                type="button"
                role="menuitem"
                className={`${menuItemClass} justify-between`}
                onClick={() => setLanguageOpen(true)}
              >
                <span className="flex items-center gap-2">
                  <MaterialIcon name="language" className="text-lg text-on-surface-variant" />
                  {labels.language}
                </span>
                <MaterialIcon name="chevron_right" className="text-lg text-on-surface-variant" />
              </button>

              {onUpgrade ? (
                <button
                  type="button"
                  role="menuitem"
                  className={menuItemClass}
                  onClick={() => {
                    closeMenu();
                    onUpgrade();
                  }}
                >
                  <MaterialIcon name="workspace_premium" className="text-lg text-on-surface-variant" />
                  {labels.upgrade}
                </button>
              ) : null}

              <button
                type="button"
                role="menuitem"
                className={`${menuItemClass} text-error hover:bg-error-container/30`}
                onClick={() => {
                  closeMenu();
                  onLogout();
                }}
              >
                <MaterialIcon name="logout" className="text-lg" />
                {labels.logout}
              </button>
            </div>
            }
            second={
            <div>
              <button type="button" role="menuitem" className={menuItemClass} onClick={() => setLanguageOpen(false)}>
                <MaterialIcon name="arrow_back" className="text-lg text-on-surface-variant" />
                {labels.language}
              </button>

              {languageOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={locale === option.value}
                  className={`${menuItemClass} justify-between`}
                  onClick={() => {
                    setLocale(option.value);
                    closeMenu();
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <LocaleFlag locale={option.value} />
                    {option.label}
                  </span>
                  {locale === option.value ? (
                    <MaterialIcon name="check" className="text-lg text-primary-container" />
                  ) : null}
                </button>
              ))}
            </div>
            }
          />
        </div>
      ) : null}
    </div>
  );
}
