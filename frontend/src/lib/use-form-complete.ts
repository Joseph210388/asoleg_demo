"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Dice si un formulario tiene ya todo lo obligatorio, para no dejar pulsar «Enviar» antes.
 * Se apoya en lo que declara cada campo (required, type, minLength): no hay una lista aparte.
 */
export function useFormComplete() {
  const form = useRef<HTMLFormElement | null>(null);
  const [complete, setComplete] = useState(false);
  const check = useCallback(() => {
    if (form.current) setComplete(form.current.checkValidity());
  }, []);

  const formRef = useCallback(
    (node: HTMLFormElement | null) => {
      form.current = node;
      if (!node) return;
      // Hay campos que cambian sin que se repinte quien usa el formulario (listas que cargan después)
      // Se mira después de que React procese la tecla: hacerlo antes repinta el campo y borra lo escrito
      const checkLater = () => window.setTimeout(check);
      const observer = new MutationObserver(check);
      observer.observe(node, { subtree: true, childList: true, attributes: true });
      const events = ["input", "change", "focusout"];
      events.forEach((name) => node.addEventListener(name, checkLater));
      return () => {
        observer.disconnect();
        events.forEach((name) => node.removeEventListener(name, checkLater));
        form.current = null;
      };
    },
    [check],
  );

  // Y los valores puestos desde el código (un borrador, una ficha recién leída)
  useEffect(check);

  return { formRef, complete };
}
