"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { TooltipBubble } from "@/components/ui/TooltipBubble";
import { isTruncated, readableText } from "@/components/ui/truncation";
import { useTooltip } from "@/components/ui/use-tooltip";

type TruncatedTextProps = {
  children: ReactNode;
  /** Clases de la caja que recorta; el ancho máximo se cambia con `--cell-max` en un antecesor. */
  className?: string;
};

/** Una sola línea con «…». El tooltip con el texto completo existe solo mientras está cortado de verdad. */
export function TruncatedText({ children, className = "" }: TruncatedTextProps) {
  const [fullText, setFullText] = useState<string | null>(null);
  const { open, close, anchorRef, bubbleProps, triggerProps } = useTooltip<HTMLDivElement>(fullText);

  // Se mide en cada pintado (puede cambiar el texto) y cuando cambia la caja (columna o ventana)
  useLayoutEffect(() => {
    const element = anchorRef.current;
    if (!element) return;
    const measure = () => setFullText(isTruncated(element) ? readableText(element) : null);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [anchorRef, children]);

  // Si deja de estar cortado con el tooltip abierto, no debe reaparecer solo la próxima vez
  useLayoutEffect(() => {
    if (fullText === null) close();
  }, [fullText, close]);

  return (
    <div className="min-w-0">
      {/* Con un campo de edición dentro no se recorta: cortaría su anillo de foco */}
      <div
        ref={anchorRef}
        {...(fullText ? triggerProps : {})}
        tabIndex={fullText ? 0 : undefined}
        className={`max-w-[var(--cell-max,18rem)] truncate rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary has-[input]:max-w-none has-[input]:overflow-visible ${className}`}
      >
        {children}
      </div>
      {open && fullText ? <TooltipBubble {...bubbleProps}>{fullText}</TooltipBubble> : null}
    </div>
  );
}
