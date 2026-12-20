import { describe, expect, it } from "vitest";
import { describeValidity, findApiErrorField, localizeApiError, type FieldErrorMessages } from "@/lib/field-errors";

describe("findApiErrorField", () => {
  it.each([
    ["Ya hay una cuenta registrada con este correo", "email"],
    ["Ya tienes una solicitud pendiente con este email.", "email"],
    ["email must be an email", "email"],
    ["Ya hay una invitación pendiente para ese correo", "email"],
    ["Esa persona ya forma parte del despacho", "email"],
    ["Contraseña actual incorrecta", "currentPassword"],
    ["Contraseña incorrecta", "currentPassword"],
    ["Escribe tu contraseña actual para cambiar el correo", "currentPassword"],
    ["La nueva contraseña debe ser distinta a la actual", "newPassword"],
    ["El DNI o NIE no es válido", "dni"],
    ["Ya hay un abogado verificado con ese número en ese colegio", "barNumber"],
  ])("%s -> %s", (message, field) => {
    expect(findApiErrorField(message)).toBe(field);
  });

  it.each(["Tu plan no admite más abogados", "Internal server error", "Esta solicitud es anterior y no tiene colegio ni DNI"])(
    "deja sin campo: %s",
    (message) => {
      expect(findApiErrorField(message)).toBeNull();
    },
  );
});

describe("describeValidity", () => {
  const messages: FieldErrorMessages = { required: "req", email: "mail", url: "url", tooShort: "min {min}", invalid: "bad", emailTaken: "taken" };
  const input = (attributes: { type?: string; value?: string; required?: boolean }): HTMLInputElement => Object.assign(document.createElement("input"), attributes);

  it("no dice nada de un campo válido", () => {
    expect(describeValidity(input({ value: "hola" }), messages)).toBeNull();
  });

  it("distingue obligatorio y correo mal escrito", () => {
    expect(describeValidity(input({ required: true }), messages)).toBe("req");
    expect(describeValidity(input({ type: "email", value: "no-es-correo" }), messages)).toBe("mail");
  });

  it("respeta el mensaje propio del campo", () => {
    const control = input({ value: "x" });
    control.setCustomValidity("elige de la lista");
    expect(describeValidity(control, messages)).toBe("elige de la lista");
  });
});

describe("localizeApiError", () => {
  const messages = { emailTaken: "There is already an account" };

  it("traduce el aviso de correo ya registrado", () => {
    expect(localizeApiError("Ya hay una cuenta registrada con este correo", messages)).toBe("There is already an account");
  });

  it("deja pasar el resto de mensajes", () => {
    expect(localizeApiError("Contraseña incorrecta", messages)).toBe("Contraseña incorrecta");
  });
});
