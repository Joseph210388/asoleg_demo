export interface AnalyticsDashboard {
  totalBusquedas: number;
  busquedasSinResultado: number;
  porcentajeSinResultados: string;
  totalVistas: number;
  totalRegistros: number;
  totalContactos: number;
}

export type AnalyticsCategoriaRow = {
  categoriaId: number | null;
  nombre: string;
  total: number;
};

export type AnalyticsProvinciaRow = {
  provincia: string;
  total: number;
};

export type AnalyticsPerfilRow = {
  entityType: string;
  entityId: number;
  nombre: string;
  total: number;
};

export type AnalyticsRegistroDiaComparativa = {
  fecha: string;
  abogado: number;
  cliente: number;
};

export type AnalyticsPlanRow = {
  nombre: string;
  total: number;
};

export type AnalyticsOverview = {
  resumen: AnalyticsDashboard;
  busquedasPorCategoria: AnalyticsCategoriaRow[];
  provinciasMasBuscadas: AnalyticsProvinciaRow[];
  perfilesBufete: AnalyticsPerfilRow[];
  registrosPorDia: AnalyticsRegistroDiaComparativa[];
  suscripcionesPorPlan: AnalyticsPlanRow[];
};
