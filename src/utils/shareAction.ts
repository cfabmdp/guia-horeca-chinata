/**
 * Wraps the Web Share API + clipboard fallback.
 * Extracted so test suites can mock this module instead of fighting with
 * navigator property descriptors in jsdom.
 */
export async function triggerShare(
  title: string,
  text: string,
  url: string,
): Promise<'shared' | 'copied' | 'error'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch {
      // user cancelled or API error — fall through to clipboard
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'error';
  }
}
