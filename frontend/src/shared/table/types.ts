import type { ReactNode } from "react";

export type DataTableAlign = "left" | "center" | "right";

export type DataTablePageSize = 5 | 10 | 20 | 50;

export const DATA_TABLE_PAGE_SIZES: readonly DataTablePageSize[] = [
  5, 10, 20, 50,
] as const;

/** `grid`: tablas del admin. `plain`: tabla dentro de una ficha, sin rejilla y con el pie fuera. */
export type DataTableVariant = "grid" | "plain";

export type DataTableCellContext = {
  /** Si la columna no se pinta porque no cabe: otra celda puede mostrar su dato. */
  isFolded: (columnId: string) => boolean;
};

export type DataTableColumn<T> = {
  id: string;
  /** Con `""` es una columna de foto o logo: no se oculta ni se mueve. */
  header: ReactNode;
  /** Nombre en el panel de columnas, si `header` no es texto. */
  label?: string;
  /** Ancho en px del contenedor por debajo del cual la columna se pliega. */
  minContainerWidth?: number;
  /** Sus celdas son la cabecera de cada fila (`th scope="row"`). */
  rowHeader?: boolean;
  align?: DataTableAlign;
  headerClassName?: string;
  cellClassName?: string;
  /** Con `false` la tabla no envuelve la celda en una línea con «…»: la celda recorta sus propios textos. */
  truncate?: boolean;
  cell: (row: T, context: DataTableCellContext) => ReactNode;
};

export type DataTableFilterOption = {
  value: string;
  label: string;
  /** Valores del filtro padre a los que pertenece (las provincias en las que existe una población). */
  groups?: readonly string[];
};

export type DataTableOptionsQuery = {
  query: string;
  offset: number;
  limit: number;
  /** Lo marcado en el filtro del que depende. */
  parents: readonly string[];
  signal: AbortSignal;
};

export type DataTableOptionsPage = {
  options: readonly DataTableFilterOption[];
  hasMore: boolean;
};

/** Trae una página de opciones. Debe ser estable entre renders: cambiarla vuelve a pedir la lista. */
export type DataTableOptionsLoader = (query: DataTableOptionsQuery) => Promise<DataTableOptionsPage>;

/**
 * Filtro de columna con varias opciones a la vez: dentro de un filtro vale cualquiera de las marcadas
 * y entre filtros deben cumplirse todos.
 */
export type DataTableFilter<T> = {
  id: string;
  label: string;
  getValue: (row: T) => string | readonly string[];
  /** Id del filtro que acota las opciones de este. */
  dependsOn?: string;
} & (
  | { options: readonly DataTableFilterOption[]; loadOptions?: never }
  | { options?: never; loadOptions: DataTableOptionsLoader }
);

export type DataTableSelection = {
  selected: ReadonlySet<string | number>;
  onChange: (selected: Set<string | number>) => void;
  /** Botones que actúan sobre lo marcado. */
  actions: ReactNode;
};

export type DataTableProps<T> = {
  /** Identifica la tabla para recordar sus columnas; estable y distinto en cada tabla. */
  tableId: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  loading?: boolean;
  emptyMessage?: string;
  emptyFilteredMessage?: string;
  loadingMessage?: string;
  className?: string;
  /** Ancho mínimo de la tabla para scroll horizontal en móvil */
  minTableWidthClassName?: string;
  variant?: DataTableVariant;
  /** Título de la tabla para lectores de pantalla. */
  caption?: string;
  /** Qué se cuenta en el pie («Abogados»); por defecto, «Registros». */
  totalLabel?: string;
  /** Filas por página iniciales (5 | 10 | 20 | 50). Por defecto 10. */
  defaultPageSize?: DataTablePageSize;
  /**
   * Altura máxima del área con scroll (cabecera sticky dentro).
   * La página no crece: hace scroll la tabla.
   */
  maxBodyHeightClassName?: string;
  /**
   * Activa la caja de búsqueda de la tabla (no es la barra superior del panel).
   * Por defecto true si se pasa getSearchText.
   */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Texto indexable por fila (obligatorio si searchable). */
  getSearchText?: (row: T) => string;
  /** Filtros opcionales encima de la tabla, todos dentro de un desplegable. */
  filters?: readonly DataTableFilter<T>[];
  /** Añade una columna de casillas para actuar sobre varias filas. */
  selection?: DataTableSelection;
};
