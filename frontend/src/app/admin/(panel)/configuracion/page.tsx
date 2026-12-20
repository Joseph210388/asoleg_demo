import { Suspense } from "react";
import { AdminConfiguracionPage } from "@/features/admin/configuracion/AdminConfiguracionPage";

export default function AdminConfiguracionRoute() {
  return (
    <Suspense fallback={null}>
      <AdminConfiguracionPage />
    </Suspense>
  );
}
