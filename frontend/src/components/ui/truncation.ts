/** Si el texto de una caja de una sola línea no cabe entero y el navegador lo está cortando. */
export function isTruncated(element: Pick<HTMLElement, "scrollWidth" | "clientWidth">): boolean {
  return element.scrollWidth > element.clientWidth;
}

/** Texto que una persona lee en el elemento: sin adornos ocultos, como el nombre interno de los iconos. */
export function readableText(element: HTMLElement): string {
  const copy = element.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden]:not([aria-hidden="false"])').forEach((node) => node.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}
