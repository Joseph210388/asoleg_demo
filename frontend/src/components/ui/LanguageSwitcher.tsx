"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LocaleFlag, useLocaleOptions } from "@/components/ui/LocaleFlag";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  FILTER_LISTBOX_END_CLASS,
  filterOptionClass,
} from "@/features/search/filters/filter-field-styles";
import { useI18n } from "@/i18n/I18nProvider";
import type { Locale } from "@/i18n/config";

type LanguageSwitcherProps = {
  /** Estilos para cabecera oscura (navbar azul) */
  variant?: "light" | "dark";
  className?: string;
};

export function LanguageSwitcher({ variant = "light", className = "" }: LanguageSwitcherProps) {
  const { locale, setLocale, dictionary } = useI18n();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const options = useLocaleOptions();

  const shellClass =
    variant === "dark"
      ? "border-white/25 bg-white/10 text-on-primary hover:bg-white/15"
      : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low";

  const iconClass =
    variant === "dark" ? "text-on-primary/70" : "text-on-surface-variant";

  const openShellClass =
    variant === "dark" ? "bg-white/15 ring-1 ring-white/20" : "border-primary";

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const index = options.findIndex((option) => option.value === locale);
    setActiveIndex(index >= 0 ? index : 0);
  }, [open, locale, options]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const selectLocale = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative w-auto ${className}`.trim()}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={dictionary.common.language}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((index) => Math.min(index + 1, options.length - 1));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((index) => Math.max(index - 1, 0));
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (open) selectLocale(options[activeIndex]?.value ?? locale);
            else setOpen(true);
          }
          if (event.key === "Escape") setOpen(false);
        }}
        className={`flex min-h-11 shrink-0 items-center gap-0.5 rounded-lg border px-2.5 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:gap-1 sm:px-3 ${shellClass} ${open ? openShellClass : ""}`}
      >
        <LocaleFlag locale={locale} />
        <MaterialIcon
          name="expand_more"
          className={`text-lg transition-transform ${iconClass} ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className={FILTER_LISTBOX_END_CLASS}>
          {options.map((option, index) => {
            const isSelected = locale === option.value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  className={filterOptionClass(activeIndex === index, isSelected)}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectLocale(option.value)}
                >
                  <LocaleFlag locale={option.value} />
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {isSelected ? (
                    <MaterialIcon name="check" className="shrink-0 text-base text-primary" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
