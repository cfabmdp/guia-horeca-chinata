/**
 * Generates a Google Maps search URL for a business or point of interest.
 *
 * Without address: searches by name + "Malpartida de Plasencia" (sufficient for in-town venues).
 * With address: searches by name + address (needed for road/km locations and out-of-town fincas).
 */
export function getGoogleMapsSearchUrl(name: string, address?: string): string {
  const query = address
    ? `${name}, ${address}`
    : `${name}, Malpartida de Plasencia`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
