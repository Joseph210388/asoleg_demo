import { clienteApiHeaders } from "@/features/auth/cliente/cliente-session";
import { profesionalApiHeaders } from "@/features/auth/profesional/profesional-session";
import { getPublicApiBase } from "@/features/auth/shared/public-api";

export const MESSAGE_MAX = 1000;

export type ChatMessage = { id: number; sender: "client" | "lawyer" | "system"; body: string; createdAt: string; readable?: boolean };

type ChatBase = {
  id: number;
  firmName: string;
  area: string | null;
  lawyerName: string | null;
  lastMessage: string | null;
  lastMessageAt: string;
  unread: number;
  closed: boolean;
};

export type ClientChat = ChatBase & { firmRef: string; imageUrl: string | null; canSend: boolean };
/** `readAt`: hasta cuándo ha leído la otra persona; null si todavía no ha leído nada. */
export type ClientChatDetail = ClientChat & { messages: ChatMessage[]; readAt: string | null };

export type LawyerChat = ChatBase & {
  firmId: number;
  imageUrl: string | null;
  /** Es el titular del despacho al que escribió el cliente: puede leer también lo que llevan otros */
  isAdmin: boolean;
  state: "free" | "mine" | "taken";
  canTake: boolean;
  clientName: string | null;
  clientEmail: string | null;
};
export type LawyerChatDetail = LawyerChat & { messages: ChatMessage[]; readAt: string | null; colleagues: { id: number; name: string }[];
  /** A quién puede asignársela el administrador del despacho; vacío para el resto */
  assignees: { id: number; name: string }[];
};

export type ChatArea = { id: number; name: string };

async function request<T>(path: string, headers: Record<string, string>, body?: unknown): Promise<T> {
  const response = await fetch(`${getPublicApiBase()}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
    throw new Error(Array.isArray(data?.message) ? data.message.join(", ") : (data?.message ?? "Error"));
  }
  return (await response.json()) as T;
}

export const chatService = {
  areas: (firmRef: string, lang: string) =>
    request<{ areas: ChatArea[] }>(`/mensajes/despacho/${encodeURIComponent(firmRef)}?lang=${lang}`, {}),
  start: (despacho: string, categoriaId: number, texto: string) =>
    request<{ id: number }>("/mensajes", clienteApiHeaders(), { despacho, categoriaId, texto }),
};

export const clientChatService = {
  list: (lang: string) => request<ClientChat[]>(`/mensajes?lang=${lang}`, clienteApiHeaders()),
  get: (id: number, lang: string) => request<ClientChatDetail>(`/mensajes/${id}?lang=${lang}`, clienteApiHeaders()),
  send: (id: number, texto: string) => request(`/mensajes/${id}`, clienteApiHeaders(), { texto }),
};

const lawyerPath = "/profesional/mensajes";

export const lawyerChatService = {
  list: (lang: string) =>
    request<{ enabled: boolean; conversations: LawyerChat[] }>(`${lawyerPath}?lang=${lang}`, profesionalApiHeaders()),
  get: (id: number, lang: string) => request<LawyerChatDetail>(`${lawyerPath}/${id}?lang=${lang}`, profesionalApiHeaders()),
  send: (id: number, texto: string) => request(`${lawyerPath}/${id}`, profesionalApiHeaders(), { texto }),
  take: (id: number) => request(`${lawyerPath}/${id}/atender`, profesionalApiHeaders(), {}),
  transfer: (id: number, lawyerId: number) => request(`${lawyerPath}/${id}/transferir`, profesionalApiHeaders(), { lawyerId }),
  assign: (id: number, lawyerId: number) => request(`${lawyerPath}/${id}/asignar`, profesionalApiHeaders(), { lawyerId }),
  close: (id: number) => request(`${lawyerPath}/${id}/cerrar`, profesionalApiHeaders(), {}),
};

export type TeamContact = {
  firmId: number;
  firmName: string;
  lawyerId: number;
  name: string;
  fotoUrl: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unread: number;
};
export type TeamThread = {
  messages: { id: number; own: boolean; body: string; createdAt: string }[];
  readAt: string | null;
};

/** Un mismo compañero puede estarlo en dos despachos, y son conversaciones distintas. */
export const teamContactKey = (contact: { firmId: number; lawyerId: number }) => `${contact.firmId}-${contact.lawyerId}`;

const teamPath = "/profesional/equipo-chat";

export const teamChatService = {
  list: () => request<TeamContact[]>(teamPath, profesionalApiHeaders()),
  get: (firmId: number, lawyerId: number) => request<TeamThread>(`${teamPath}/${firmId}/${lawyerId}`, profesionalApiHeaders()),
  send: (firmId: number, lawyerId: number, texto: string) => request(`${teamPath}/${firmId}/${lawyerId}`, profesionalApiHeaders(), { texto }),
};
