"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useI18n } from "@/i18n/I18nProvider";
import { DATA_TABLE_PAGE_SIZES, type DataTablePageSize } from "./types";

type PageItem = number | "ellipsis";

/** Construye 1 … 4 5 6 … 189 para navegar a una página concreta. */
function buildPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  const items: PageItem[] = [1];
  if (left > 2) items.push("ellipsis");
  for (let pageNum = left; pageNum <= right; pageNum += 1) items.push(pageNum);
  if (right < total - 1) items.push("ellipsis");
  items.push(total);
  return items;
}

type TablePaginationProps = {
  page: number;
  setPage: (page: number) => void;
  pageSize: DataTablePageSize;
  setPageSize: (size: DataTablePageSize) => void;
  totalRows: number;
  totalPages: number;
  /** Filas antes de filtrar; solo se indica si hay filtros puestos */
  sourceRows?: number;
  /** Qué se cuenta («Abogados»); por defecto, «Registros» */
  totalLabel?: string;
  className?: string;
};

const buttonBase =
  "inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl px-2 text-body-sm font-semibold tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1";

const navButtonClass = `${buttonBase} bg-surface-container text-on-surface hover:bg-surface-container-high aria-disabled:cursor-not-allowed aria-disabled:opacity-40`;

const pageButtonClass = (active: boolean) =>
  `${buttonBase} ${active ? "bg-primary-container text-on-primary" : "text-on-surface hover:bg-surface-container"}`;

/** Pie común a todas las tablas: total, páginas y cuántas filas mostrar. */
export function TablePagination({
  page,
  setPage,
  pageSize,
  setPageSize,
  totalRows,
  totalPages,
  sourceRows,
  totalLabel,
  className = "",
}: TablePaginationProps) {
  const { dictionary } = useI18n();
  const t = dictionary.admin.table;

  // En los extremos se ignora el clic en vez de deshabilitar: un botón disabled tira el foco al body
  const goTo = (target: number) => {
    if (target >= 1 && target <= totalPages) setPage(target);
  };

  return (
    <div className={`@container ${className}`.trim()}>
      {/* Con sitio va en una línea; en una tarjeta estrecha las páginas bajan a su propia fila */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 text-body-sm text-on-surface-variant @2xl:grid-cols-[1fr_auto_1fr]">
        <p aria-live="polite" className="min-w-0">
          {totalLabel ?? t.records}: <span className="font-semibold tabular-nums text-on-surface">{totalRows}</span>
          {sourceRows !== undefined && sourceRows !== totalRows ? ` ${t.totalInSource.replace("{count}", String(sourceRows))}` : ""}
        </p>

        <nav className="order-last col-span-2 flex flex-wrap items-center justify-center gap-1 @2xl:order-none @2xl:col-span-1" aria-label={t.pagination}>
          <button type="button" aria-disabled={page <= 1} onClick={() => goTo(page - 1)} className={navButtonClass} aria-label={t.prevPage}>
            <MaterialIcon name="chevron_left" className="text-xl" />
          </button>
          {buildPageItems(page, totalPages).map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="inline-flex h-11 min-w-6 items-center justify-center" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                className={pageButtonClass(item === page)}
                aria-label={t.goToPage.replace("{page}", String(item))}
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </button>
            ),
          )}
          <button type="button" aria-disabled={page >= totalPages} onClick={() => goTo(page + 1)} className={navButtonClass} aria-label={t.nextPage}>
            <MaterialIcon name="chevron_right" className="text-xl" />
          </button>
        </nav>

        <label className="flex items-center justify-end gap-2">
          <span>{t.show}</span>
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value) as DataTablePageSize);
              setPage(1);
            }}
            className="min-h-11 rounded-xl border border-outline-variant bg-surface-container-lowest px-2.5 text-body-sm font-medium text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {DATA_TABLE_PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
