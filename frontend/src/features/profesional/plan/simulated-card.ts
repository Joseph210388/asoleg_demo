/** Única tarjeta aceptada: así nadie puede "pagar" con una tarjeta real. */
export const TEST_CARD_NUMBER = "4242 4242 4242 4242";

export type CardForm = { number: string; expiry: string; cvc: string };

export type CardError = "number" | "expiry" | "cvc";

/** Devuelve el primer campo incorrecto, o null si la tarjeta de prueba está bien rellenada. */
export function findCardError({ number, expiry, cvc }: CardForm, today = new Date()): CardError | null {
  if (number.replace(/\s/g, "") !== TEST_CARD_NUMBER.replace(/\s/g, "")) return "number";

  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry.trim());
  // Una tarjeta vale hasta el último día del mes que indica
  if (!match || new Date(2000 + Number(match[2]), Number(match[1]), 1) <= today) return "expiry";

  return /^\d{3}$/.test(cvc.trim()) ? null : "cvc";
}
