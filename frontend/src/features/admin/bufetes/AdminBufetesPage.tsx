"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AbogadoFicha } from "@/features/admin/abogados/AbogadoFicha";
import { FirmLocationView } from "@/features/admin/bufetes/FirmLocationView";
import { ModalitySelect } from "@/features/bufetes/ModalitySelect";
import { FirmMembersList, type FirmMember } from "@/features/admin/bufetes/FirmMembersList";
import { adminApiHeaders, getPublicApiBase } from "@/features/auth/admin/admin-session";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { fichaButtonClass } from "@/features/admin/shared/FichaDialog";
import { firmStatus } from "@/features/admin/shared/firm-status";
import { LawyerCard } from "@/features/admin/shared/LawyerCard";
import { locationFilters, planFilter } from "@/features/admin/shared/admin-filters";
import { AdminPlanCell } from "@/features/admin/shared/AdminPlanCell";
import { AdminFirmLogo } from "@/features/admin/shared/AdminFirmLogo";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";
import { FirmPhotosModeration, type FirmPhoto } from "@/features/admin/bufetes/FirmPhotosModeration";
import { RecordFicha, type RecordField, type RecordValues } from "@/features/admin/shared/RecordFicha";
import { parseApiMessage } from "@/features/admin/shared/parse-api-message";
import { DataTable, type DataTableColumn } from "@/shared/table";
import { formatBarLicense } from "@/features/identity/bar-license";
import { verifiedToneClass } from "@/components/ui/VerifiedBadge";
import { PlanInsignia } from "@/components/ui/PlanInsigniaIcon";
import { normalizePlanTier } from "@/features/planes/plan-tier";
import { useI18n } from "@/i18n/I18nProvider";

type BufeteRow = {
  id: number;
  organizacionId: number;
  nombre: string;
  logoUrl: string | null;
  modalidad: string;
  ciudad: string | null;
  verificado: boolean;
  planNombre: string | null;
  titularNombre: string | null;
  abogados: number;
  provincia: string | null;
  telefono?: string | null;
  emailContacto?: string | null;
};

