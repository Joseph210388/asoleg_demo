"use client";

import { useState } from "react";
import type { DataTablePageSize } from "./types";

/** Paginación en cliente, compartida por DataTable y por las tablas pequeñas de los paneles. */
export function usePagination<T>(rows: readonly T[], initialPageSize: DataTablePageSize) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [requestedPage, setPage] = useState(1);
  const totalRows = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  // Se acota al pintar: si se borran filas, la última página pedida puede haber dejado de existir
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  return {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalRows,
    totalPages,
    pageRows: rows.slice(start, start + pageSize),
  };
}
