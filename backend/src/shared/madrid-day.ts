// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
/** Fecha de calendario en España de una expresión SQL `timestamptz`. */
export const localDay = (expression: string): string => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};

/** El día de hoy en España, en SQL. */
export const LOCAL_TODAY_SQL = localDay('NOW()');

/** Fecha de calendario en España de una columna `timestamp` sin zona horaria, que está en UTC. */
export const localDayFromUtc = (column: string): string => {
  throw new Error('Lógica privada: disponible solo en la versión completa');
};
