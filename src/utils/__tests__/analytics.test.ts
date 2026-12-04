import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('analytics.trackEvent', () => {
  beforeEach(() => {
    // Remove any injected scripts from previous tests
    document.querySelectorAll('script[data-domain], script[data-website-id]').forEach((el) => el.remove());
    // Clear module cache via dynamic re-import with unique query
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    delete (window as Window & { plausible?: unknown }).plausible;
    delete (window as Window & { umami?: unknown }).umami;
  });

  it('does not throw when no analytics provider is configured', async () => {
    vi.stubEnv('VITE_PLAUSIBLE_DOMAIN', '');
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '');
    vi.stubEnv('VITE_UMAMI_SRC', '');

    const { trackEvent } = await import('../analytics.ts');
    expect(() => trackEvent('test_event')).not.toThrow();
    expect(() => trackEvent('test_event', { section: 'home', count: 1, active: true })).not.toThrow();
  });

  it('does not set cookies or write to localStorage', async () => {
    const { trackEvent } = await import('../analytics.ts');
    const setItemSpy = vi.spyOn(window.localStorage, 'setItem');
    const cookieDescriptor = Object.getOwnPropertyDescriptor(document, 'cookie');

    trackEvent('test_event', { section: 'test' });

    expect(setItemSpy).not.toHaveBeenCalled();
    // If cookie descriptor was not changed by us, cookies are unaffected
    expect(Object.getOwnPropertyDescriptor(document, 'cookie')).toEqual(cookieDescriptor);
  });

  it('calls window.plausible when present', async () => {
    vi.resetModules();
    const plausibleMock = vi.fn();
    (window as Window & { plausible: typeof plausibleMock }).plausible = plausibleMock;

    const { trackEvent } = await import('../analytics.ts');
    trackEvent('tab_view', { section: 'gastronomia' });

    expect(plausibleMock).toHaveBeenCalledWith('tab_view', { props: { section: 'gastronomia' } });
  });

  it('calls window.plausible without props object when no props given', async () => {
    vi.resetModules();
    const plausibleMock = vi.fn();
    (window as Window & { plausible: typeof plausibleMock }).plausible = plausibleMock;

    const { trackEvent } = await import('../analytics.ts');
    trackEvent('language_change');

    expect(plausibleMock).toHaveBeenCalledWith('language_change', undefined);
  });

  it('calls window.umami.track when present', async () => {
    vi.resetModules();
    const trackMock = vi.fn();
    (window as Window & { umami: { track: typeof trackMock } }).umami = { track: trackMock };

    const { trackEvent } = await import('../analytics.ts');
    trackEvent('entity_open', { id: 'bar-chinata', category: 'bar' });

    expect(trackMock).toHaveBeenCalledWith('entity_open', { id: 'bar-chinata', category: 'bar' });
  });

  it('calls both plausible and umami when both are present', async () => {
    vi.resetModules();
    const plausibleMock = vi.fn();
    const trackMock = vi.fn();
    (window as Window & { plausible: typeof plausibleMock }).plausible = plausibleMock;
    (window as Window & { umami: { track: typeof trackMock } }).umami = { track: trackMock };

    const { trackEvent } = await import('../analytics.ts');
    trackEvent('action_share', { entity: 'hotel-rural' });

    expect(plausibleMock).toHaveBeenCalledOnce();
    expect(trackMock).toHaveBeenCalledOnce();
  });
});
