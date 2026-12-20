export class AnalyticsDashboardResumenDto {
  totalBusquedas!: number;
  busquedasSinResultado!: number;
  porcentajeSinResultados!: string;
  totalVistas!: number;
  totalRegistros!: number;
  totalContactos!: number;
}

export class AnalyticsCategoriaRowDto {
  categoriaId!: number | null;
  nombre!: string;
  total!: number;
}

export class AnalyticsProvinciaRowDto {
  provincia!: string;
  total!: number;
}

export class AnalyticsPerfilRowDto {
  entityType!: string;
  entityId!: number;
  nombre!: string;
  total!: number;
}

/** Altas por día: profesional (abogado) vs cliente nuevo. */
export class AnalyticsRegistroDiaComparativaDto {
  fecha!: string;
  abogado!: number;
  cliente!: number;
}

export class AnalyticsPlanRowDto {
  nombre!: string;
  total!: number;
}

/** Payload único del dashboard (evita N round-trips). */
export class AnalyticsOverviewDto {
  resumen!: AnalyticsDashboardResumenDto;
  busquedasPorCategoria!: AnalyticsCategoriaRowDto[];
  provinciasMasBuscadas!: AnalyticsProvinciaRowDto[];
  perfilesBufete!: AnalyticsPerfilRowDto[];
  registrosPorDia!: AnalyticsRegistroDiaComparativaDto[];
  suscripcionesPorPlan!: AnalyticsPlanRowDto[];
}
