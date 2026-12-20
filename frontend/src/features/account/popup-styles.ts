/** Estilos comunes a los popups de perfil (cliente, abogado y admin), para que se vean igual. */
export const popupLabelClass = "flex flex-col gap-2 text-body-md font-medium text-on-surface-variant";

export const popupFieldClass =
  "min-h-11 w-full rounded-lg border-0 bg-surface-container-low px-3.5 text-body-md text-on-surface outline-none transition-colors focus:ring-2 focus:ring-primary-container/20";

export const popupTabClass = (active: boolean) =>
  `min-h-11 shrink-0 border-b-2 pb-2 text-body-md font-medium transition-colors ${
    active
      ? "border-primary-container text-primary-container"
      : "border-transparent text-on-surface-variant hover:text-on-surface"
  }`;

/** Botón principal de los formularios de cuenta: a la derecha, y a todo el ancho en móvil. */
export const popupSubmitClass =
  "min-h-11 self-end rounded-lg bg-primary-container px-5 py-2.5 text-body-md font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 max-sm:w-full";
