/**
 * Generates a Google Maps search URL for a business or point of interest.
 *
 * Without address: searches by name + "Malpartida de Plasencia".
 * With address: appends "Malpartida de Plasencia" unless the address already contains it
 * (e.g. fincas with full postal addresses outside town).
 */
export function getGoogleMapsSearchUrl(name: string, address?: string): string {
  let query: string;
  if (address) {
    const appendTown = !address.toLowerCase().includes('malpartida');
    query = appendTown ? `${name}, ${address}, Malpartida de Plasencia` : `${name}, ${address}`;
  } else {
    query = `${name}, Malpartida de Plasencia`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Strips emoji characters and trailing metrics such as "· 53 min · 3,9 km" from a title string.
 * Used before passing card titles to search engines.
 */
export function stripTitle(title: string): string {
  return title
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
    .replace(/·[^·]*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generates a Wikiloc map search URL for a hiking route.
 * Strips emojis and metrics from the title before encoding the query.
 */
export function getWikilocSearchUrl(routeTitle: string): string {
  const q = `${stripTitle(routeTitle)}, Malpartida de Plasencia`;
  return `https://es.wikiloc.com/wikiloc/map.do?q=${encodeURIComponent(q)}`;
}

/**
 * Returns an explicit Wikiloc route URL when available, otherwise falls back to a Wikiloc search.
 */
export function getRouteWikilocUrl(title: string, explicitUrl?: string): string {
  return explicitUrl ?? getWikilocSearchUrl(title);
}
