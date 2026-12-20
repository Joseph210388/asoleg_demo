"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { describeValidity, type FormControl } from "@/lib/field-errors";

const CONTROL_SELECTOR = "input:not([type=hidden], [type=checkbox], [type=radio]), select, textarea";

type FieldErrorProps = {
  /** Error que viene de fuera: del servidor o de una comprobación entre campos */
  error?: string | null;
  /** Marca el campo en rojo sin repetir el texto, cuando el mensaje sale bajo otro campo */
  hideMessage?: boolean;
  /** id del mensaje, por si otro campo también debe describirse con él */
  id?: string;
};

function findControl(message: HTMLElement | null): FormControl | null {
  const previous = message?.previousElementSibling;
  if (!previous) return null;
  return previous.matches(CONTROL_SELECTOR) ? (previous as FormControl) : previous.querySelector<FormControl>(CONTROL_SELECTOR);
}

/**
 * Dentro de un <label> el navegador sumaría el mensaje al nombre del campo («Nombre Este campo es
 * obligatorio»). Devuelve el texto de la etiqueta sin él, o null si no hace falta corregir nada.
 */
function findCleanLabel(control: Element, message: Element): string | null {
  const label = message.closest("label");
  if (!label?.contains(control) || control.hasAttribute("aria-label") || control.hasAttribute("aria-labelledby")) return null;
  const copy = label.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[role="alert"], [aria-hidden]:not([aria-hidden="false"]), input, select, textarea').forEach((node) => node.remove());
  return copy.textContent?.trim() || null;
}

function setDescribedBy(control: Element, id: string, present: boolean) {
  const ids = (control.getAttribute("aria-describedby") ?? "").split(" ").filter((current) => current && current !== id);
  if (present) ids.push(id);
  if (ids.length > 0) control.setAttribute("aria-describedby", ids.join(" "));
  else control.removeAttribute("aria-describedby");
}

/**
 * Mensaje de error de un campo. Se coloca justo después del control (o de su envoltorio) y se
 * engancha solo: le pone aria-invalid (de ahí sale el borde rojo, ver globals.css) y aria-describedby.
 * Además del error que reciba, enseña lo que el navegador ya sabe del campo (required, type, minLength).
 */
export function FieldError({ error = null, hideMessage = false, id: givenId }: FieldErrorProps) {
  const messages = useI18n().dictionary.fieldErrors;
  const generatedId = useId();
  const id = givenId ?? generatedId;
  const ref = useRef<HTMLSpanElement>(null);
  const dirty = useRef(false);
  const touched = useRef(false);
  const timer = useRef(0);
  const [nativeError, setNativeError] = useState<string | null>(null);
  // El error externo que la persona ya ha empezado a corregir
  const [dismissed, setDismissed] = useState<string | null>(null);

  useEffect(() => {
    const control = findControl(ref.current);
    if (!control) return;
    const check = () => {
      const next = describeValidity(control, messages);
      // Una vez corregido, no se vuelve a avisar hasta que salga otra vez del campo
      if (!next) touched.current = false;
      setNativeError(next);
    };
    const onEdit = () => {
      dirty.current = true;
      setDismissed(error);
      if (touched.current) check();
    };
    const onLeave = () => {
      if (!dirty.current) return;
      // Se mira después: los desplegables con buscador reponen su valor al perder el foco
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        touched.current = true;
        check();
      });
    };
    const onSubmit = () => {
      // Al reintentar, el mismo error del servidor tiene que poder salir otra vez
      setDismissed(null);
      touched.current = true;
      check();
    };
    const form = control.form;
    control.addEventListener("input", onEdit);
    control.addEventListener("change", onEdit);
    control.addEventListener("focusout", onLeave);
    form?.addEventListener("submit", onSubmit);
    return () => {
      control.removeEventListener("input", onEdit);
      control.removeEventListener("change", onEdit);
      control.removeEventListener("focusout", onLeave);
      form?.removeEventListener("submit", onSubmit);
    };
  });

  // Solo al desmontar: cancelarla en cada repintado se comía el aviso al pasar de un campo a otro
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Un valor puesto desde el código (elegir de una lista) no dispara eventos: se revisa al repintar.
  // Sin dependencias a propósito, porque la validez vive en el DOM; no hay bucle: solo actúa con un error puesto
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const control = findControl(ref.current);
    if (nativeError && control?.validity.valid) {
      touched.current = false;
      setNativeError(null);
    }
  });

  const externalError = error !== dismissed ? error : null;
  const message = externalError || nativeError;
  // Lo que se calla es solo el mensaje compartido: un fallo propio del campo se sigue diciendo
  const silent = hideMessage && Boolean(externalError);

  useEffect(() => {
    const control = findControl(ref.current);
    if (!control || !message || !ref.current) return;
    const cleanLabel = findCleanLabel(control, ref.current);
    if (cleanLabel) control.setAttribute("aria-label", cleanLabel);
    control.setAttribute("aria-invalid", "true");
    setDescribedBy(control, id, !silent);
    return () => {
      if (cleanLabel) control.removeAttribute("aria-label");
      control.removeAttribute("aria-invalid");
      setDescribedBy(control, id, false);
    };
  });

  // span y no p: muchos campos van dentro de su <label>
  return (
    <span ref={ref} id={id} role="alert" hidden={!message || silent} className="block text-xs font-normal normal-case tracking-normal text-error">
      {message}
    </span>
  );
}
