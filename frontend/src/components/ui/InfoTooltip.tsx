"use client";

import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { TooltipBubble } from "@/components/ui/TooltipBubble";
import { useTooltip } from "@/components/ui/use-tooltip";

type InfoTooltipProps = {
  label: string;
  content: ReactNode;
  /** Junto a un rótulo se come su margen; en una fila de botones ocupa sus 44 px completos */
  standalone?: boolean;
};

/** Icono «i» con una explicación que sale al pasar el ratón, al enfocar con teclado o al tocar. */
export function InfoTooltip({ label, content, standalone = false }: InfoTooltipProps) {
  const { anchorRef, bubbleProps, triggerProps } = useTooltip<HTMLButtonElement>(content);

  return (
    <span className="inline-flex">
      <button
        ref={anchorRef}
        type="button"
        aria-label={label}
        aria-describedby={bubbleProps.id}
        {...triggerProps}
        className={`${standalone ? "size-9 pointer-coarse:size-11" : "-my-3 size-11"} flex shrink-0 items-center justify-center rounded-md text-on-surface-variant outline-none hover:bg-surface-container hover:text-primary focus-visible:ring-2 focus-visible:ring-primary`}
      >
        <MaterialIcon name="info" className="text-xl" />
      </button>
      <TooltipBubble {...bubbleProps}>{content}</TooltipBubble>
    </span>
  );
}
