"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { AccountAvatar } from "@/features/admin/shared/AccountAvatar";
import { locationFilters } from "@/features/admin/shared/admin-filters";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";
import { ModeratedAvatar } from "@/features/admin/shared/ModeratedAvatar";
import { RecordFicha, type RecordField } from "@/features/admin/shared/RecordFicha";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { DataTable, type DataTableColumn } from "@/shared/table";
import { useI18n } from "@/i18n/I18nProvider";

type ClienteRow = {
  fotoUrl: string | null;
  id: number;
  userId: number;
  nombre: string;
  apellidos: string;
  telefono: string | null;
  provincia: string | null;
};

export function AdminClientesPage() {
  const { dictionary } = useI18n();
  const { table, common, lists } = dictionary.admin;
  const copy = lists.clientes;
  const { ficha: t } = dictionary.admin;
  const { locale } = useI18n();
  const fields: RecordField[] = [
    { key: "nombre", label: table.name, required: true },
    { key: "apellidos", label: table.lastName, required: true },
    { key: "email", label: table.email, type: "readonly", wide: true },
    { key: "telefono", label: table.phone, type: "tel" },
    { key: "provincia", label: table.province, type: "province" },
    { key: "comunidadAutonoma", label: t.region, type: "readonly" },
    {
      key: "createdAt",
      label: t.since,
      type: "readonly",
      format: (value) => (value ? new Date(String(value)).toLocaleDateString(locale) : ""),
    },
  ];
  const [clientes, setClientes] = useState<ClienteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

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
      const res = await fetch(`${base}/clientes`, { headers: adminApiHeaders() });
      const data = (await res.json().catch(() => null)) as
        | ClienteRow[]
        | { message?: string | string[] }
        | null;
      if (!res.ok) {
        setError(parseApiMessage(data) || copy.loadError);
        setClientes([]);
        return;
      }
      if (Array.isArray(data)) {
        setClientes(data);
      } else {
        setError(common.unexpectedResponse);
        setClientes([]);
      }
    } catch {
      setError(common.connectionError);
      setClientes([]);
    } finally {
      setLoading(false);
    }
  }, [common.connectionError, common.missingApi, common.unexpectedResponse, copy.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const removeCliente = useCallback(
    async (row: ClienteRow) => {
      const fullName = `${row.nombre} ${row.apellidos}`.trim();
      const confirmed = window.confirm(
        copy.deleteConfirm.replace("{name}", fullName),
      );
      if (!confirmed) return;
      const base = getPublicApiBase();
      if (!base) return;
      setBusyId(row.id);
      setError(null);
      try {
        const res = await fetch(`${base}/clientes/${row.id}`, {
          method: "DELETE",
          headers: adminApiHeaders(),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(parseApiMessage(data) || copy.deleteError);
          return;
        }
        await load();
      } catch {
        setError(common.connectionError);
      } finally {
        setBusyId(null);
      }
    },
    [common.connectionError, copy.deleteConfirm, copy.deleteError, load],
  );

  const columns = useMemo((): DataTableColumn<ClienteRow>[] => {
    return [
      {
        id: "foto",
        header: "",
        cellClassName: "w-14",
        cell: (r) => <AccountAvatar name={`${r.nombre} ${r.apellidos}`} photoUrl={r.fotoUrl} className="size-9" />,
      },
      {
        id: "nombre",
        header: table.name,
        cell: (r) => r.nombre,
      },
      {
        id: "apellidos",
        header: table.lastName,
        cell: (r) => r.apellidos,
      },
      {
        id: "telefono",
        header: table.phone,
        cell: (r) => r.telefono ?? "—",
      },
      {
        id: "provincia",
        header: table.province,
        cell: (r) => r.provincia ?? "—",
      },
      {
        id: "actions",
        header: table.actions,
        align: "right",
        cell: (r) => (
          <AdminTableRowActions
            entityLabel={copy.entity.replace("{name}", r.nombre)}
            disableView={busyId === r.id}
            disableDelete={busyId === r.id}
            onView={() => setOpenId(r.id)}
            onDelete={() => void removeCliente(r)}
          />
        ),
      },
    ];
  }, [
    busyId,
    copy.entity,
    removeCliente,
    table.actions,
    table.lastName,
    table.name,
    table.phone,
    table.province,
  ]);

  return (
    <main>
      <AdminPageHeader sectionId="clientes" />
      <AdminErrorAlert message={error} />
      <DataTable
        tableId="admin-clients"
        className="mt-6"
        columns={columns}
        rows={clientes}
        getRowKey={(r) => r.id}
        loading={loading}
        emptyMessage={copy.empty}
        minTableWidthClassName="min-w-[34rem]"
        searchPlaceholder={copy.search}
        filters={locationFilters<ClienteRow>({ province: table.province }, (r) => r.provincia)}
        getSearchText={(r) =>
          [r.nombre, r.apellidos, r.telefono ?? "", r.provincia ?? ""].join(" ")
        }
      />
      {openId === null ? null : (
        <RecordFicha
          title={t.clientTitle}
          path={`/clientes/${openId}`}
          fields={fields}
          intro={(values, patch) => (
            <ModeratedAvatar
              name={`${values.nombre} ${values.apellidos}`}
              userId={Number(values.userId)}
              photoUrl={values.fotoUrl ? String(values.fotoUrl) : null}
              onDeleted={() => {
                patch({ fotoUrl: null });
                void load();
              }}
            />
          )}
          loadError={copy.loadError}
          saveError={copy.updateError}
          onClose={() => setOpenId(null)}
          onSaved={() => {
            setOpenId(null);
            void load();
          }}
        />
      )}
    </main>
  );
}
