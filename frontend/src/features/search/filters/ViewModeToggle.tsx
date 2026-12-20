"use client";

import { motion, type Transition } from "framer-motion";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";

export type ViewMode = "list" | "map";

type ViewModeToggleProps = {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
  /** Solo en búsqueda: morphing con layoutId de Framer Motion */
  morphLayout?: boolean;
  layoutTransition?: Transition;
  ariaLabel?: string;
};

export function ViewModeToggle({
  viewMode,
  onChange,
  className = "",
  morphLayout = false,
  layoutTransition,
  ariaLabel,
}: ViewModeToggleProps) {
  const { dictionary } = useI18n();

  const toggleClass =
    `flex shrink-0 rounded-lg border border-outline-variant bg-surface-container-lowest/95 p-1 shadow-md backdrop-blur-sm ${className}`.trim();

  const buttons = (
    <>
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === "list"}
        onClick={() => onChange("list")}
        className={`flex min-h-10 min-w-22 items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-body-md font-medium sm:min-w-28 sm:gap-2 sm:px-4 ${
          viewMode === "list"
            ? "bg-surface-container-highest text-on-surface shadow-sm"
            : "text-on-surface-variant"
        }`}
      >
        <MaterialIcon name="view_list" className="text-lg" />
        {dictionary.common.list}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === "map"}
        onClick={() => onChange("map")}
        className={`flex min-h-10 min-w-22 items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-body-md font-medium sm:min-w-28 sm:gap-2 sm:px-4 ${
          viewMode === "map"
            ? "bg-surface-container-highest text-on-surface shadow-sm"
            : "text-on-surface-variant"
        }`}
      >
        <MaterialIcon name="map" className="text-lg" />
        {dictionary.common.map}
      </button>
    </>
  );

  const label = ariaLabel ?? dictionary.common.list;

  if (!morphLayout) {
    return (
      <div className={toggleClass} role="tablist" aria-label={label}>
        {buttons}
      </div>
    );
  }

  return (
    <motion.div
      layoutId="busqueda-view-toggle"
      transition={layoutTransition}
      className={toggleClass}
      role="tablist"
      aria-label={label}
    >
      {buttons}
    </motion.div>
  );
}
