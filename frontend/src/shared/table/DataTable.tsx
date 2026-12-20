"use client";

import { normalizeText } from "@/lib/normalize-text";
import { useEffect, useMemo, useRef, useState } from "react";
import { DROPDOWN_TRIGGER_SIZE } from "@/components/ui/dropdown-styles";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { TruncatedText } from "@/components/ui/TruncatedText";
import { useI18n } from "@/i18n/I18nProvider";
import { ColumnsMenu } from "./ColumnsMenu";
import { clampColumnWidth, moveColumn, pickWidths, resolveHidden, resolveOrder } from "./column-preferences";
import { DataTableHeaderCell } from "./DataTableHeaderCell";
import { TablePagination } from "./TablePagination";
import type { DataTableAlign, DataTableColumn, DataTableProps, DataTableVariant } from "./types";
import { useColumnPreferences } from "./use-column-preferences";
import { useColumnResize } from "./use-column-resize";
import { useContentWidths } from "./use-content-widths";
import { useElementWidth } from "./use-element-width";
import { usePagination } from "./use-pagination";
import { useScrollReset } from "./use-scroll-reset";
import { TableFilters, type FilterValues } from "./TableFilters";

const alignClass: Record<DataTableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

/** Con esta cantidad de columnas o menos no merece la pena ofrecer ocultar, ordenar ni redimensionar. */
const MAX_PLAIN_COLUMNS = 4;
/** Ancho en px de la casilla de selección (debe coincidir con `w-12` y `left-12`). */
const SELECTION_WIDTH = 48;
/** Ancho en px de una columna que reaparece sin haberse medido nunca. */
const FALLBACK_WIDTH = 160;

const variantClasses: Record<
  DataTableVariant,
  { capsule: string; text: string; padding: string; bodyPadding: string; header: string; headerCell: string; bodyCell: string; row: string; pagination: string }
> = {
  grid: {
    capsule: "rounded-2xl border border-primary-container/35 shadow-[0_8px_28px_rgba(13,28,50,0.06)]",
    text: "text-body-sm sm:text-body-md",
    padding: "px-3 py-2.5 sm:px-4 sm:py-3",
    bodyPadding: "px-3 py-1 sm:px-4",
    header: "bg-primary-container font-semibold text-on-primary",
    headerCell: "border-r border-white/20 last:border-r-0",
    bodyCell: "border-b border-r border-b-outline-variant border-r-outline-variant/70 last:border-r-0 [tr:last-child>&]:border-b-0",
    // Opacas: las celdas fijas heredan este fondo y por debajo pasa el resto de la fila
    row: "odd:bg-surface-container-lowest even:bg-[color-mix(in_srgb,var(--color-surface-container-low)_50%,var(--color-surface-container-lowest))]",
    pagination: "border-t border-outline-variant/80 bg-surface-container-low/80 px-3 py-3 sm:px-4",
  },
  plain: {
    capsule: "rounded-xl border border-outline-variant/70",
    text: "",
    padding: "px-3 py-2.5",
    bodyPadding: "px-3 py-1",
    header: "bg-primary-container text-label-caps font-semibold uppercase text-on-primary",
    headerCell: "",
    bodyCell: "border-b border-b-outline-variant/60 text-body-md [tr:last-child>&]:border-b-0",
    row: "odd:bg-surface-container-lowest even:bg-[color-mix(in_srgb,var(--color-surface-container-low)_60%,var(--color-surface-container-lowest))]",
    pagination: "",
  },
};

const isActions = <T,>(column: DataTableColumn<T>) => column.id === "actions";
// Las columnas sin título son de foto o logo: acompañan a la fila y no se ocultan ni se mueven
const isUntitled = <T,>(column: DataTableColumn<T>) => column.header === "";
const isData = <T,>(column: DataTableColumn<T>) => !isActions(column) && !isUntitled(column);
const columnLabel = <T,>(column: DataTableColumn<T>) =>
  column.label ?? (typeof column.header === "string" ? column.header : column.id);

/** Columnas según lo elegido por la persona: foto o logo, después los datos y las acciones al final. */
function useTableColumns<T>(tableId: string, columns: DataTableColumn<T>[]) {
  const { preferences, update, reset } = useColumnPreferences(tableId);
  const customizable = columns.length > MAX_PLAIN_COLUMNS;
  const data = columns.filter(isData);
  const dataIds = data.map((column) => column.id);
  const order = customizable ? resolveOrder(dataIds, preferences.order) : dataIds;
  // La columna que identifica la fila no se oculta: sin ella las acciones quedarían sin destinatario
  const lockedIds = data.filter((column) => column.rowHeader).map((column) => column.id);
  const hidden = customizable ? resolveHidden(dataIds, preferences.hidden, lockedIds) : [];
  const orderedData = order.map((id) => data.find((column) => column.id === id)!);

  return {
    customizable,
    hidden,
    orderedData,
    chosen: [
      ...columns.filter(isUntitled),
      ...orderedData.filter((column) => !hidden.includes(column.id)),
      ...columns.filter(isActions),
    ],
    savedWidths: pickWidths(preferences.widths, dataIds),
    update,
    reset,
  };
}

