/** Fecha de calendario `YYYY-MM-DD`, sin hora. */
type Day = string;

export type DateRange = { desde: Day; hasta: Day };

/** Periodos con fechas calculables, en el orden en que se ofrecen. */
export const PERIOD_PRESETS = [
  "lastWeek",
  "yesterday",
  "today",
  "lastMonth",
  "last3Months",
  "last6Months",
  "lastYear",
  "sameMonthLastYear",
] as const;

type Preset = (typeof PERIOD_PRESETS)[number];

export type PeriodSelection = { id: "all" | Preset } | ({ id: "custom" } & DateRange);

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** El día que es en España, sea cual sea la zona horaria del navegador. */
export function madridToday(now: Date): Day {
  return dayFormat.format(now);
}

// Toda la aritmética va en UTC: ahí todos los días duran 24 h y los cambios de hora no descuadran nada.
// `month` empieza en 0 y, como en Date, los valores fuera de rango pasan al mes o año vecino.
function toDay(year: number, month: number, day: number): Day {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function parts(value: Day) {
  const [year, month, day] = value.split("-").map(Number);
  return { year, month: month - 1, day };
}

function addDays(value: Day, amount: number): Day {
  const { year, month, day } = parts(value);
  return toDay(year, month, day + amount);
}

/** Si el mes de destino es más corto se queda en su último día: el 31 de mayo menos 3 meses es el 28 de febrero. */
function subtractMonths(value: Day, amount: number): Day {
  const { year, month, day } = parts(value);
  const lastDay = parts(toDay(year, month - amount + 1, 0)).day;
  return toDay(year, month - amount, Math.min(day, lastDay));
}

function fullMonth(year: number, month: number): DateRange {
  return { desde: toDay(year, month, 1), hasta: toDay(year, month + 1, 0) };
}

/** Lunes de la semana a la que pertenece el día. */
function startOfWeek(value: Day): Day {
  const { year, month, day } = parts(value);
  // getUTCDay cuenta desde el domingo; se gira para que el lunes sea 0
  return addDays(value, -((new Date(Date.UTC(year, month, day)).getUTCDay() + 6) % 7));
}

function presetRange(preset: Preset, today: Day): DateRange {
  const { year, month } = parts(today);
  switch (preset) {
    case "today":
      return { desde: today, hasta: today };
    case "yesterday":
      return { desde: addDays(today, -1), hasta: addDays(today, -1) };
    case "lastWeek": {
      const monday = startOfWeek(today);
      return { desde: addDays(monday, -7), hasta: addDays(monday, -1) };
    }
    case "lastMonth":
      return fullMonth(year, month - 1);
    case "last3Months":
      return { desde: subtractMonths(today, 3), hasta: today };
    case "last6Months":
      return { desde: subtractMonths(today, 6), hasta: today };
    case "lastYear":
      return { desde: toDay(year - 1, 0, 1), hasta: toDay(year - 1, 11, 31) };
    case "sameMonthLastYear":
      return fullMonth(year - 1, month);
  }
}

/** Extremos (incluidos) del periodo elegido; `null` cuando no hay filtro. */
export function resolveRange(selection: PeriodSelection, today: Day): DateRange | null {
  if (selection.id === "all") return null;
  if (selection.id === "custom") return { desde: selection.desde, hasta: selection.hasta };
  return presetRange(selection.id, today);
}

type DayCounts = { fecha: Day; abogado: number; cliente: number };

export type Grouping = "day" | "week" | "month";

export type SeriesPoint = DateRange & { abogado: number; cliente: number };

// A partir de estos días la línea tiene tantos puntos que deja de leerse
const MAX_DAILY_POINTS = 93;
const MAX_WEEKLY_DAYS = 200;

function groupingFor(days: number): Grouping {
  if (days <= MAX_DAILY_POINTS) return "day";
  return days <= MAX_WEEKLY_DAYS ? "week" : "month";
}

const bucketKey: Record<Grouping, (day: Day) => string> = {
  day: (day) => day,
  week: startOfWeek,
  month: (day) => day.slice(0, 7),
};

/** Agrupa la serie diaria (completa y ordenada) por día, semana o mes según lo que abarque. */
export function groupSeries(rows: readonly DayCounts[]): { grouping: Grouping; points: SeriesPoint[] } {
  const grouping = groupingFor(rows.length);
  const points: SeriesPoint[] = [];
  let currentKey: string | null = null;
  for (const { fecha, abogado, cliente } of rows) {
    const key = bucketKey[grouping](fecha);
    const last = points.at(-1);
    if (last && key === currentKey) {
      last.hasta = fecha;
      last.abogado += abogado;
      last.cliente += cliente;
    } else {
      points.push({ desde: fecha, hasta: fecha, abogado, cliente });
      currentKey = key;
    }
  }
  return { grouping, points };
}
