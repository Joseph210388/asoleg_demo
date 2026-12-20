import type { LawyerChat } from "@/features/chat/chat.service";
import { useI18n } from "@/i18n/I18nProvider";

type ChatFirmFilterProps = {
  chats: LawyerChat[];
  /** null: todos los despachos */
  value: number | null;
  onChange: (firmId: number | null) => void;
};

/** Separa las consultas por despacho: un abogado puede tener el suyo y trabajar en otros. */
export function ChatFirmFilter({ chats, value, onChange }: ChatFirmFilterProps) {
  const { dictionary } = useI18n();
  const t = dictionary.chat;
  const firms = new Map(chats.map((chat) => [chat.firmId, chat]));
  if (firms.size < 2) return null;

  const options = [
    { id: null as number | null, label: t.allFirms },
    ...[...firms.values()].map((chat) => ({ id: chat.firmId as number | null, label: `${chat.firmName} · ${chat.isAdmin ? t.firmOwn : t.firmGuest}` })),
  ];

  return (
    <div role="group" aria-label={t.firmFilter} className="flex gap-2 overflow-x-auto p-1 md:flex-wrap">
      {options.map((option) => (
        <button
          key={option.id ?? "all"}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`min-h-11 shrink-0 rounded-lg border px-4 text-sm font-semibold transition-colors ${value === option.id ? "border-transparent bg-primary-container text-on-primary" : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
