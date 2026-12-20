/** Colegio y número van siempre juntos: el número solo no identifica a nadie. */
export function formatBarLicense(barAssociation?: string | null, barNumber?: string | null): string {
  return [barAssociation ? `ICA ${barAssociation}` : null, barNumber ? `Col. ${barNumber}` : null]
    .filter(Boolean)
    .join(" · ");
}
