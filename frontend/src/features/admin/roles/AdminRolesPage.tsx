"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/shared/table";
import { useI18n } from "@/i18n/I18nProvider";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";

type RoleRow = {
  id: number;
  name: string;
};

function parseApiMessage(data: unknown): string {
  if (data && typeof data === "object" && "message" in data) {
    const msg = (data as { message?: string | string[] }).message;
    return Array.isArray(msg) ? msg.join(", ") : String(msg ?? "");
  }
  return "";
}

/**
 * Lista roles activos (is_deleted = false) con edición y baja lógica desde la columna Acciones.
 * `embedded`: sin cabecera de página (p. ej. popup de Configuración).
 */
export function AdminRolesPage({ embedded = false }: { embedded?: boolean }) {
  const { dictionary } = useI18n();
  const { table, common, lists, config } = dictionary.admin;
  const copy = lists.roles;
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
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
      const res = await fetch(`${base}/roles`, { headers: adminApiHeaders() });
      const data = (await res.json().catch(() => null)) as
        | RoleRow[]
        | { message?: string | string[] }
        | null;
      if (!res.ok) {
        setError(parseApiMessage(data) || copy.loadError);
        setRoles([]);
        return;
      }
      if (Array.isArray(data)) {
        setRoles(data);
      } else {
        setError(common.unexpectedResponse);
        setRoles([]);
      }
    } catch {
      setError(common.connectionError);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, [common.connectionError, common.missingApi, common.unexpectedResponse, copy.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditName("");
  }, []);

  const startEdit = useCallback((role: RoleRow) => {
    setEditingId(role.id);
    setEditName(role.name);
    setError(null);
  }, []);

  const saveEdit = useCallback(
    async (id: number) => {
      const base = getPublicApiBase();
      if (!base) return;
      const trimmed = editName.trim().toLowerCase();
      if (trimmed.length < 2) {
        setError(common.nameMinLength);
        return;
      }
      setBusyId(id);
      setError(null);
      try {
        const res = await fetch(`${base}/roles/${id}`, {
          method: "PATCH",
          headers: { ...adminApiHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed }),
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
    [
      cancelEdit,
      common.connectionError,
      common.nameMinLength,
      copy.updateError,
      editName,
      load,
    ],
  );

  const removeRole = useCallback(
    async (role: RoleRow) => {
      const confirmed = window.confirm(
        copy.deleteConfirm.replace("{name}", role.name),
      );
      if (!confirmed) return;

      const base = getPublicApiBase();
      if (!base) return;

      setBusyId(role.id);
      setError(null);
      try {
        const res = await fetch(`${base}/roles/${role.id}`, {
          method: "DELETE",
          headers: adminApiHeaders(),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(parseApiMessage(data) || copy.deleteError);
          return;
        }
        if (editingId === role.id) cancelEdit();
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

  const columns = useMemo((): DataTableColumn<RoleRow>[] => {
    return [
      {
        id: "name",
        header: table.name,
        cell: (r) => {
          const isEditing = editingId === r.id;
          const isBusy = busyId === r.id;
          if (!isEditing) return r.name;
          return (
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                disabled={isBusy}
                className="min-h-10 w-full min-w-0 rounded-lg border border-outline bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                aria-label={copy.nameInput}
              />
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => void saveEdit(r.id)}
                  disabled={isBusy}
                  className="min-h-10 rounded-lg bg-primary px-3 py-2 text-body-md font-medium text-on-primary transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {table.save}
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={isBusy}
                  className="min-h-10 rounded-lg border border-outline px-3 py-2 text-body-md font-medium text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
                >
                  {table.cancel}
                </button>
              </div>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: table.actions,
        align: "right",
        cell: (r) => {
          const isEditing = editingId === r.id;
          const isBusy = busyId === r.id;
          return (
            <AdminTableRowActions
              entityLabel={r.name}
              onEdit={isEditing ? undefined : () => startEdit(r)}
              disableEdit={isBusy || editingId !== null}
              onDelete={() => void removeRole(r)}
              disableDelete={isBusy || (editingId !== null && editingId !== r.id)}
            />
          );
        },
      },
    ];
  }, [
    busyId,
    cancelEdit,
    copy.deleteAria,
    copy.editAria,
    copy.nameInput,
    editName,
    editingId,
    removeRole,
    saveEdit,
    startEdit,
    table.actions,
    table.cancel,
    table.name,
    table.save,
  ]);

  return (
    <div className={embedded ? "min-w-0" : undefined}>
      {!embedded ? (
        <AdminPageHeader sectionId="roles" />
      ) : (
        <p className="mb-4 text-body-md text-on-surface-variant">
          {config.rolesEmbeddedHint}
        </p>
      )}

      {error ? (
        <p
          role="alert"
          className="mt-2 rounded-lg bg-error-container px-3 py-2 text-body-md text-on-error-container"
        >
          {error}
        </p>
      ) : null}

      <DataTable
        tableId="admin-roles"
        className={embedded ? "mt-2" : "mt-6"}
        columns={columns}
        rows={roles}
        getRowKey={(r) => r.id}
        loading={loading}
        emptyMessage={copy.empty}
        searchPlaceholder={copy.search}
        getSearchText={(r) => r.name}
      />
    </div>
  );
}
