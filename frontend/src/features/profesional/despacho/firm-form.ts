import type { ProfesionalFirmDetail, ProfesionalFirmUpdate } from "@/features/profesional/services/profesional-panel.service";

export const DESCRIPTION_MAX = 600;

export type FirmForm = {
  name: string;
  description: string;
  modality: string;
  phone: string;
  contactEmail: string;
  webUrl: string;
  street: string;
  streetNumber: string;
  floorDoor: string;
  postalCode: string;
  city: string;
  province: string;
  latitude: number | null;
  longitude: number | null;
  categoriaIds: number[];
};

const selectedIds = (firm: ProfesionalFirmDetail) =>
  firm.specialtyOptions.filter((option) => option.selected).map((option) => option.id);

export function toForm(firm: ProfesionalFirmDetail): FirmForm {
  return {
    name: firm.name,
    description: firm.description ?? "",
    modality: firm.modality,
    phone: firm.phone ?? "",
    contactEmail: firm.contactEmail ?? "",
    webUrl: firm.webUrl ?? "",
    street: firm.street ?? "",
    streetNumber: firm.streetNumber ?? "",
    floorDoor: firm.floorDoor ?? "",
    postalCode: firm.postalCode ?? "",
    city: firm.city ?? "",
    province: firm.province ?? "",
    latitude: firm.latitude,
    longitude: firm.longitude,
    categoriaIds: selectedIds(firm),
  };
}

/** Formulario en blanco para dar de alta un despacho. */
export const emptyForm: FirmForm = {
  name: "",
  description: "",
  modality: "presencial",
  phone: "",
  contactEmail: "",
  webUrl: "",
  street: "",
  streetNumber: "",
  floorDoor: "",
  postalCode: "",
  city: "",
  province: "",
  latitude: null,
  longitude: null,
  categoriaIds: [],
};

/** Vacío = dato borrado; el nombre y la modalidad son obligatorios y nunca se mandan vacíos. */
function toFields(form: FirmForm) {
  const optional = (value: string) => (value.trim() === "" ? null : value.trim());
  return {
    name: form.name.trim(),
    modality: form.modality,
    description: optional(form.description),
    phone: optional(form.phone),
    contactEmail: optional(form.contactEmail),
    webUrl: optional(form.webUrl),
    street: optional(form.street),
    streetNumber: optional(form.streetNumber),
    floorDoor: optional(form.floorDoor),
    postalCode: optional(form.postalCode),
    city: optional(form.city),
    province: optional(form.province),
    ...(form.latitude !== null && form.longitude !== null ? { latitude: form.latitude, longitude: form.longitude } : {}),
  };
}

export function toPayload(form: FirmForm, saved: ProfesionalFirmDetail): ProfesionalFirmUpdate {
  // Las especialidades solo se mandan si cambian, para no pisar las que puso ASOLEG al guardar otra cosa
  const before = selectedIds(saved);
  const specialtiesChanged = before.length !== form.categoriaIds.length || before.some((id) => !form.categoriaIds.includes(id));
  return { ...toFields(form), ...(specialtiesChanged ? { categoriaIds: form.categoriaIds } : {}) };
}

/** En el alta solo se manda lo rellenado: el resto conserva lo que pone el servidor. */
export function toCreatePayload(form: FirmForm): ProfesionalFirmUpdate & { name: string } {
  const fields = toFields(form);
  const filled = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== null));
  return {
    ...filled,
    name: fields.name,
    // La población va siempre con su provincia, para no quedarse con la de otra
    ...(fields.province ? { city: fields.city } : {}),
    ...(form.categoriaIds.length > 0 ? { categoriaIds: form.categoriaIds } : {}),
  };
}
