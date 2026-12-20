"use client";

import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AbogadoFicha } from "@/features/admin/abogados/AbogadoFicha";
import { locationFilters, planFilter } from "@/features/admin/shared/admin-filters";
import { fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { MailDialog, type MailRecipient } from "@/features/admin/shared/MailDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AdminPlanCell } from "@/features/admin/shared/AdminPlanCell";
import { AccountAvatar } from "@/features/admin/shared/AccountAvatar";
import { SolicitudFicha, type Solicitud } from "@/features/admin/abogados/SolicitudFicha";
import { NOTIFICATIONS_REFRESH_EVENT } from "@/features/admin/layout/AdminNotificationsContext";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { useI18n } from "@/i18n/I18nProvider";
import { API_PATHS } from "@/lib/constants";
import { toastService } from "@/lib/toast.service";
import { DataTable, type DataTableColumn } from "@/shared/table";

type AbogadoRow = {
  id: number;
  nombreCompleto: string;
  nombre: string | null;
  apellidos: string | null;
  dni: string | null;
  email: string;
  fotoUrl: string | null;
  numColegiado: string | null;
  colegio: string | null;
  ciudad: string | null;
  provincia: string | null;
  verificado: boolean;
  planPropio: string | null;
  planInvitado: string | null;
  planDesactualizado: boolean;
};

/** Datos de la persona: las tres tablas enseñan las mismas columnas. */
type PersonData = {
  nombre: string;
  apellidos: string;
  dni?: string | null;
  email: string;
  colegio: string | null;
  numColegiado: string | null;
  provincia: string | null;
  ciudad: string | null;
  fotoUrl?: string | null;
  planPropio?: string | null;
  planInvitado?: string | null;
};

/** Las cuentas antiguas solo tienen el nombre completo */
const toPerson = (row: AbogadoRow): PersonData => ({ ...row, nombre: row.nombre ?? row.nombreCompleto, apellidos: row.apellidos ?? "" });
const personSearchText = (p: PersonData) =>
  [p.nombre, p.apellidos, p.dni, p.email, p.colegio, p.numColegiado, p.provincia, p.ciudad, p.planPropio, p.planInvitado].filter(Boolean).join(" ");

/** Fila pendiente: una solicitud de la web o una cuenta ya creada sin verificar. */
type PendingRow = PersonData & {
  key: string;
  origen: string;
  open: () => void;
};

type Tab = "pending" | "all" | "history";
type Selected = { solicitud: Solicitud } | { abogadoId: number } | null;

/** Abogados en un solo sitio: pendientes de aprobar, listado completo e historial de solicitudes. */
export function AdminAbogadosPage() {
  const { dictionary } = useI18n();
  const { table, lists } = dictionary.admin;
  const copy = lists.abogados;
  const statuses = lists.verificaciones;
  const [abogados, setAbogados] = useState<AbogadoRow[]>([]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("pending");
  const [selected, setSelected] = useState<Selected>(null);
  const [toDelete, setToDelete] = useState<AbogadoRow | null>(null);
  const [checked, setChecked] = useState<Set<string | number>>(new Set());
  const [recipients, setRecipients] = useState<MailRecipient[] | null>(null);

  const load = useCallback(
    () =>
      Promise.all([
        adminRequest<AbogadoRow[]>("/abogados"),
        adminRequest<Solicitud[]>(API_PATHS.solicitudesProfesional),
      ])
        .then(([lawyers, applications]) => {
          setAbogados(lawyers);
          setSolicitudes(applications);
          setError(null);
        })
        .catch((caught: Error) => setError(caught.message || copy.loadError))
        .finally(() => setLoading(false)),
    [copy.loadError],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const finish = () => {
    setSelected(null);
    void load();
    window.dispatchEvent(new Event(NOTIFICATIONS_REFRESH_EVENT));
  };

  const removeAbogado = async (row: AbogadoRow) => {
    setToDelete(null);
    try {
      await adminRequest(`/abogados/${row.id}`, "DELETE");
      await load();
    } catch (caught) {
      toastService.error((caught as Error).message || copy.deleteError);
    }
  };

  const fullName = (item: Solicitud) => `${item.nombre} ${item.apellidos}`.trim();

  const pending: PendingRow[] = [
    ...solicitudes
      .filter((item) => item.estado === "pendiente")
      .map((item) => ({
        ...item,
        key: `solicitud-${item.id}`,
        origen: copy.originApplication,
        open: () => setSelected({ solicitud: item }),
      })),
    ...abogados
      .filter((item) => !item.verificado)
      .map((item) => ({
        ...toPerson(item),
        key: `abogado-${item.id}`,
        origen: copy.originAccount,
        open: () => setSelected({ abogadoId: item.id }),
      })),
  ];

  const personColumns = <T,>(person: (row: T) => PersonData): DataTableColumn<T>[] => {
    const text = (id: string, header: string, value: (p: PersonData) => string | null): DataTableColumn<T> => ({
      id,
      header,
      cell: (row) => value(person(row)) || "—",
    });
    return [
      {
        id: "foto",
        header: "",
        cellClassName: "w-14",
        cell: (row) => {
          const p = person(row);
          return <AccountAvatar name={`${p.nombre} ${p.apellidos}`.trim()} photoUrl={p.fotoUrl} className="size-9" />;
        },
      },
      text("nombre", dictionary.admin.ficha.firstName, (p) => p.nombre),
      text("apellidos", dictionary.admin.ficha.lastName, (p) => p.apellidos),
      text("dni", dictionary.admin.ficha.nationalId, (p) => p.dni ?? null),
      text("email", table.email, (p) => p.email),
      text("colegio", dictionary.admin.ficha.barAssociation, (p) => p.colegio),
      text("colegiado", table.colegiado, (p) => p.numColegiado),
      text("provincia", copy.province, (p) => p.provincia),
      text("ciudad", table.city, (p) => p.ciudad),
    ];
  };

  // El plan de su cuenta y, si además está invitado en otro despacho, el de ese despacho
  const planColumn = <T extends PersonData>(): DataTableColumn<T> => ({
    id: "plan",
    header: table.plan,
    cell: (r) =>
      r.planInvitado ? (
        <span className="inline-flex items-center gap-2 align-middle">
          {r.planPropio ? <AdminPlanCell plan={r.planPropio} /> : null}
          <span className="flex items-center gap-1 text-body-sm text-on-surface-variant">
            {table.invitedIn} <AdminPlanCell plan={r.planInvitado} />
          </span>
        </span>
      ) : (
        <AdminPlanCell plan={r.planPropio} />
      ),
  });

  const pendingColumns: DataTableColumn<PendingRow>[] = [
    ...personColumns<PendingRow>((r) => r),
    planColumn<PendingRow>(),
    { id: "origen", header: copy.origin, cell: (r) => r.origen },
    { id: "actions", header: table.actions, align: "right", cell: (r) => <AdminTableRowActions entityLabel={`${r.nombre} ${r.apellidos}`.trim()} onView={r.open} /> },
  ];

  const lawyerColumns: DataTableColumn<AbogadoRow>[] = [
    ...personColumns<AbogadoRow>(toPerson),
    {
      id: "plan",
      header: table.plan,
      cell: (r, context) => planColumn<PersonData>().cell(toPerson(r), context),
    },
    { id: "verificado", header: table.verified, cell: (r) => (r.verificado ? table.yes : table.no) },
    {
      id: "actions",
      header: table.actions,
      align: "right",
      cell: (r) => (
        <AdminTableRowActions entityLabel={r.nombreCompleto} onMail={() => writeTo([r])} onView={() => setSelected({ abogadoId: r.id })} onDelete={() => setToDelete(r)} />
      ),
    },
  ];

  const statusLabel = (item: Solicitud) => {
    if (item.estado === "denegada") return statuses.denied;
    return item.activatedAt ? statuses.approved : copy.awaitingActivation;
  };

  const historyColumns: DataTableColumn<Solicitud>[] = [
    ...personColumns<Solicitud>((r) => r),
    { id: "estado", header: table.status, cell: statusLabel },
    { id: "actions", header: table.actions, align: "right", cell: (r) => <AdminTableRowActions entityLabel={fullName(r)} onView={() => setSelected({ solicitud: r })} /> },
  ];

  const rowFilters = <T,>(person: (row: T) => PersonData) =>
    locationFilters<T>({ province: copy.province, city: table.city }, (r) => person(r).provincia, (r) => person(r).ciudad);
  const byPlan = <T,>(person: (row: T) => PersonData) => planFilter<T>(dictionary, (r) => [person(r).planPropio, person(r).planInvitado]);
  const history = solicitudes.filter((item) => item.estado !== "pendiente");
  const writeTo = (rows: AbogadoRow[]) => setRecipients(rows.map((r) => ({ id: r.id, name: r.nombreCompleto })));

  const tableProps = {
    className: "mt-4",
    loading,
    minTableWidthClassName: "min-w-[72rem]",
    searchPlaceholder: copy.search,
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "pending", label: `${copy.tabPending} (${pending.length})` },
    { id: "all", label: copy.tabAll },
    { id: "history", label: copy.tabHistory },
  ];

  return (
    <main>
      <AdminPageHeader sectionId="abogados" />
      <AdminErrorAlert message={error} />

      <div role="tablist" className="mt-4 flex gap-1 overflow-x-auto border-b border-outline-variant">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-11 shrink-0 border-b-2 px-4 text-body-md font-semibold ${
              tab === item.id ? "border-primary-container text-on-surface" : "border-transparent text-on-surface-variant"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "pending" ? (
        <DataTable
          key="pending"
          tableId="admin-lawyers-pending"
          {...tableProps}
          columns={pendingColumns}
          rows={pending}
          getRowKey={(r) => r.key}
          emptyMessage={copy.emptyPending}
          getSearchText={personSearchText}
          filters={[...rowFilters<PendingRow>((r) => r), byPlan<PendingRow>((r) => r)]}
        />
      ) : null}
      {tab === "all" ? (
        <DataTable
          key="all"
          tableId="admin-lawyers-all"
          {...tableProps}
          columns={lawyerColumns}
          rows={abogados}
          getRowKey={(r) => r.id}
          emptyMessage={copy.empty}
          getSearchText={(r) => personSearchText(toPerson(r))}
          filters={[
            ...rowFilters(toPerson),
            byPlan(toPerson),
            {
              id: "condiciones",
              label: copy.conditions,
              options: [
                { value: "anteriores", label: copy.conditionsOld },
                { value: "actuales", label: copy.conditionsCurrent },
              ],
              getValue: (r) => (r.planDesactualizado ? "anteriores" : "actuales"),
            },
            {
              id: "verificado",
              label: table.verified,
              options: [
                { value: "si", label: table.yes },
                { value: "no", label: table.no },
              ],
              getValue: (r) => (r.verificado ? "si" : "no"),
            },
          ]}
          selection={{
            selected: checked,
            onChange: setChecked,
            actions: (
              <button
                type="button"
                disabled={checked.size === 0}
                onClick={() => writeTo(abogados.filter((r) => checked.has(r.id)))}
                className={`${fichaButtonClass} gap-2 bg-primary-container text-on-primary`}
              >
                <MaterialIcon name="mail" className="text-lg" />
                {copy.mailSelected.replace("{count}", String(checked.size))}
              </button>
            ),
          }}
        />
      ) : null}
      {tab === "history" ? (
        <DataTable
          key="history"
          tableId="admin-lawyers-history"
          {...tableProps}
          columns={historyColumns}
          rows={history}
          getRowKey={(r) => r.id}
          emptyMessage={statuses.empty}
          getSearchText={personSearchText}
          filters={rowFilters<Solicitud>((r) => r)}
        />
      ) : null}

      {selected && "solicitud" in selected ? (
        <SolicitudFicha solicitud={selected.solicitud} onClose={() => setSelected(null)} onDone={finish} />
      ) : null}
      {selected && "abogadoId" in selected ? (
        <AbogadoFicha abogadoId={selected.abogadoId} onClose={() => setSelected(null)} onDone={finish} onPhotoDeleted={() => void load()} />
      ) : null}

      {recipients ? (
        <MailDialog recipients={recipients} onClose={() => setRecipients(null)} onSent={() => setChecked(new Set())} />
      ) : null}

      <ConfirmDialog
        open={Boolean(toDelete)}
        icon="delete"
        title={copy.delete}
        message={toDelete ? copy.deleteConfirm.replace("{name}", toDelete.nombreCompleto) : ""}
        confirmLabel={copy.delete}
        onConfirm={() => toDelete && void removeAbogado(toDelete)}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}
