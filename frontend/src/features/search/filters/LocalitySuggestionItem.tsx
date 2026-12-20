"use client";

import type { ReactNode } from "react";
import { DROPDOWN_ROW_HEIGHT } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  formatBufeteCount,
  getLocalityLabel,
  getLocalityRegionSuffix,
  getLocalityTypeShortLabel,
} from "@/features/search/services/localidades.service";
import type { SpainLocality } from "@/models/localidad.model";

type LocalitySuggestionItemProps = {
  item: SpainLocality;
  locale: "es" | "en";
  query: string;
  active: boolean;
  typeLabels: {
    province: string;
    municipality: string;
    zone: string;
    community: string;
  };
  onSelect: () => void;
  onMouseEnter: () => void;
  buttonRef: (element: HTMLButtonElement | null) => void;
};

function highlightName(name: string, query: string): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) {
    return <span className="font-semibold text-on-surface">{name}</span>;
  }

  const lowerName = name.toLocaleLowerCase("es");
  const lowerQuery = trimmed.toLocaleLowerCase("es");
  const index = lowerName.indexOf(lowerQuery);

  if (index < 0) {
    return <span className="font-semibold text-on-surface">{name}</span>;
  }

  return (
    <>
      {index > 0 ? <span className="text-on-surface">{name.slice(0, index)}</span> : null}
      <span className="font-semibold text-on-surface">
        {name.slice(index, index + trimmed.length)}
      </span>
      {index + trimmed.length < name.length ? (
        <span className="text-on-surface">{name.slice(index + trimmed.length)}</span>
      ) : null}
    </>
  );
}

export function LocalitySuggestionItem({
  item,
  locale,
  query,
  active,
  typeLabels,
  onSelect,
  onMouseEnter,
  buttonRef,
}: LocalitySuggestionItemProps) {
  const name = getLocalityLabel(item, locale);
  const region = getLocalityRegionSuffix(item, locale);
  const typeLabel = getLocalityTypeShortLabel(item, typeLabels);
  const showCount = typeof item.bufeteCount === "number";

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`flex ${DROPDOWN_ROW_HEIGHT} w-full flex-col justify-center border-b border-outline-variant/40 px-2.5 py-1 text-left transition-colors last:border-b-0 hover:bg-surface-container-low ${
        active ? "bg-surface-container-low" : ""
      }`}
      onMouseDown={(event) => event.preventDefault()}
      onMouseEnter={onMouseEnter}
      onClick={onSelect}
    >
      <span className="flex min-w-0 items-baseline gap-1 text-body-sm leading-snug">
        <span className="min-w-0 truncate">{highlightName(name, query)}</span>
        {region ? (
          <>
            <span className="shrink-0 text-on-surface-variant">,</span>
            <span className="min-w-0 truncate text-on-surface-variant">{region}</span>
          </>
        ) : null}
      </span>
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-body-sm text-on-surface-variant">
          <MaterialIcon name="location_on" className="shrink-0 text-base text-outline" />
          <span>{typeLabel}</span>
        </span>
        {showCount ? (
          <span className="shrink-0 tabular-nums text-body-sm font-medium text-on-surface-variant">
            {formatBufeteCount(item.bufeteCount!, locale)}
          </span>
        ) : null}
      </span>
    </button>
  );
}
