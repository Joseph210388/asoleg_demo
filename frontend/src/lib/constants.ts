export const API_PATHS = {
  auth: {
    loginAdmin: "/auth/login",
    loginCliente: "/auth/login/cliente",
    loginProfesional: "/auth/login/profesional",
    registerCliente: "/auth/register/cliente",
    activateProfesional: "/auth/activar-profesional",
    onboarding: "/auth/onboarding",
    me: "/auth/me",
  },
  solicitudesProfesional: "/solicitudes-profesional",
  notificaciones: "/notificaciones",
  configuracionSmtp: "/configuracion/smtp",
  configuracionSmtpTest: "/configuracion/smtp/test",
  categorias: "/categorias",
  reviews: "/reviews",
  verificaciones: "/verificaciones",
  analytics: {
    overview: "/analytics/dashboard/overview",
    resumen: "/analytics/dashboard/resumen",
    busquedasCategoria: "/analytics/dashboard/busquedas-por-categoria",
    provinciasMasBuscadas: "/analytics/dashboard/provincias-mas-buscadas",
    perfilesVisitados: "/analytics/dashboard/perfiles-mas-visitados",
    registrosDia: "/analytics/dashboard/registros-por-dia",
  },
} as const;

export const INPUT_CLASS =
  "min-h-11 w-full min-w-0 rounded-lg border border-outline bg-surface-container-low px-3 py-2 text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