/**
 * Tabla común: búsqueda y filtros fuera de la cápsula, acciones fijas a la derecha y,
 * con más de cuatro columnas, columnas que se ocultan, se ordenan y cambian de ancho.
 */
export function DataTable<T>({
  tableId,
  columns,
  rows,
  getRowKey,
  loading = false,
  emptyMessage,
  emptyFilteredMessage,
  loadingMessage,
  className = "",
  minTableWidthClassName = "min-w-[320px]",
  variant = "grid",
  caption,
  totalLabel,
  defaultPageSize = 10,
  maxBodyHeightClassName = "max-h-[min(65vh,36rem)]",
  searchable,
  searchPlaceholder,
  getSearchText,
  filters = [],
  selection,
}: DataTableProps<T>) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.table;
  const resolvedEmpty = emptyMessage ?? t.empty;
  const resolvedEmptyFiltered = emptyFilteredMessage ?? t.emptyFiltered;
  const resolvedLoading = loadingMessage ?? t.loading;
  const resolvedSearchPlaceholder = searchPlaceholder ?? t.searchDefault;
  const styles = variantClasses[variant];
  const searchEnabled = (searchable ?? Boolean(getSearchText)) && Boolean(getSearchText);
  const hasFilters = filters.length > 0;

  const layout = useTableColumns(tableId, columns);
  const showToolbar = searchEnabled || hasFilters || Boolean(selection) || layout.customizable;
  const { widths, handleProps } = useColumnResize(layout.savedWidths, (next) => layout.update({ widths: next }));
  const [rootRef, rootWidth] = useElementWidth<HTMLDivElement>();
  const draggedId = useRef<string | null>(null);

  const isFolded = (id: string) => {
    const min = columns.find((column) => column.id === id)?.minContainerWidth;
    return min !== undefined && rootWidth !== null && rootWidth < min;
  };
  const shownColumns = layout.chosen.filter((column) => !isFolded(column.id));
  // Con columnas plegadas por falta de sitio los anchos a medida no encajan: manda el reparto automático
  const resizable = layout.customizable && !columns.some((column) => isFolded(column.id));
  const fixedLayout = resizable && Object.keys(widths).length > 0;
  const contentSizedIds = columns.filter((column) => !isData(column)).map((column) => column.id);
  const tableRef = useRef<HTMLTableElement>(null);
  const contentWidths = useContentWidths(tableRef, contentSizedIds, fixedLayout);
  const titleWidths = useContentWidths(tableRef, columns.filter(isData).map((column) => column.id), fixedLayout, "th");
  // También se acota lo guardado: puede ser de antes del mínimo o de un idioma con títulos más cortos
  const widthOf = (column: DataTableColumn<T>) =>
    isData(column)
      ? clampColumnWidth(widths[column.id] || FALLBACK_WIDTH, titleWidths[column.id])
      : contentWidths[column.id] || FALLBACK_WIDTH;
  const colCount = shownColumns.length + (selection ? 1 : 0);
  // La última de datos no fija su ancho: se queda con el sobrante y las acciones siguen pegadas al borde
  const stretchedId = shownColumns.findLast(isData)?.id;

  const [query, setQuery] = useState("");
  const [filterValues, setFilterValues] = useState<FilterValues>({});

  const filteredRows = useMemo(() => {
    // Sin buscador a la vista no puede quedar un texto escondido filtrando filas
    const needle = searchEnabled ? normalizeText(query) : "";
    return rows.filter((row) => {
      for (const filter of filters) {
        const selected = filterValues[filter.id] ?? [];
        if (selected.length === 0) continue;
        const value = filter.getValue(row);
        const values = typeof value === "string" ? [value] : value;
        if (!values.some((item) => selected.includes(item))) return false;
      }
      if (!needle || !getSearchText) return true;
      return normalizeText(getSearchText(row)).includes(needle);
    });
  }, [rows, filters, filterValues, query, searchEnabled, getSearchText]);

  const pagination = usePagination(filteredRows, defaultPageSize);
  const { pageSize, pageRows, totalRows, setPage } = pagination;
  const scrollRef = useScrollReset(pagination.page, pageSize);
  const totalSourceRows = rows.length;
  const filtersActive =
    (searchEnabled && Boolean(normalizeText(query))) ||
    Object.values(filterValues).some((value) => value.length > 0);

  useEffect(() => {
    setPage(1);
  }, [pageSize, totalRows, query, filterValues, setPage]);

  const showLoadingRow = loading && totalSourceRows === 0;
  const stateMessage = () => {
    if (showLoadingRow) return resolvedLoading;
    if (loading || totalRows > 0) return null;
    return totalSourceRows === 0 ? resolvedEmpty : resolvedEmptyFiltered;
  };
  const message = stateMessage();

  // Al cambiar lo que se ve se vacía la selección: nadie debe actuar sobre filas que ya no tiene delante
  const dropSelection = () => {
    if (selection?.selected.size) selection.onChange(new Set());
  };
  const changeQuery = (value: string) => {
    setQuery(value);
    dropSelection();
  };
  const changeFilters = (values: FilterValues) => {
    setFilterValues(values);
    dropSelection();
  };
  const clearFilters = () => {
    changeQuery("");
    setFilterValues({});
  };

  const filteredKeys = selection ? filteredRows.map(getRowKey) : [];
  const allSelected = filteredKeys.length > 0 && filteredKeys.every((key) => selection?.selected.has(key));
  const toggleRow = (key: string | number) => {
    const next = new Set(selection?.selected);
    if (!next.delete(key)) next.add(key);
    selection?.onChange(next);
  };

  const orderIds = layout.orderedData.map((column) => column.id);
  const reorderFor = (column: DataTableColumn<T>) =>
    layout.customizable && isData(column)
      ? {
          onDragStart: () => {
            draggedId.current = column.id;
          },
          onDrop: () => {
            if (draggedId.current) layout.update({ order: moveColumn(orderIds, draggedId.current, column.id) });
            draggedId.current = null;
          },
        }
      : undefined;
  const resizeFor = (column: DataTableColumn<T>) =>
    resizable && isData(column)
      ? {
          label: t.columnResize.replace("{name}", columnLabel(column)),
          width: widths[column.id],
          handlers: handleProps(column.id),
        }
      : undefined;

  // Casilla fija a la izquierda y acciones a la derecha; el z-index las deja por encima de lo que se desliza
  const selectionSticky = "sticky left-0 z-[1] w-12 min-w-12 px-0 text-center";
  // w-px: con reparto automático la columna se encoge hasta lo que ocupan sus iconos
  const actionsClass = "sticky right-0 z-[1] w-px px-1 py-1 align-middle [&>*]:mx-auto";
  // Con anchos fijos el tope de cada celda es su columna, no el máximo del reparto automático
  const clipClass = fixedLayout ? "overflow-hidden has-[input]:overflow-visible [--cell-max:100%]" : "";
  const headerClass = (column: DataTableColumn<T>) =>
    [
      styles.text,
      styles.header,
      styles.headerCell,
      isActions(column) ? actionsClass : `relative ${styles.padding} ${alignClass[column.align ?? "left"]} ${clipClass}`,
      column.headerClassName ?? "",
    ].join(" ");
  const bodyClass = (column: DataTableColumn<T>) =>
    [
      styles.text,
      styles.bodyCell,
      "text-on-surface",
      isActions(column)
        ? `${actionsClass} bg-inherit shadow-[-1px_0_0_var(--color-outline-variant)]`
        : `${styles.bodyPadding} whitespace-nowrap ${alignClass[column.align ?? "left"]} ${clipClass}`,
      column.rowHeader ? "font-normal" : "",
      column.cellClassName ?? "",
    ].join(" ");

  // El título de acciones se sobreentiende: queda solo para lectores de pantalla
  const headerContent = (column: DataTableColumn<T>) =>
    isActions(column) ? (
      <span className="sr-only">{column.header}</span>
    ) : (
      // En una línea y ajustado al texto: es lo que se mide como ancho mínimo de la columna
      <span data-column-title className="inline-block whitespace-nowrap align-top">{column.header}</span>
    );

  // Foto, logo y acciones se miden tal cual; una columna puede encargarse de recortar su propio contenido
  const cellContent = (column: DataTableColumn<T>, row: T) => {
    const content = column.cell(row, { isFolded });
    return isData(column) && column.truncate !== false ? <TruncatedText>{content}</TruncatedText> : content;
  };

  const tableWidth = fixedLayout
    ? shownColumns.reduce((sum, column) => sum + widthOf(column), selection ? SELECTION_WIDTH : 0)
    : undefined;

  // También sin filas: el pie con «Registros: 0» mantiene iguales todas las tablas
  const footer = showLoadingRow ? null : (
    <TablePagination
      {...pagination}
      totalLabel={totalLabel}
      sourceRows={filtersActive ? totalSourceRows : undefined}
      className={styles.pagination}
    />
  );

  return (
    <div ref={rootRef} className={`@container flex w-full min-w-0 flex-col gap-3 sm:gap-4 ${className}`.trim()}>
      {showToolbar ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {searchEnabled ? (
            <div className="relative min-w-0 flex-1 sm:max-w-md">
              <MaterialIcon
                name="search"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-on-surface-variant"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder={resolvedSearchPlaceholder}
                aria-label={resolvedSearchPlaceholder}
                className={`${DROPDOWN_TRIGGER_SIZE} w-full rounded-xl border border-outline-variant bg-surface-container-lowest py-1 pl-9 pr-3 text-on-surface pointer-coarse:text-base shadow-[0_4px_16px_rgba(13,28,50,0.04)] outline-none placeholder:text-on-surface-variant/70 focus:border-primary-container focus:ring-2 focus:ring-primary-container/15`}
              />
            </div>
          ) : null}

          {hasFilters || layout.customizable ? (
            <div className="flex flex-wrap items-center gap-3">
              {hasFilters ? <TableFilters filters={filters} values={filterValues} onChange={changeFilters} /> : null}
              {layout.customizable ? (
                <ColumnsMenu
                  columns={layout.orderedData.map((column) => ({ id: column.id, label: columnLabel(column), locked: column.rowHeader }))}
                  hidden={layout.hidden}
                  onOrderChange={(order) => layout.update({ order })}
                  onHiddenChange={(hidden) => layout.update({ hidden })}
                  onReset={layout.reset}
                />
              ) : null}
            </div>
          ) : null}

          {filtersActive ? (
            <button
              type="button"
              onClick={clearFilters}
              className={`${DROPDOWN_TRIGGER_SIZE} inline-flex items-center gap-1 rounded-lg px-2 font-medium text-primary-container hover:bg-primary-container/10`}
            >
              <MaterialIcon name="filter_alt_off" className="text-lg" />
              {t.clearFilters}
            </button>
          ) : null}

          {selection ? <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{selection.actions}</div> : null}
        </div>
      ) : null}

      {/* Cápsula de tabla: cabecera navy redondeada arriba + pie abajo */}
      <div className={`flex w-full min-w-0 flex-col overflow-hidden ${styles.capsule}`}>
        <div
          ref={scrollRef}
          className={`w-full min-w-0 overflow-auto overscroll-contain ${maxBodyHeightClassName}`}
        >
          {/* border-separate: con border-collapse los bordes no acompañan a las celdas sticky */}
          <table
            ref={tableRef}
            width={tableWidth}
            className={`border-separate border-spacing-0 text-left text-body-md ${
              fixedLayout ? "min-w-full table-fixed" : `w-full ${minTableWidthClassName}`
            }`}
          >
            {caption ? <caption className="sr-only">{caption}</caption> : null}
            {fixedLayout ? (
              <colgroup>
                {selection ? <col width={SELECTION_WIDTH} /> : null}
                {shownColumns.map((column) => (
                  <col key={column.id} width={column.id === stretchedId ? undefined : widthOf(column)} />
                ))}
              </colgroup>
            ) : null}
            <thead className="sticky top-0 z-10">
              <tr>
                {selection ? (
                  <th scope="col" className={`${selectionSticky} ${styles.header} ${styles.headerCell}`}>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() => selection.onChange(new Set(allSelected ? [] : filteredKeys))}
                      aria-label={t.selectAll}
                      className="size-4 align-middle"
                    />
                  </th>
                ) : null}
                {shownColumns.map((column) => (
                  <DataTableHeaderCell
                    key={column.id}
                    columnId={column.id}
                    className={headerClass(column)}
                    reorder={reorderFor(column)}
                    resize={resizeFor(column)}
                  >
                    {headerContent(column)}
                  </DataTableHeaderCell>
                ))}
              </tr>
            </thead>
            <tbody>
              {message !== null ? (
                <tr>
                  <td colSpan={colCount} className={`${styles.text} px-3 py-8 text-center text-on-surface-variant`}>
                    {message}
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={getRowKey(row)} className={styles.row}>
                    {selection ? (
                      <td className={`${selectionSticky} bg-inherit ${styles.bodyCell}`}>
                        <input
                          type="checkbox"
                          checked={selection.selected.has(getRowKey(row))}
                          onChange={() => toggleRow(getRowKey(row))}
                          aria-label={t.selectRow}
                          className="size-4 align-middle"
                        />
                      </td>
                    ) : null}
                    {shownColumns.map((column) => {
                      const Cell = column.rowHeader ? "th" : "td";
                      return (
                        <Cell key={column.id} data-column-id={column.id} scope={column.rowHeader ? "row" : undefined} className={bodyClass(column)}>
                          {cellContent(column, row)}
                        </Cell>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {variant === "grid" ? footer : null}
      </div>
      {variant === "plain" ? footer : null}
    </div>
  );
}
