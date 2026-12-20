"use client";

import { createContext, useContext } from "react";

type AdminPanelContextValue = {
  openAccount: () => void;
  logout: () => void;
};

const AdminPanelContext = createContext<AdminPanelContextValue | null>(null);

type AdminPanelProviderProps = {
  openAccount: () => void;
  logout: () => void;
  children: React.ReactNode;
};

export function AdminPanelProvider({
  openAccount,
  logout,
  children,
}: AdminPanelProviderProps) {
  return (
    <AdminPanelContext.Provider value={{ openAccount, logout }}>
      {children}
    </AdminPanelContext.Provider>
  );
}

export function useAdminPanel() {
  const ctx = useContext(AdminPanelContext);
  if (!ctx) {
    throw new Error("useAdminPanel debe usarse dentro de AdminPanelProvider");
  }
  return ctx;
}
