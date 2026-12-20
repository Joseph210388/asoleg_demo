/** Campos a los que se puede atribuir un error que responde el servidor. */
export type ApiErrorField = "email" | "dni" | "barNumber" | "currentPassword" | "newPassword";

// El orden importa: «escribe tu contraseña actual para cambiar el correo» habla de los dos campos
const RULES: [ApiErrorField, RegExp][] = [
  ["newPassword", /nueva contraseña/i],
  ["currentPassword", /contraseña (actual|incorrecta)/i],
  ["dni", /\b(DNI|NIE)\b.*no es válido/i],
  ["barNumber", /número en ese colegio/i],
  ["email", /e-?mail|correo|ya forma parte del despacho/i],
];

/**
 * El API no dice qué campo falla: se deduce del mensaje para pintarlo bajo su campo.
 * null significa que es un error general y le toca el aviso o el toast de siempre.
 */
export function findApiErrorField(message: string): ApiErrorField | null {
  return RULES.find(([, pattern]) => pattern.test(message))?.[0] ?? null;
}

export type FieldErrorMessages = {
  required: string;
  email: string;
  url: string;
  tooShort: string;
  invalid: string;
  /** El correo ya tiene cuenta; el servidor lo dice en castellano y aquí se traduce */
  emailTaken: string;
};

const EMAIL_TAKEN_PATTERN = /cuenta registrada con este correo/i;

/** Traduce al idioma de la web los mensajes del servidor que sabemos reconocer; el resto pasa tal cual. */
export function localizeApiError(message: string, messages: Pick<FieldErrorMessages, "emailTaken">): string {
  return EMAIL_TAKEN_PATTERN.test(message) ? messages.emailTaken : message;
}

export type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Traduce lo que el navegador sabe del campo (required, type, minLength) al idioma de la web. */
export function describeValidity(control: FormControl, messages: FieldErrorMessages): string | null {
  const { validity } = control;
  if (validity.valid) return null;
  if (validity.valueMissing) return messages.required;
  if (validity.typeMismatch && control.type === "email") return messages.email;
  if (validity.typeMismatch && control.type === "url") return messages.url;
  if (validity.tooShort && "minLength" in control) return messages.tooShort.replace("{min}", String(control.minLength));
  if (validity.customError) return control.validationMessage;
  return messages.invalid;
}
