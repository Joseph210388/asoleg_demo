"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  FILTER_FIELD_CLASS,
  FILTER_FIELD_OPEN_CLASS,
  FILTER_LISTBOX_CLASS,
  filterOptionClass,
} from "@/features/search/filters/filter-field-styles";

type FilterSelectProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  className?: string;
};

export function FilterSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  className = "",
}: FilterSelectProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const allOptions = useMemo(() => ["" as const, ...options], [options]);
  const selectedLabel = value || placeholder;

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
    const index = allOptions.findIndex((option) => option === value);
    setActiveIndex(index >= 0 ? index : 0);
  }, [open, value, allOptions]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const selectValue = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`.trim()}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((index) => Math.min(index + 1, allOptions.length - 1));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            setActiveIndex((index) => Math.max(index - 1, 0));
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (open) selectValue(allOptions[activeIndex] ?? "");
            else setOpen(true);
          }
          if (event.key === "Escape") setOpen(false);
        }}
        className={`${FILTER_FIELD_CLASS} ${open ? FILTER_FIELD_OPEN_CLASS : ""} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30`.trim()}
      >
        <span
          className={`min-w-0 flex-1 truncate text-left ${
            value ? "text-on-surface" : "text-outline"
          }`}
        >
          {selectedLabel}
        </span>
        <MaterialIcon
          name="expand_more"
          className={`shrink-0 text-outline transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className={FILTER_LISTBOX_CLASS}>
          {allOptions.map((option, index) => {
            const label = option || placeholder;
            const isSelected = option === value;
            return (
              <li key={option || "__all__"} role="option" aria-selected={isSelected}>
                <button
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  className={filterOptionClass(activeIndex === index, isSelected)}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectValue(option)}
                >
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
