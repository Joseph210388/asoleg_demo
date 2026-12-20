"use client";

import { AdminAnalyticsDashboard } from "@/features/admin/dashboard/AdminAnalyticsDashboard";
import { AdminPageHeading } from "@/features/admin/layout/AdminPageHeading";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Dashboard admin: KPIs e índices desde analytics_* (sin bloque de accesos rápidos).
 */
export function AdminDashboardPage() {
  const { dictionary } = useI18n();
  const { admin } = dictionary;

  return (
    <main>
      <AdminPageHeading title={admin.dashboard.title} icon="dashboard" />
      <AdminAnalyticsDashboard />
    </main>
  );
}
