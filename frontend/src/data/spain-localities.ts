export type { LocalityType, SpainLocality } from "@/models/localidad.model";
export {
  fetchDefaultLocalities,
  fetchLocalidadBySearchValue,
  getLocalityLabel,
  getLocalitySearchValue,
  getLocalitySubtitle,
  resolveLocationFromInput,
  searchLocalities,
} from "@/features/search/services/localidades.service";
