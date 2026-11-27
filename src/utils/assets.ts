export const FALLBACK_IMAGE_RELATIVE_PATH = 'images/fallback/placeholder.svg';

export function resolvePublicAsset(
  relativePath: string,
  baseUrl: string = import.meta.env.BASE_URL ?? '/'
): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const normalizedPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
