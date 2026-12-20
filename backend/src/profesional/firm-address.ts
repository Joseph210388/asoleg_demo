// ESQUELETO DEMO: firmas y dependencias reales; la lógica es privada.
export type AddressParts = {
  street: string | null;
  streetNumber: string | null;
  floorDoor: string | null;
};

/** Línea completa que se publica: "Calle, número, piso". */
export function composeAddress({
  street,
  streetNumber,
  floorDoor,
}: AddressParts): string | null {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}

/**
 * Si la línea completa no coincide con las partes (la cambió el admin o es anterior a separarlas),
 * manda la línea completa: así no se resucita una dirección antigua al guardar.
 */
export function readAddressParts(
  firm: AddressParts & { address: string | null },
): AddressParts {
  throw new Error('Lógica privada: disponible solo en la versión completa');
}
