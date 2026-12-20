"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parsePreferences, type ColumnPreferences } from "./column-preferences";

const CHANGE_EVENT = "asoleg:table-columns";
const storageKey = (tableId: string) => `asoleg.table-columns.${tableId}`;

// El navegador puede negar el almacenamiento (modo privado, cookies bloqueadas): la tabla debe seguir funcionando
function readRaw(tableId: string): string | null {
  try {
    return window.localStorage.getItem(storageKey(tableId));
  } catch {
    return null;
  }
}

function writeRaw(tableId: string, value: ColumnPreferences | null) {
  try {
    if (value) window.localStorage.setItem(storageKey(tableId), JSON.stringify(value));
    else window.localStorage.removeItem(storageKey(tableId));
  } catch {
    return;
  }
  // El evento `storage` solo avisa a otras pestañas; esta se avisa a sí misma
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Preferencias de columnas de una tabla, recordadas en este navegador. En el servidor salen vacías. */
export function useColumnPreferences(tableId: string) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(tableId), () => null);
  const preferences = useMemo(() => parsePreferences(raw), [raw]);
  // Se relee antes de escribir para no pisar un cambio hecho en el mismo instante desde otro control
  const update = useCallback(
    (patch: Partial<ColumnPreferences>) => writeRaw(tableId, { ...parsePreferences(readRaw(tableId)), ...patch }),
    [tableId],
  );
  const reset = useCallback(() => writeRaw(tableId, null), [tableId]);
  return { preferences, update, reset };
}
