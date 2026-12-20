/** Áreas jurídicas reales; el id es estable porque lo usan los despachos y los filtros de búsqueda. */
export type DemoCategory = { id: number; es: string; en: string };

export const DEMO_CATEGORIES: DemoCategory[] = [
  { id: 1, es: "Derecho Civil", en: "Civil Law" },
  { id: 2, es: "Derecho Penal", en: "Criminal Law" },
  { id: 3, es: "Derecho Laboral", en: "Employment Law" },
  { id: 4, es: "Derecho de Familia", en: "Family Law" },
  { id: 5, es: "Derecho Mercantil", en: "Commercial Law" },
  { id: 6, es: "Derecho Inmobiliario", en: "Real Estate Law" },
  { id: 7, es: "Extranjería", en: "Immigration Law" },
  { id: 8, es: "Derecho Tributario", en: "Tax Law" },
  { id: 9, es: "Derecho Administrativo", en: "Administrative Law" },
  { id: 10, es: "Herencias y Sucesiones", en: "Inheritance and Estate Law" },
  { id: 11, es: "Propiedad Intelectual", en: "Intellectual Property" },
  { id: 12, es: "Tráfico y Seguros", en: "Traffic and Insurance Law" },
  { id: 13, es: "Derecho Bancario", en: "Banking Law" },
  { id: 14, es: "Protección de Datos", en: "Data Protection" },
];

export type DemoLang = "es" | "en";

export function categoryName(id: number, lang: DemoLang): string {
  const category = DEMO_CATEGORIES.find((item) => item.id === id);
  return category ? category[lang] : "";
}
