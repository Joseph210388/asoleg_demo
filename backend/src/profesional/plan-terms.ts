// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
export type PlanTerms = {
  price: number;
  maxLawyers: number;
  maxOffices: number;
  maxPhotos: number;
  onlineChat: boolean;
};

/** Mejora que se puede regalar: no cuesta más, no quita nada y da algo más (o cuesta menos). */
export function isFreeImprovement(own: PlanTerms, next: PlanTerms): boolean {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
