import type { MapPoint } from "@/features/profesional/despacho/FirmLocationPicker";

/**
 * Coordenadas de una dirección con Nominatim (OpenStreetMap). Su política permite búsquedas
 * sueltas pedidas por el usuario, no autocompletar mientras escribe.
 */
export async function geocodeAddress(parts: string[]): Promise<MapPoint | null> {
  const query = new URLSearchParams({
    format: "jsonv2",
    limit: "1",
    q: parts.map((part) => part.trim()).filter(Boolean).join(", "),
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
  if (!response.ok) return null;
  const [first] = (await response.json()) as { lat: string; lon: string }[];
  return first ? { latitude: Number(first.lat), longitude: Number(first.lon) } : null;
}

export type FoundAddress = {
  street: string;
  streetNumber: string;
  postalCode: string;
  city: string;
  province: string;
};

/** Dirección del punto marcado en el mapa. Devuelve null si allí no hay una calle. */
export async function reverseGeocode({ latitude, longitude }: MapPoint): Promise<FoundAddress | null> {
  const query = new URLSearchParams({
    format: "jsonv2",
    lat: String(latitude),
    lon: String(longitude),
    "accept-language": "es",
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${query}`);
  if (!response.ok) return null;
  const { address } = (await response.json()) as { address?: Record<string, string> };
  const street = address?.road ?? address?.pedestrian ?? address?.square;
  if (!address || !street) return null;
  return {
    street,
    streetNumber: address.house_number ?? "",
    postalCode: address.postcode ?? "",
    city: address.city ?? address.town ?? address.village ?? address.municipality ?? "",
    // En las comunidades de una sola provincia (Asturias, Madrid) solo llega "state"
    province: address.province ?? address.state_district ?? address.state ?? "",
  };
}