export function AdminBufetesPage() {
  const { dictionary } = useI18n();
  const { table, common, lists } = dictionary.admin;
  const copy = lists.bufetes;
  const { ficha: t } = dictionary.admin;
  // Los mismos rótulos de dirección que ve el abogado
  const address = dictionary.professional;
  const fields: RecordField[] = [
    { key: "nombre", label: table.name, required: true, wide: true },
    { key: "descripcion", label: t.description, type: "textarea", wide: true },
    {
      key: "modalidad",
      label: t.modality,
      type: "custom",
      render: (value, onChange) => <ModalitySelect value={value} onChange={onChange} />,
    },
    { key: "telefono", label: table.phone, type: "tel" },
    { key: "emailContacto", label: t.contactEmail, type: "email" },
    { key: "webUrl", label: t.website, type: "url" },
    { key: "organizacionNombre", label: t.organization, type: "readonly" },
    { key: "street", label: address.firmStreet, wide: true },
    { key: "streetNumber", label: address.firmStreetNumber },
    { key: "floorDoor", label: address.firmFloorDoor },
    { key: "postalCode", label: address.firmPostalCode },
    { key: "provincia", label: table.province, type: "province", linkedKey: "ciudad" },
    { key: "ciudad", label: table.city, type: "town", linkedKey: "provincia" },
    { key: "planNombre", label: t.plan, type: "readonly", wide: true },
  ];
  const [bufetes, setBufetes] = useState<BufeteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  // Ficha del titular abierta encima de la del despacho
  const [ownerId, setOwnerId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<BufeteRow | null>(null);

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
      const res = await fetch(`${base}/bufetes`, { headers: adminApiHeaders() });
      const data = (await res.json().catch(() => null)) as
        | BufeteRow[]
        | { message?: string | string[] }
        | null;
      if (!res.ok) {
        setError(parseApiMessage(data) || copy.loadError);
        setBufetes([]);
        return;
      }
      if (Array.isArray(data)) {
        setBufetes(data);
      } else {
        setError(common.unexpectedResponse);
        setBufetes([]);
      }
    } catch {
      setError(common.connectionError);
      setBufetes([]);
    } finally {
      setLoading(false);
    }
  }, [common.connectionError, common.missingApi, common.unexpectedResponse, copy.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const removeBufete = useCallback(
    async (row: BufeteRow) => {
      setToDelete(null);
      const base = getPublicApiBase();
      if (!base) return;
      setBusyId(row.id);
      setError(null);
      try {
        const res = await fetch(`${base}/bufetes/${row.id}`, {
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
    [common.connectionError, copy.deleteError, load],
  );

  const columns = useMemo((): DataTableColumn<BufeteRow>[] => {
    return [
      {
        id: "logo",
        header: "",
        cellClassName: "w-14",
        cell: (r) => <AdminFirmLogo name={r.nombre} logoUrl={r.logoUrl} className="size-9" />,
      },
      {
        id: "nombre",
        header: table.name,
        cell: (r) => r.nombre,
      },
      { id: "titular", header: table.owner, cell: (r) => r.titularNombre ?? "—" },
      { id: "abogados", header: table.lawyers, cell: (r) => r.abogados },
      { id: "email", header: table.email, cell: (r) => r.emailContacto || "—" },
      { id: "telefono", header: table.phone, cell: (r) => r.telefono || "—" },
      { id: "provincia", header: table.province, cell: (r) => r.provincia || "—" },
      {
        id: "ciudad",
        header: table.city,
        cell: (r) => r.ciudad ?? "—",
      },
      {
        id: "plan",
        header: table.plan,
        cell: (r) => <AdminPlanCell plan={r.planNombre} />,
      },
      {
        id: "verificado",
        header: table.verified,
        cell: (r) => (r.verificado ? table.yes : table.no),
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
            onDelete={() => setToDelete(r)}
          />
        ),
      },
    ];
  }, [
    busyId,
    copy.entity,
    table.actions,
    table.city,
    table.name,
    table.no,
    table.verified,
    table.yes,
  ]);

  return (
    <main>
      <AdminPageHeader sectionId="bufetes" />
      <AdminErrorAlert message={error} />
      <DataTable
        tableId="admin-firms"
        className="mt-6"
        columns={columns}
        rows={bufetes}
        getRowKey={(r) => r.id}
        loading={loading}
        emptyMessage={copy.empty}
        minTableWidthClassName="min-w-[72rem]"
        searchPlaceholder={copy.search}
        getSearchText={(r) =>
          [
            r.nombre,
            r.modalidad,
            r.ciudad ?? "",
            r.verificado ? "verificado" : "no verificado",
          ].join(" ")
        }
        filters={[
          ...locationFilters<BufeteRow>({ province: table.province, city: table.city }, (r) => r.provincia, (r) => r.ciudad),
          planFilter<BufeteRow>(dictionary, (r) => [r.planNombre]),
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
      />
      {openId === null ? null : (
        <RecordFicha
          title={t.firmTitle}
          icon="apartment"
          heading={(values) => {
            const status = firmStatus(t, Boolean(values.verificado), Boolean(values.bloqueado), Boolean(values.desactivado));
            return {
              subtitle: String(values.nombre ?? ""),
              badge: (
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-label-caps uppercase ${status.published ? verifiedToneClass : "bg-white/15 text-on-primary"}`}>
                  <MaterialIcon name={status.icon} className="text-sm" />
                  {status.label}
                  </span>
                  <PlanInsignia tier={normalizePlanTier(String(values.planNombre ?? ""))} />
                </span>
              ),
            };
          }}
          tabs={[
            {
              id: "info",
              label: t.tabInfo,
              icon: "info",
              fields: ["nombre", "descripcion", "modalidad", "organizacionNombre", "planNombre"],
              before: (values) =>
                values.titularId ? (
                  <LawyerCard
                    label={t.ownerCard}
                    name={String(values.titularNombre)}
                    photoUrl={values.titularFoto ? String(values.titularFoto) : null}
                    barNumber={
                      values.titularColegiado
                        ? formatBarLicense(values.titularColegio ? String(values.titularColegio) : null, String(values.titularColegiado))
                        : null
                    }
                    email={values.titularEmail ? String(values.titularEmail) : null}
                    action={
                      <button type="button" onClick={() => setOwnerId(Number(values.titularId))} className={`${fichaButtonClass} gap-2 border border-secondary/60 text-secondary hover:bg-secondary-container`}>
                        {t.openOwner}
                        <MaterialIcon name="open_in_new" className="text-lg" />
                      </button>
                    }
                  />
                ) : null,
            },
            {
              id: "location",
              label: t.tabLocation,
              icon: "location_on",
              fields: ["telefono", "emailContacto", "webUrl", "street", "streetNumber", "floorDoor", "postalCode", "provincia", "ciudad"],
              aside: (values) => (
                <FirmLocationView
                  point={typeof values.latitud === "number" && typeof values.longitud === "number" ? { latitude: values.latitud, longitude: values.longitud } : null}
                  address={String(values.direccion ?? "")}
                  city={String(values.ciudad ?? "")}
                  province={String(values.provincia ?? "")}
                />
              ),
            },
            {
              id: "members",
              label: t.tabMembers,
              icon: "groups",
              before: (values) => <FirmMembersList members={(values.abogados ?? []) as unknown as FirmMember[]} onOpen={setOwnerId} />,
            },
            {
              id: "photos",
              label: t.tabPhotos,
              icon: "photo_library",
              before: (values, patch) => (
                <FirmPhotosModeration
                  firmId={openId}
                  name={String(values.nombre ?? "")}
                  logoUrl={values.logoUrl ? String(values.logoUrl) : null}
                  photos={(values.fotos ?? []) as unknown as FirmPhoto[]}
                  onChange={(changes) => {
                    patch(changes as RecordValues);
                    void load();
                  }}
                />
              ),
            },
          ]}
          path={`/bufetes/${openId}`}
          fields={fields}
          loadError={copy.loadError}
          saveError={copy.updateError}
          onClose={() => setOpenId(null)}
          verification={{
            isVerified: (values) => values.verificado === true,
            lockedReason: (values) => (values.titularVerificado === false ? t.firmOwnerUnverified : null),
            verifiedHint: t.firmVerifiedHint,
            unverifiedHint: t.firmUnverifiedHint,
            doneMessage: (verified) => (verified ? t.firmVerified : t.firmUnverified),
            run: (verified) =>
              adminRequest("/verificaciones", "POST", { tipoEntidad: "bufete", bufeteId: openId, resultado: verified ? "ok" : "pendiente", fuente: "panel" }),
          }}
          onSaved={() => {
            setOpenId(null);
            void load();
          }}
        />
      )}
      {ownerId === null ? null : (
        <AbogadoFicha abogadoId={ownerId} onClose={() => setOwnerId(null)} onDone={() => setOwnerId(null)} />
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        icon="delete"
        title={copy.delete}
        message={toDelete ? copy.deleteConfirm.replace("{name}", toDelete.nombre) : ""}
        confirmLabel={copy.delete}
        onConfirm={() => toDelete && void removeBufete(toDelete)}
        onCancel={() => setToDelete(null)}
      />
    </main>
  );
}
