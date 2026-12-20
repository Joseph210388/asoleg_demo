import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

export type ChatListFilter = "all" | "unread" | "closed";

type ChatListFiltersProps = {
  query: string;
  onQueryChange: (query: string) => void;
  value: ChatListFilter;
  onChange: (value: ChatListFilter) => void;
  counts: Record<ChatListFilter, number>;
};

/** Buscador y pestañas de la lista de conversaciones. */
export function ChatListFilters({ query, onQueryChange, value, onChange, counts }: ChatListFiltersProps) {
  const { dictionary } = useI18n();
  const t = dictionary.chat;
  const tabs: { id: ChatListFilter; label: string }[] = [
    { id: "all", label: t.filterAll },
    { id: "unread", label: t.filterUnread },
    { id: "closed", label: t.filterClosed },
  ];

  return (
    <div className="flex flex-col gap-2 border-b border-outline-variant/60 p-3">
      <label className="flex min-h-11 items-center gap-2 rounded-xl border border-transparent bg-surface-container-low px-3 text-on-surface-variant transition-colors focus-within:border-primary-container focus-within:bg-surface-container-lowest">
        <MaterialIcon name="search" className="text-xl" />
        <span className="sr-only">{t.searchChats}</span>
        <input
          type="search"
          value={query}
          placeholder={t.searchChats}
          onChange={(event) => onQueryChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base text-on-surface outline-none md:text-body-sm"
        />
      </label>
      <div role="group" aria-label={t.filterLabel} className="grid grid-cols-3 gap-1 rounded-xl bg-surface-container-low p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={value === tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 min-[481px]:flex-row min-[481px]:gap-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary ${value === tab.id ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
          >
            <span className="min-w-0 truncate">{tab.label}</span>
            <span className={`min-w-5 rounded-full px-1 text-center leading-5 tabular-nums ${tab.id === "unread" && counts.unread > 0 ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface-variant"}`}>{counts[tab.id]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
