"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";
import { PlanInsignia } from "@/components/ui/PlanInsigniaIcon";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { DataTable, type DataTableColumn } from "@/shared/table";
import { useI18n } from "@/i18n/I18nProvider";

type PlanRow = {
  id: number;
  nombre: string;
  precioMensual: number;
  precioAnual: number;
  maxAbogados: number;
  maxSedes: number;
  accesoLeads: boolean;
};

const BASE_PLANS = ["basico", "profesional", "premium", "enterprise"];

type Draft = { precioMensual: string; maxAbogados: string; maxSedes: string };

const inputClass =
  "min-h-10 w-24 rounded-lg border border-outline bg-surface-container-lowest px-3 py-2 text-body-md tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50";

/** El límite admite -1 (sin límite) o un entero de 1 en adelante. */
const isLimit = (value: number) => Number.isInteger(value) && (value === -1 || value >= 1);

/**
 * Planes con edición en la fila de precio y límites; el nombre es fijo porque el sistema los
 * reconoce por él.
 * `embedded`: sin cabecera de página (p. ej. popup de Configuración).
 */
export function AdminPlanesPage({ embedded = false }: { embedded?: boolean }) {
  const { dictionary, locale } = useI18n();
  const { table, common, lists, config } = dictionary.admin;
  const copy = lists.planes;
  const [planes, setPlanes] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>({ precioMensual: "", maxAbogados: "", maxSedes: "" });
  const [busyId, setBusyId] = useState<number | null>(null);

  const formatPrecio = useCallback(
    (value: number) =>
      new Intl.NumberFormat(locale === "en" ? "en-GB" : "es-ES", {
        style: "currency",
        currency: "EUR",
      }).format(value),
    [locale],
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
      const res = await fetch(`${base}/planes`, { headers: adminApiHeaders() });
      const data = (await res.json().catch(() => null)) as
        | PlanRow[]
        | { message?: string | string[] }
        | null;
      if (!res.ok) {
        setError(parseApiMessage(data) || copy.loadError);
        setPlanes([]);
        return;
      }
      if (Array.isArray(data)) {
        setPlanes(data);
      } else {
        setError(common.unexpectedResponse);
        setPlanes([]);
      }
    } catch {
      setError(common.connectionError);
      setPlanes([]);
    } finally {
      setLoading(false);
    }
  }, [common.connectionError, common.missingApi, common.unexpectedResponse, copy.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const cancelEdit = useCallback(() => setEditingId(null), []);

  const startEdit = useCallback((row: PlanRow) => {
    setEditingId(row.id);
    setDraft({
      precioMensual: String(row.precioMensual),
      maxAbogados: String(row.maxAbogados),
      maxSedes: String(row.maxSedes),
    });
    setError(null);
  }, []);

  const saveEdit = useCallback(
    async (id: number) => {
      const base = getPublicApiBase();
      if (!base) return;
      const values = {
        precioMensual: Number(draft.precioMensual.replace(",", ".")),
        maxAbogados: Number(draft.maxAbogados),
        maxSedes: Number(draft.maxSedes),
      };
      const priceOk = draft.precioMensual.trim() !== "" && values.precioMensual >= 0;
      if (!priceOk || !isLimit(values.maxAbogados) || !isLimit(values.maxSedes)) {
        setError(copy.invalidValues);
        return;
      }
      setBusyId(id);
      setError(null);
      try {
        const res = await fetch(`${base}/planes/${id}`, {
          method: "PATCH",
          headers: { ...adminApiHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setError(parseApiMessage(data) || copy.updateError);
          return;
        }
        cancelEdit();
        await load();
      } catch {
        setError(common.connectionError);
      } finally {
        setBusyId(null);
      }
    },
    [cancelEdit, common.connectionError, copy.invalidValues, copy.updateError, draft, load],
  );

  const removePlan = useCallback(
    async (row: PlanRow) => {
      const confirmed = window.confirm(
        copy.deleteConfirm.replace("{name}", row.nombre),
      );
      if (!confirmed) return;

      const base = getPublicApiBase();
      if (!base) return;

      setBusyId(row.id);
      setError(null);
      try {
        const res = await fetch(`${base}/planes/${row.id}`, {
          method: "DELETE",
          headers: adminApiHeaders(),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(parseApiMessage(data) || copy.deleteError);
          return;
        }
        if (editingId === row.id) cancelEdit();
        await load();
      } catch {
        setError(common.connectionError);
      } finally {
        setBusyId(null);
      }
    },
    [
      cancelEdit,
      common.connectionError,
      copy.deleteConfirm,
      copy.deleteError,
      editingId,
      load,
    ],
  );

  const columns = useMemo((): DataTableColumn<PlanRow>[] => {
    const limitText = (value: number) => (value === -1 ? copy.unlimited : value);
    // Una sola forma de pintar los tres campos editables de la fila
    const field = (row: PlanRow, key: keyof Draft, label: string, shown: React.ReactNode) =>
      editingId === row.id ? (
        <input
          type="number"
          className={inputClass}
          min={key === "precioMensual" ? 0 : -1}
          step={key === "precioMensual" ? "0.01" : 1}
          value={draft[key]}
          disabled={busyId === row.id}
          aria-label={`${label}: ${row.nombre}`}
          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
          onKeyDown={(event) => {
            if (event.key === "Enter") void saveEdit(row.id);
            if (event.key === "Escape") cancelEdit();
          }}
        />
      ) : (
        shown
      );

    return [
      {
        id: "nombre",
        header: table.name,
        cell: (r) => (
          <span className="inline-flex items-center gap-2">
            <PlanInsignia tier={normalizePlanTier(r.nombre)} />
            <span>{r.nombre}</span>
          </span>
        ),
      },
      {
        id: "precio",
        header: copy.priceMonth,
        cellClassName: "tabular-nums whitespace-nowrap",
        cell: (r) => field(r, "precioMensual", copy.priceMonth, formatPrecio(r.precioMensual)),
      },
      {
        id: "precioAnual",
        header: copy.priceYear,
        cell: (r) => formatPrecio(r.precioAnual),
      },
      {
        id: "maxAbogados",
        header: copy.maxLawyers,
        cellClassName: "tabular-nums",
        cell: (r) => field(r, "maxAbogados", copy.maxLawyers, limitText(r.maxAbogados)),
      },
      {
        id: "maxSedes",
        header: copy.maxOffices,
        cellClassName: "tabular-nums",
        cell: (r) => field(r, "maxSedes", copy.maxOffices, limitText(r.maxSedes)),
      },
      {
        id: "leads",
        header: copy.leads,
        cell: (r) => (r.accesoLeads ? table.yes : table.no),
      },
      {
        id: "actions",
        header: table.actions,
        align: "right",
        cell: (r) =>
          editingId === r.id ? (
            <AdminTableRowActions
              entityLabel={r.nombre}
              extra={[
                { icon: "check", label: table.save, disabled: busyId === r.id, onClick: () => void saveEdit(r.id) },
                { icon: "close", label: table.cancel, disabled: busyId === r.id, onClick: cancelEdit },
              ]}
            />
          ) : (
            <AdminTableRowActions
              entityLabel={copy.entity.replace("{name}", r.nombre)}
              disableEdit={busyId === r.id || editingId !== null}
              disableDelete={busyId === r.id || editingId !== null || BASE_PLANS.includes(r.nombre)}
              onEdit={() => startEdit(r)}
              onDelete={() => void removePlan(r)}
            />
          ),
      },
    ];
  }, [busyId, cancelEdit, copy, draft, editingId, formatPrecio, removePlan, saveEdit, startEdit, table]);

  return (
    <div className={embedded ? "min-w-0" : undefined}>
      {!embedded ? (
        <AdminPageHeader sectionId="planes" />
      ) : (
        <p className="mb-4 text-body-md text-on-surface-variant">
          {config.planesEmbeddedHint}
        </p>
      )}
      <p className="mt-2 text-body-md text-on-surface-variant">{copy.limitsHint}</p>
      <AdminErrorAlert message={error} />
      <DataTable
        tableId="admin-plans"
        className={embedded ? "mt-2" : "mt-6"}
        columns={columns}
        rows={planes}
        getRowKey={(r) => r.id}
        loading={loading}
        emptyMessage={copy.empty}
        minTableWidthClassName="min-w-[40rem]"
        searchPlaceholder={copy.search}
        getSearchText={(r) =>
          [r.nombre, r.precioMensual, r.maxAbogados, r.maxSedes].join(" ")
        }
      />
    </div>
  );
}
