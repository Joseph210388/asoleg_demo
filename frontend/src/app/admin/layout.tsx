import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ASOLEG — Administración",
  description: "Acceso al panel de administración ASOLEG.",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-full flex flex-col bg-background text-on-background">
      {children}
    </div>
  );
}
