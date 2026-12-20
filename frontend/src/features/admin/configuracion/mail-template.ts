export type MailTemplate = { id: number; code: string | null; name: string; subject: string; html: string };

export const MAIL_TEMPLATES_PATH = "/configuracion/plantillas";

/** Datos inventados para la vista previa; al enviar se usan los de cada abogado. */
const SAMPLE: Record<string, string> = {
  nombre: "Laura García",
  plan: "Premium",
  precio: "67,00 € al mes",
  precioNuevo: "70,00 € al mes",
  abogados: "6",
  despachos: "3",
  fotos: "10",
  enlace: "#",
};

export const fillSample = (text: string) => text.replace(/\{(\w+)\}/g, (match, key: string) => SAMPLE[key] ?? match);
