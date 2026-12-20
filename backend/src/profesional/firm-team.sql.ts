// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/**
 * Reglas del equipo de un despacho que comparten varios módulos (portal, cuentas y admin).
 * Son funciones sueltas y no un servicio para poder usarlas dentro de cualquier transacción.
 */

/** Despacho que ocupa plaza del plan y sale en la web: ni borrado, ni bloqueado, ni desactivado. */
export const ACTIVE_FIRM_SQL =
  'is_deleted = false AND locked_at IS NULL AND deactivated_at IS NULL';

type Queryable = {
  query: (sql: string, params?: unknown[]) => Promise<unknown>;
};

/**
 * Borrado lógico de un despacho, tenga los abogados que tenga: sus reseñas e historial se conservan.
 * Las invitaciones pendientes se cancelan. Debe llamarse dentro de una transacción.
 */
export async function softDeleteFirm(
  manager: Queryable,
  firmId: number,
): Promise<void> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/**
 * Cierto si el miembro (alias de law_firm_members) no cabe en el plan de la organización del
 * despacho (alias de law_firms). El titular siempre cabe; el resto, por orden de llegada.
 * Se calcula al vuelo para que al subir de plan vuelva solo, sin tocar datos.
 */
export function suspendedMemberSql(member: string, firm: string): string {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/** Especialidades que puede anunciar el despacho ($1): las de sus miembros no suspendidos. */
export const TEAM_CATEGORIES_SQL = `SELECT DISTINCT lc.category_id
  FROM law_firm_members m
  INNER JOIN law_firms f ON f.id = m.law_firm_id
  INNER JOIN lawyers l ON l.id = m.lawyer_id AND l.is_deleted = false
  INNER JOIN lawyer_categories lc ON lc.lawyer_id = l.id AND lc.is_deleted = false
  WHERE f.id = $1 AND m.is_deleted = false AND NOT ${suspendedMemberSql('m', 'f')}`;

/**
 * Quita del despacho las especialidades que ya no cubre nadie. Nunca añade las que el titular
 * no eligió; solo si se queda sin ninguna recupera las del fundador, para no salir del buscador.
 * Los bufetes colectivos quedan fuera: los gestiona el equipo de ASOLEG.
 */
export async function syncFirmCategories(
  db: Queryable,
  firmId: number,
): Promise<void> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

export async function syncOrganizationCategories(
  db: Queryable,
  organizationId: number,
): Promise<void> {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
