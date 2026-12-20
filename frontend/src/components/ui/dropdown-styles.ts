/**
 * Medidas comunes de los desplegables. Solo tamaño y espaciado: cada componente pone sus colores.
 * Son compactas con ratón y recuperan los 44 px con `pointer-coarse`, porque un dedo necesita más diana.
 */

/** Alto de una fila pulsable del panel. */
export const DROPDOWN_ROW_HEIGHT = "min-h-8 pointer-coarse:min-h-11";

/** Botón cuadrado de solo icono dentro de un panel (asa, volver). */
export const DROPDOWN_ICON_BUTTON_SIZE = "size-8 pointer-coarse:size-11";

/** Opción de una línea: icono o casilla opcional y texto. */
export const DROPDOWN_OPTION_CLASS = `flex w-full items-center gap-2 rounded-lg px-2.5 py-1 text-left text-body-sm ${DROPDOWN_ROW_HEIGHT}`;

/** Avisos dentro del panel (vacío, cargando, error), alineados con el texto de las opciones. */
export const DROPDOWN_MESSAGE_CLASS = "px-2.5 py-1.5 text-body-sm";

/** Buscador dentro de un panel. En táctil el texto sube a 16 px para que iOS no haga zoom al enfocarlo. */
export const DROPDOWN_SEARCH_SIZE = "h-8 w-full rounded-lg px-2.5 text-body-sm pointer-coarse:h-11 pointer-coarse:text-base";

/** Buscador completo de un panel, con sus colores: el mismo en los filtros y en los desplegables múltiples. */
export const DROPDOWN_SEARCH_CLASS = `${DROPDOWN_SEARCH_SIZE} border border-outline-variant bg-surface-container-low text-on-surface outline-none placeholder:text-on-surface-variant/70 focus:border-primary-container focus:ring-2 focus:ring-primary-container/15`;

/** Controles de la barra de una tabla (buscador, filtros, columnas): comparten alto para alinearse. */
export const DROPDOWN_TRIGGER_SIZE = "min-h-9 text-body-sm pointer-coarse:min-h-11";
