import { DEMO_BAR_ASSOCIATIONS } from "@/demo/data/bar-associations";
import { DEMO_CATEGORIES } from "@/demo/data/categories";
import { DEMO_PLANS } from "@/demo/data/plans";
import { getLang, jsonResponse, type DemoHandler } from "@/demo/http";

/** Forma que leen los autocompletados: { id, nombre } en el idioma pedido. */
export const getCategories: DemoHandler = ({ query }) => {
  const lang = getLang(query);
  return jsonResponse(DEMO_CATEGORIES.map((category) => ({ id: category.id, nombre: category[lang] })));
};

export const getPublicPlans: DemoHandler = () => jsonResponse(DEMO_PLANS);

export const getBarAssociations: DemoHandler = () => jsonResponse(DEMO_BAR_ASSOCIATIONS);
