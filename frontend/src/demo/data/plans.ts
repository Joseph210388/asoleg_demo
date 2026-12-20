/** Forma exacta que lee usePublicPlans(): el nombre pasa por normalizePlanTier() en el cliente. */
export type DemoPlan = {
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  /** -1 = sin límite */
  maxLawyers: number;
  maxOffices: number;
  onlineChat: boolean;
};

// Precios ficticios: en la demo no existe ningún cobro
export const DEMO_PLANS: DemoPlan[] = [
  { name: "Básico", monthlyPrice: 0, yearlyPrice: 0, maxLawyers: 1, maxOffices: 1, onlineChat: false },
  { name: "Profesional", monthlyPrice: 29, yearlyPrice: 290, maxLawyers: 3, maxOffices: 1, onlineChat: false },
  { name: "Premium", monthlyPrice: 59, yearlyPrice: 590, maxLawyers: 10, maxOffices: 3, onlineChat: true },
  { name: "Enterprise", monthlyPrice: 0, yearlyPrice: 0, maxLawyers: -1, maxOffices: -1, onlineChat: true },
];
