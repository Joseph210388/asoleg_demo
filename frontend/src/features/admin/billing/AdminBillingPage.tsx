"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminPageHeader } from "@/features/admin/layout/AdminPageHeader";
import { FreeImprovementsBanner } from "@/features/admin/billing/FreeImprovementsBanner";
import { AdminErrorAlert } from "@/features/admin/shared/AdminErrorAlert";
import { locationFilters, planFilter } from "@/features/admin/shared/admin-filters";
import { AdminPlanCell } from "@/features/admin/shared/AdminPlanCell";
import { AdminTableRowActions } from "@/features/admin/shared/AdminTableRowActions";
import { adminRequest } from "@/features/admin/shared/admin-request";
import { FichaDialog, FichaField } from "@/features/admin/shared/FichaDialog";
import { formatAmount, formatLimit } from "@/features/planes/plans.service";
import { useI18n } from "@/i18n/I18nProvider";
import { DataTable, type DataTableColumn } from "@/shared/table";

type Charge = { id: number; plan: string; amount: number; billingCycle: string; periodStart: string; periodEnd: string; chargedAt: string };

type BillingRow = {
  organizationId: number;
  nombre: string;
  email: string | null;
  plan: string;
  provincia: string | null;
  ciudad: string | null;
  billingCycle: string | null;
  price: number;
  maxOffices: number;
  maxLawyers: number;
  listPrice: number;
  since: string;
  lastChargeAt: string | null;
  lastChargeAmount: number | null;
  nextChargeAt: string | null;
  nextChargeAmount: number;
  endsAt: string | null;
  charges: Charge[];
};

/** Quién paga qué: precio fijado de cada cuenta frente a la tarifa actual, y su historial. */
export function AdminBillingPage() {
  const { dictionary, locale } = useI18n();
  const { billing: t, table } = dictionary.admin;
  const [rows, setRows] = useState<BillingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<BillingRow | null>(null);

  const load = useCallback(
    () =>
      adminRequest<BillingRow[]>("/cobros")
        .then(setRows)
        .catch((caught: Error) => setError(caught.message || t.loadError))
        .finally(() => setLoading(false)),
    [t.loadError],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const date = (value: string | null) => (value ? new Date(value).toLocaleDateString(locale) : "—");
  const money = (value: number) => `${formatAmount(value, locale)} €`;
  // El plan gratuito no tiene ciclo ni cobros
  const price = (amount: number, cycle: string | null) =>
    amount > 0 ? `${money(amount)} ${cycle === "yearly" ? t.perYear : t.perMonth}` : t.free;
  const nextCharge = (row: BillingRow) => (row.endsAt ? t.endsOn.replace("{date}", date(row.endsAt)) : row.nextChargeAt ? `${date(row.nextChargeAt)} · ${money(row.nextChargeAmount)}` : "—");

  const limits = (row: BillingRow) =>
    t.limits
      .replace("{offices}", formatLimit(row.maxOffices, dictionary.plans.unlimited))
      .replace("{lawyers}", formatLimit(row.maxLawyers, dictionary.plans.unlimited));

  const columns: DataTableColumn<BillingRow>[] = [
    { id: "nombre", header: t.account, cell: (r) => r.nombre },
    { id: "plan", header: table.plan, cell: (r) => <AdminPlanCell plan={r.plan} /> },
    { id: "precio", header: t.price, cell: (r) => price(r.price, r.billingCycle) },
    { id: "cupos", header: t.limitsLabel, cell: limits },
    { id: "tarifa", header: t.listPrice, cell: (r) => price(r.listPrice, r.billingCycle) },
    { id: "alta", header: t.since, cell: (r) => date(r.since) },
    { id: "ultimo", header: t.lastCharge, cell: (r) => (r.lastChargeAt ? `${date(r.lastChargeAt)} · ${money(r.lastChargeAmount ?? 0)}` : "—") },
    { id: "proximo", header: t.nextCharge, cell: nextCharge },
    { id: "actions", header: table.actions, align: "right", cell: (r) => <AdminTableRowActions entityLabel={r.nombre} onView={() => setOpen(r)} /> },
  ];

  return (
    <main>
      <AdminPageHeader sectionId="cobros" subtitle={t.simulatedNote} />
      <AdminErrorAlert message={error} />
      <FreeImprovementsBanner onApplied={() => void load()} />
      <DataTable
        tableId="admin-billing"
        className="mt-6"
        columns={columns}
        rows={rows}
        getRowKey={(r) => r.organizationId}
        loading={loading}
        emptyMessage={t.empty}
        minTableWidthClassName="min-w-[68rem]"
        searchPlaceholder={t.search}
        filters={[
          ...locationFilters<BillingRow>({ province: table.province, city: table.city }, (r) => r.provincia, (r) => r.ciudad),
          planFilter<BillingRow>(dictionary, (r) => [r.plan]),
        ]}
        getSearchText={(r) => [r.nombre, r.email, r.plan].filter(Boolean).join(" ")}
      />
      {open ? (
        <FichaDialog title={open.nombre} icon="receipt_long" subtitle={open.email} onClose={() => setOpen(null)}>
          <FichaField label={table.plan} value={<AdminPlanCell plan={open.plan} />} />
          <FichaField label={t.price} value={price(open.price, open.billingCycle)} />
          <FichaField label={t.limitsLabel} value={limits(open)} />
          <FichaField label={t.since} value={date(open.since)} />
          <FichaField label={t.nextCharge} value={nextCharge(open)} />
          <FichaField
            wide
            label={t.history}
            value={
              open.charges.length === 0 ? (
                t.noCharges
              ) : (
                <ul className="flex flex-col divide-y divide-outline-variant/60">
                  {open.charges.map((charge) => (
                    <li key={charge.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span>{date(charge.chargedAt)}</span>
                      <AdminPlanCell plan={charge.plan} />
                      <span>{`${date(charge.periodStart)} – ${date(charge.periodEnd)}`}</span>
                      <strong className="font-semibold text-on-surface">{money(charge.amount)}</strong>
                    </li>
                  ))}
                </ul>
              )
            }
          />
        </FichaDialog>
      ) : null}
    </main>
  );
}
