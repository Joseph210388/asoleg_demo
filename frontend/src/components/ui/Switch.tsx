import type { InputHTMLAttributes } from "react";

/** Interruptor de encendido y apagado. Va dentro de un label para que toda la fila responda al clic. */
export function Switch(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role" | "className">) {
  return (
    <span className="inline-flex shrink-0">
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span aria-hidden className="relative h-7 w-12 cursor-pointer rounded-full bg-outline-variant transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-primary-container peer-checked:after:translate-x-5 peer-disabled:cursor-default peer-disabled:opacity-60 peer-focus-visible:ring-2 peer-focus-visible:ring-secondary" />
    </span>
  );
}
