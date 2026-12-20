"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";

export type FichaTabItem = { id: string; label: string; icon: string };

type FichaTabsProps = {
  items: FichaTabItem[];
  current: string;
  onChange: (id: string) => void;
};

export function FichaTabs({ items, current, onChange }: FichaTabsProps) {
  return (
    <div role="tablist" className="flex shrink-0 gap-1 border-b border-outline-variant/60 px-2 sm:px-6">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={current === item.id}
          onClick={() => onChange(item.id)}
          className={`flex min-h-12 flex-1 items-center justify-center gap-2 border-b-2 px-2 text-center text-sm font-semibold sm:flex-none sm:px-3 sm:text-body-md ${current === item.id ? "border-secondary text-on-surface" : "border-transparent text-on-surface-variant hover:text-on-surface"}`}
        >
          <MaterialIcon name={item.icon} className="hidden text-lg sm:inline" />
          {item.label}
        </button>
      ))}
    </div>
  );
}
