export const FAVORITES_STORAGE_KEY = 'horeca_chinata_favorites_v1';

export function loadFavorites(validIds?: ReadonlySet<string>): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const result: string[] = [];

    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      if (validIds && !validIds.has(item)) continue;
      if (seen.has(item)) continue;
      seen.add(item);
      result.push(item);
    }

    return result;
  } catch {
    return [];
  }
}

export function saveFavorites(favoriteIds: readonly string[]): boolean {
  try {
    const unique = Array.from(new Set(favoriteIds));
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(unique));
    return true;
  } catch {
    return false;
  }
}

export function toggleFavoriteId(currentIds: readonly string[], itemId: string): string[] {
  if (currentIds.includes(itemId)) {
    return currentIds.filter((id) => id !== itemId);
  }
  return [...currentIds, itemId];
}
