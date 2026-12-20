import { describe, expect, it } from "vitest";
import { findCardError, TEST_CARD_NUMBER } from "@/features/profesional/plan/simulated-card";

const today = new Date(2026, 11, 13);
const card = { number: TEST_CARD_NUMBER, expiry: "12/26", cvc: "123" };

describe("findCardError", () => {
  it("acepta la tarjeta de prueba hasta el final de su mes de caducidad", () => {
    expect(findCardError(card, today)).toBeNull();
    expect(findCardError({ ...card, number: "4242424242424242" }, today)).toBeNull();
  });

  it("rechaza cualquier otro número, una fecha pasada o un CVC incompleto", () => {
    expect(findCardError({ ...card, number: "4111 1111 1111 1111" }, today)).toBe("number");
    expect(findCardError({ ...card, expiry: "11/26" }, today)).toBe("expiry");
    expect(findCardError({ ...card, expiry: "13/30" }, today)).toBe("expiry");
    expect(findCardError({ ...card, cvc: "12" }, today)).toBe("cvc");
  });
});
