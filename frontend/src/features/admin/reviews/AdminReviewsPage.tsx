"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApiHeaders, getAdminToken, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";
import { DataTable, type DataTableColumn } from "@/shared/table";
import { useI18n } from "@/i18n/I18nProvider";

type ReviewRow = {
  id: number;
  userId: number;
  bufeteId: number;
  puntuacion: number;
  comentario: string | null;
  status: string;
  createdAt: string;
};

export function AdminReviewsPage() {
  const { dictionary } = useI18n();
  const { table, common, lists } = dictionary.admin;
  const copy = lists.reviews;
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const statusLabel = useCallback(
    (status: string) => {
      if (status === "pending") return copy.pending;
      if (status === "approved") return copy.approved;
      if (status === "rejected") return copy.rejected;
      return status;
    },
    [copy.approved, copy.pending, copy.rejected],
  );

  const load = useCallback(async () => {
    const base = getPublicApiBase();
    if (!base) {
      setError(common.missingApi);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${base}/reviews`, { headers: adminApiHeaders() });
      const data = (await res.json().catch(() => null)) as ReviewRow[] | { message?: string | string[] };
      if (!res.ok) {
        setError(parseApiMessage(data) || copy.loadError);
        setRows([]);
        return;
      }
      if (Array.isArray(data)) setRows(data);
    } catch {
      setError(common.connectionError);
    } finally {
      setLoading(false);
    }
  }, [common.connectionError, common.missingApi, copy.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const moderate = useCallback(
    async (id: number, status: "approved" | "rejected") => {
      const base = getPublicApiBase();
      const token = getAdminToken();
      if (!base || !token) return;
      setBusyId(id);
      try {
        const res = await fetch(`${base}/reviews/${id}/status`, {
          method: "PATCH",
          headers: adminApiHeaders(),
          body: JSON.stringify({ status }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(parseApiMessage(data) || copy.moderateError);
          return;
        }
        await load();
      } finally {
        setBusyId(null);
      }
    },
    [copy.moderateError, load],
  );

  const columns = useMemo((): DataTableColumn<ReviewRow>[] => {
    return [
      { id: "puntos", header: copy.points, cell: (r) => r.puntuacion },
      {
        id: "estado",
        header: table.status,
        cell: (r) => statusLabel(r.status),
      },
      {
        id: "comentario",
        header: copy.comment,
        cellClassName: "[--cell-max:28rem]",
        cell: (r) => r.comentario ?? "—",
      },
      {
        id: "actions",
        header: table.actions,
        align: "right",
        cell: (r) =>
          r.status === "pending" ? (
            <AdminTableRowActions
              entityLabel=""
              extra={[
                { icon: "check", label: common.approve, disabled: busyId === r.id, onClick: () => void moderate(r.id, "approved") },
                { icon: "close", label: common.reject, disabled: busyId === r.id, danger: true, onClick: () => void moderate(r.id, "rejected") },
              ]}
            />
          ) : (
            "—"
          ),
      },
    ];
  }, [
    busyId,
    common.approve,
    common.reject,
    copy.comment,
    copy.points,
    moderate,
    statusLabel,
    table.actions,
    table.status,
  ]);

  return (
    <main>
      <AdminPageHeader sectionId="reviews" />
      <AdminErrorAlert message={error} />
      <DataTable
        tableId="admin-reviews"
        className="mt-6"
        columns={columns}
        rows={rows}
        getRowKey={(r) => r.id}
        loading={loading}
        emptyMessage={copy.empty}
        minTableWidthClassName="min-w-[32rem]"
        searchPlaceholder={copy.search}
        getSearchText={(r) =>
          [r.puntuacion, r.status, r.comentario ?? ""].join(" ")
        }
        filters={[
          {
            id: "estado",
            label: table.status,
            options: [
              { value: "pending", label: copy.pending },
              { value: "approved", label: copy.approved },
              { value: "rejected", label: copy.rejected },
            ],
            getValue: (r) => r.status,
          },
        ]}
      />
    </main>
  );
}
