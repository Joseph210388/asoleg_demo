import { getAdminToken } from "@/features/auth/admin/admin-session";
import { getProfesionalToken } from "@/features/auth/profesional/profesional-session";

/**
 * Dice si hay que contar esto en las estadísticas: una vez por pestaña y nunca cuando mira
 * el propio equipo (admin o abogado), que inflaría las cifras.
 */
export function shouldRecord(key: string): boolean {
  if (getAdminToken() || getProfesionalToken()) return false;
  const storageKey = `asoleg.stat.${key}`;
  try {
    if (window.sessionStorage.getItem(storageKey)) return false;
    window.sessionStorage.setItem(storageKey, "1");
  } catch {
    // Sin almacenamiento (modo privado estricto) se cuenta igual
  }
  return true;
}
