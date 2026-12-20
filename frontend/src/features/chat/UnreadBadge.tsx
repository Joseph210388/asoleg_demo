import { useI18n } from "@/i18n/I18nProvider";

/** «+N» de mensajes sin leer; no pinta nada si no hay ninguno. */
export function UnreadBadge({ count, className = "" }: { count: number; className?: string }) {
  const { dictionary } = useI18n();
  if (count <= 0) return null;
  return (
    <span className={`rounded-full bg-error px-1.5 text-xs font-semibold leading-5 text-on-error ${className}`}>
      +{count > 99 ? 99 : count}
      <span className="sr-only"> {dictionary.chat.unread}</span>
    </span>
  );
}
