import { AdminAuthGate } from "@/features/auth/admin/admin-auth-gate";
import { AdminPanelChrome } from "@/features/admin/layout/AdminPanelChrome";

export default function AdminPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminAuthGate>
      <AdminPanelChrome>{children}</AdminPanelChrome>
    </AdminAuthGate>
  );
}
