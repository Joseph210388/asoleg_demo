import { getPublicApiBase } from "@/features/auth/shared/public-api";
import { getProfesionalToken, profesionalApiHeaders } from "@/features/auth/profesional/profesional-session";
import { bearerAuthHeaders } from "@/features/auth/shared/bearer-headers";
import { IMAGE_MAX_SIDE, resizeImage } from "@/features/media/resize-image";

export type ProfesionalPlan = {
  name: string;
  maxOffices: number;
  maxLawyers: number;
  onlineChat: boolean;
  price: number | null;
  billingCycle: string | null;
};

export type ProfesionalNewTerms = {
  price: number;
  maxLawyers: number;
  maxOffices: number;
  maxPhotos: number;
  onlineChat: boolean;
  appliesAt: string;
  accepted: boolean;
  /** Mejora sin coste: entra al momento, no en la renovación */
  free: boolean;
};

export type ProfesionalFirm = {
  id: number;
  /** Final de la dirección de su ficha pública. */
  ref: string;
  name: string;
  type: string;
  modality: string;
  description: string | null;
  city: string | null;
  province: string | null;
  address: string | null;
  street: string | null;
  streetNumber: string | null;
  floorDoor: string | null;
  postalCode: string | null;
  phone: string | null;
  contactEmail: string | null;
  webUrl: string | null;
  verified: boolean;
  isFounder: boolean;
  isOwner: boolean;
  /** Bloqueado por el límite del plan */
  locked: boolean;
  /** Apagado por el titular: no sale en la web */
  deactivated: boolean;
  /** Invitado que no cabe en el plan actual del despacho */
  suspended: boolean;
  logoUrl: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type ProfesionalMember = {
  id: number;
  userId: number;
  fotoUrl: string | null;
  fullName: string;
  barNumber: string | null;
  barAssociation: string | null;
  city: string | null;
  province: string | null;
  verified: boolean;
  isFounder: boolean;
  specialties: string[];
  suspended: boolean;
  /** Solo llega a quien gestiona el despacho */
  email?: string | null;
};

export type ReceivedInvitation = {
  id: number;
  firmName: string;
  city: string | null;
  invitedBy: string;
  expiresAt: string;
};

export type ProfesionalResumen = {
  lawyer: { id: number; fullName: string; barNumber: string; barAssociation: string | null; verified: boolean };
  plan: ProfesionalPlan | null;
  /** El servidor solo lo activa donde se permite el pago simulado */
  planChangeEnabled: boolean;
  subscription: {
    /** Hasta cuándo está pagado el plan actual */
    periodEnd: string;
    /** Fecha de la baja ya programada, si la hay */
    downgradeAt: string | null;
    keepFirmId: number | null;
  } | null;
  firmCount: number;
  invitations: ReceivedInvitation[];
  firms: ProfesionalFirm[];
};

export type FirmStatsMetric = { current: number; previous: number };
export type FirmStatsDay = { date: string; views: number; inquiries: number; messages: number };
export type FirmStatsMember = { id: number; name: string; open: number; unread: number; messages: number };
/** `name` en null: consultas que llegaron sin especialidad */
export type FirmStatsSpecialty = { name: string | null; total: number };

/** `available` en false: el plan del titular no incluye estadísticas. */
export type FirmStats =
  | { available: false }
  | {
      available: true;
      days: number;
      firms: { id: number; name: string }[];
      /** Despacho al que se limitan las cifras; null si son de todos */
      firmId: number | null;
      specialties: FirmStatsSpecialty[];
      totals: { views: FirmStatsMetric; inquiries: FirmStatsMetric; messages: FirmStatsMetric };
      series: FirmStatsDay[];
      /** Consultas abiertas que no lleva ningún abogado */
      waiting: number;
      team: FirmStatsMember[];
    };

export type ProfesionalPerfil = {
  fullName: string;
  firstName: string;
  lastName: string | null;
  barNumber: string;
  barAssociation: string | null;
  /** Solo llegan las últimas cifras */
  nationalId: string | null;
  city: string | null;
  province: string | null;
  verified: boolean;
};

export type ProfesionalFirmDetail = ProfesionalFirm & {
  canEdit: boolean;
  members: ProfesionalMember[];
  /** Especialidades que el despacho anuncia */
  categories: string[];
  /** Entre cuáles puede elegir quien lo gestiona: las que cubre su equipo */
  specialtyOptions: { id: number; name: string; selected: boolean }[];
  invitations: { id: number; email: string; expiresAt: string }[];
  /** Plazas del plan (-1 = sin límite); solo para quien gestiona el equipo */
  seats: { used: number; max: number } | null;
  photos: { id: number; url: string; isCover: boolean }[];
  /** Fotos que se publican según el plan */
  photoLimit: number;
};

export type ProfesionalFirmCard = ProfesionalFirm & {
  coverUrl: string | null;
  photoCount: number;
  memberCount: number;
  specialties: string[];
};

export type ProfesionalFirmList = {
  firms: ProfesionalFirmCard[];
  lawyerCount: number;
  canAddFirm: boolean;
  /** Despachos propios frente al máximo del plan (-1 = sin límite) */
  offices: { used: number; max: number | null };
  /** Plazas de abogado del plan propio; null si no tiene despachos propios */
  seats: { used: number; max: number; pending: number } | null;
};

export type ProfesionalCategory = {
  id: number;
  name: string;
  selected: boolean;
};

/** null borra un dato opcional; undefined (no enviar la clave) lo deja como está. */
export type ProfesionalFirmUpdate = Partial<{
  name: string;
  description: string | null;
  modality: string;
  phone: string | null;
  contactEmail: string | null;
  webUrl: string | null;
  street: string | null;
  streetNumber: string | null;
  floorDoor: string | null;
  postalCode: string | null;
  city: string | null;
  province: string | null;
  latitude: number;
  longitude: number;
  categoriaIds: number[];
}>;

/** Error con el código HTTP para que cada pantalla decida el mensaje (401 sesión, 403 permiso, 404 no existe). */
export class ProfesionalApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${getPublicApiBase()}${path}`, {
    ...init,
    // Con archivos el navegador pone su propio Content-Type
    headers: {
      ...(init.body instanceof FormData ? bearerAuthHeaders(getProfesionalToken) : profesionalApiHeaders()),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
    const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new ProfesionalApiError(response.status, message ?? "Error");
  }
  return (await response.json()) as T;
}

const jsonBody = (value: unknown): RequestInit => ({ body: JSON.stringify(value) });

const firmPath = (firmId: number) => `/profesional/despachos/${firmId}`;

async function uploadTo(path: string, file: File, maxSide: number) {
  const body = new FormData();
  body.append("file", await resizeImage(file, maxSide));
  return request<ProfesionalFirmDetail>(path, { method: "POST", body });
}

export const profesionalPanelService = {
  getResumen: () => request<ProfesionalResumen>("/profesional/resumen"),
  getStats: (days: number, lang: string, firmId: number | null) =>
    request<FirmStats>(`/profesional/estadisticas?dias=${days}&lang=${lang}${firmId === null ? "" : `&despacho=${firmId}`}`),
  getPerfil: () => request<ProfesionalPerfil>("/profesional/perfil"),
  updatePerfil: (values: { city: string; province: string }) =>
    request<ProfesionalPerfil>("/profesional/perfil", { method: "PATCH", ...jsonBody(values) }),
  getDespachos: (lang: string) => request<ProfesionalFirmList>(`/profesional/despachos?lang=${lang}`),
  getDespacho: (firmId: number, lang: string) => request<ProfesionalFirmDetail>(`${firmPath(firmId)}?lang=${lang}`),
  updateDespacho: async (firmId: number, values: ProfesionalFirmUpdate, lang: string) => {
    await request<ProfesionalFirmDetail>(firmPath(firmId), { method: "PATCH", ...jsonBody(values) });
    // Se vuelve a leer para recibir los nombres en el idioma de la pantalla
    return profesionalPanelService.getDespacho(firmId, lang);
  },
  createDespacho: (values: ProfesionalFirmUpdate & { name: string }) =>
    request<{ id: number }>("/profesional/despachos", { method: "POST", ...jsonBody(values) }),
  setDespachoActivo: (firmId: number, active: boolean) =>
    request<{ active: boolean }>(`${firmPath(firmId)}/estado`, { method: "PATCH", ...jsonBody({ active }) }),
  deleteDespacho: (firmId: number) => request<{ deleted: true }>(firmPath(firmId), { method: "DELETE" }),
  uploadLogo: (firmId: number, file: File) => uploadTo(`${firmPath(firmId)}/logo`, file, IMAGE_MAX_SIDE.logo),
  removeLogo: (firmId: number) => request<ProfesionalFirmDetail>(`${firmPath(firmId)}/logo`, { method: "DELETE" }),
  addPhoto: (firmId: number, file: File) => uploadTo(`${firmPath(firmId)}/fotos`, file, IMAGE_MAX_SIDE.photo),
  setCover: (firmId: number, photoId: number) =>
    request<ProfesionalFirmDetail>(`${firmPath(firmId)}/fotos/${photoId}/portada`, { method: "PATCH" }),
  removePhoto: (firmId: number, photoId: number) =>
    request<ProfesionalFirmDetail>(`${firmPath(firmId)}/fotos/${photoId}`, { method: "DELETE" }),
  inviteLawyer: (firmId: number, email: string, lang: string) =>
    request<ProfesionalFirmDetail>(`${firmPath(firmId)}/invitaciones?lang=${lang}`, { method: "POST", ...jsonBody({ email }) }),
  cancelInvitation: (firmId: number, invitationId: number, lang: string) =>
    request<ProfesionalFirmDetail>(`${firmPath(firmId)}/invitaciones/${invitationId}?lang=${lang}`, { method: "DELETE" }),
  removeMember: (firmId: number, lawyerId: number, lang: string) =>
    request<ProfesionalFirmDetail>(`${firmPath(firmId)}/miembros/${lawyerId}?lang=${lang}`, { method: "DELETE" }),
  leaveFirm: (firmId: number) => request<{ left: true }>(`${firmPath(firmId)}/salir`, { method: "POST" }),
  answerInvitation: (invitationId: number, accept: boolean) =>
    request<unknown>(`/profesional/invitaciones/${invitationId}/${accept ? "aceptar" : "rechazar"}`, { method: "POST" }),
  getEspecialidades: (lang: string) => request<ProfesionalCategory[]>(`/profesional/especialidades?lang=${lang}`),
  /** Borrado de la propia cuenta: el API exige la contraseña y desactiva también ficha y despachos. */
  deleteOwnAccount: (password: string) =>
    request<{ deleted: true }>("/auth/me", { method: "DELETE", ...jsonBody({ password }) }),
  getNewTerms: () => request<{ terms: ProfesionalNewTerms | null }>("/profesional/plan/condiciones"),
  acceptNewTerms: () => request<unknown>("/profesional/plan/condiciones", { method: "POST" }),
  cancelNewTerms: () => request<unknown>("/profesional/plan/condiciones", { method: "DELETE" }),
  changePlan: (plan: string, billing: string) =>
    request<{ plan: string }>("/profesional/plan", { method: "POST", ...jsonBody({ plan, billing }) }),
  scheduleDowngrade: (keepFirmId: number) =>
    request<{ downgradeAt: string }>("/profesional/plan/baja", { method: "POST", ...jsonBody({ keepFirmId }) }),
  cancelDowngrade: () => request<{ downgradeAt: null }>("/profesional/plan/baja", { method: "DELETE" }),
  getAccount: () => request<{ email: string; fotoUrl: string | null }>("/auth/me"),
};
