declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;
    umami?: { track: (eventName: string, props?: Record<string, string | number | boolean>) => void };
  }
}

let initialized = false;

function injectScript(src: string, attrs: Record<string, string>): void {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement('script');
  script.src = src;
  script.defer = true;
  for (const [key, value] of Object.entries(attrs)) {
    script.setAttribute(key, value);
  }
  document.head.appendChild(script);
}

function init(): void {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;

  const plausibleDomain = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;
  if (plausibleDomain) {
    const src = (import.meta.env.VITE_PLAUSIBLE_SRC as string | undefined) ?? 'https://plausible.io/js/script.js';
    injectScript(src, { 'data-domain': plausibleDomain });
  }

  const umamiId = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
  const umamiSrc = import.meta.env.VITE_UMAMI_SRC as string | undefined;
  if (umamiId && umamiSrc) {
    injectScript(umamiSrc, { 'data-website-id': umamiId });
  }
}

export function trackEvent(
  eventName: string,
  props?: Record<string, string | number | boolean>,
): void {
  init();

  if (typeof window === 'undefined') return;

  if (typeof window.plausible === 'function') {
    window.plausible(eventName, props ? { props } : undefined);
  }

  if (typeof window.umami?.track === 'function') {
    window.umami.track(eventName, props);
  }
}
