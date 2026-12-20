"use client";

import type { ReactNode } from "react";
import { usePrivateMediaSrc } from "@/features/media/PrivateMediaImage";
import { ChatEmptyState } from "@/features/chat/ChatEmptyState";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getInitials } from "@/lib/get-initials";
import { useI18n } from "@/i18n/I18nProvider";

// Sólido para lo que pide atención, con borde para lo propio y gris para lo que no requiere nada
const STATUS_TONES = {
  attention: "bg-primary-container text-on-primary",
  own: "text-on-surface ring-1 ring-inset ring-primary-container",
  muted: "bg-surface-container-high text-on-surface-variant",
};

export type ChatListItem<Id extends number | string = number> = {
  id: Id;
  title: string;
  /** Nombre de la persona o el despacho, para las iniciales */
  name: string;
  avatar?: Omit<ChatAvatarData, "name">;
  subtitle: string;
  status?: { label: string; tone: keyof typeof STATUS_TONES };
  preview: string;
  date: string;
  unread: number;
};

function formatIn(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(iso).toLocaleString(locale === "en" ? "en-GB" : "es-ES", options);
}

export function formatChatDate(iso: string, locale: string): string {
  // En la lista basta la hora si es de hoy; el año solo hace falta si no es el actual
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return formatChatTime(iso, locale);
  return formatIn(iso, locale, { day: "numeric", month: "short", year: date.getFullYear() === now.getFullYear() ? undefined : "numeric" });
}

export function formatChatTime(iso: string, locale: string): string {
  return formatIn(iso, locale, { hour: "2-digit", minute: "2-digit" });
}

export function formatChatDay(iso: string, locale: string): string {
  return formatIn(iso, locale, { day: "numeric", month: "long", year: "numeric" });
}

export type ChatAvatarData = {
  name: string;
  imageUrl?: string | null;
  /** Solo para fotos privadas, que se piden con la sesión */
  getToken?: () => string | null;
  /** Imagen pequeña en la esquina: el logo del despacho sobre quien escribe */
  badgeUrl?: string | null;
};

const noToken = () => null;

const AVATAR_SIZES = {
  md: "size-11 text-sm",
  sm: "size-8 text-xs",
};

/** Foto o logo; sin imagen, las iniciales del nombre. */
export function ChatAvatar({ name, imageUrl, getToken = noToken, badgeUrl, size = "md" }: ChatAvatarData & { size?: keyof typeof AVATAR_SIZES }) {
  const src = usePrivateMediaSrc(imageUrl, getToken);
  const badge = usePrivateMediaSrc(badgeUrl, noToken);
  return (
    <span aria-hidden="true" className={`relative block shrink-0 ${AVATAR_SIZES[size]}`}>
      <span className="flex size-full items-center justify-center overflow-hidden rounded-full bg-primary-container font-semibold text-on-primary">
        {/* eslint-disable-next-line @next/next/no-img-element -- puede ser una URL blob */}
        {src ? <img src={src} alt="" className="size-full object-cover" /> : getInitials(name)}
      </span>
      {badge ? (
        // eslint-disable-next-line @next/next/no-img-element -- miniatura de 20 px, no compensa optimizarla
        <img src={badge} alt="" className="absolute -right-1 -bottom-1 size-5 rounded-full bg-surface-container-lowest object-cover ring-2 ring-surface-container-lowest" />
      ) : null}
    </span>
  );
}

type ChatLayoutProps<Id extends number | string> = {
  items: ChatListItem<Id>[];
  selectedId: Id | null;
  onSelect: (id: Id | null) => void;
  /** Buscador o filtros, fijos encima de la lista */
  toolbar?: ReactNode;
  /** Qué decir cuando los filtros no dejan ninguna conversación */
  emptyList?: ReactNode;
  /** Alto del chat: depende de si la página ya le da una altura */
  className?: string;
  children: ReactNode;
};

/** Lista a un lado y conversación al otro; en móvil se ve una cosa cada vez. */
export function ChatLayout<Id extends number | string>({ items, selectedId, onSelect, toolbar, emptyList, className = "h-[70dvh]", children }: ChatLayoutProps<Id>) {
  const { dictionary } = useI18n();
  const t = dictionary.chat;
  const open = selectedId !== null;

  return (
    <div className={`grid min-h-[32rem] grid-cols-1 md:min-h-96 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-lowest md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] ${className}`}>
      <div className={`min-h-0 flex-col border-outline-variant/60 md:border-r ${open ? "hidden md:flex" : "flex"}`}>
      {toolbar}
      {/* Siempre en el DOM: así los lectores de pantalla anuncian cuándo se queda sin resultados */}
      <div role="status">
        {items.length === 0 && emptyList ? <div className="px-4 py-8 text-center text-body-sm text-on-surface-variant">{emptyList}</div> : null}
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={item.id === selectedId ? "true" : undefined}
              className={`flex w-full gap-3 rounded-xl p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary ${item.id === selectedId ? "bg-surface-container" : "hover:bg-surface-container-low"}`}
            >
              <ChatAvatar name={item.name} {...item.avatar} />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate text-body-md font-semibold text-on-surface">{item.title}</span>
                  <span className="shrink-0 text-xs tabular-nums text-on-surface-variant">{item.date}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={`min-w-0 flex-1 truncate text-sm ${item.unread > 0 ? "font-medium text-on-surface" : "text-on-surface-variant"}`}>{item.preview}</span>
                  {item.unread > 0 ? (
                    <span className="min-w-6 shrink-0 rounded-full bg-error px-1.5 text-center text-xs font-semibold leading-6 tabular-nums text-on-error">
                      {item.unread}
                      <span className="sr-only"> {t.unread}</span>
                    </span>
                  ) : null}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  {item.status ? (
                    <span className={`rounded-md px-1.5 py-0.5 font-medium ${STATUS_TONES[item.status.tone]}`}>
                      {item.status.label}
                    </span>
                  ) : null}
                  {item.subtitle ? <span className="min-w-0 truncate text-on-surface-variant">{item.subtitle}</span> : null}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      </div>

      <div className={`min-h-0 flex-col overflow-y-auto ${open ? "flex" : "hidden md:flex"}`}>
        {open ? (
          <>
            <button type="button" onClick={() => onSelect(null)} className="asoleg-icon-row min-h-11 self-start px-4 text-body-sm font-semibold text-primary md:hidden">
              <MaterialIcon name="arrow_back" />
              <span>{t.back}</span>
            </button>
            {children}
          </>
        ) : (
          <ChatEmptyState icon="forum" text={t.pick} />
        )}
      </div>
    </div>
  );
}
