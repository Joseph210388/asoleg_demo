import type { ComponentPropsWithRef } from "react";

/** Caja negra del tooltip; vive como popover para no quedar recortada por ningún overflow. */
export function TooltipBubble(props: Omit<ComponentPropsWithRef<"span">, "className">) {
  return (
    <span
      role="tooltip"
      popover="manual"
      {...props}
      className="pointer-events-none right-auto m-0 w-max max-w-[min(18rem,calc(100vw-1.5rem))] whitespace-pre-line rounded-lg border-0 bg-black px-3 py-2 text-left text-sm font-normal normal-case tracking-normal text-white shadow-lg [overflow-wrap:anywhere]"
    />
  );
}
