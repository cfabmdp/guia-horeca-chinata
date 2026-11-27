import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getUiCopy, isSupportedLanguage, SUPPORTED_LANGUAGES } from '../../data/i18n.ts';
import { GUIDE_BLOCKS, PROVISIONAL_GUIDE_ITEMS } from '../../data/guideData.ts';
import { mapWeatherCodeToCondition, parseOpenMeteoResponse } from '../../data/weather.ts';
import { FALLBACK_IMAGE_RELATIVE_PATH, resolvePublicAsset } from '../assets.ts';
import { FAVORITES_STORAGE_KEY, loadFavorites, saveFavorites, toggleFavoriteId } from '../favorites.ts';
import { recommendItems } from '../recommender.ts';

describe('i18n and guide structure', () => {
  it('supports exactly es, en, fr, pt with fallback to es', () => {
    expect(SUPPORTED_LANGUAGES).toEqual(['es', 'en', 'fr', 'pt']);
    expect(isSupportedLanguage('pt')).toBe(true);
    expect(isSupportedLanguage('de')).toBe(false);
    expect(getUiCopy('fr').navFavorites).toBe('Favoris');
    expect(getUiCopy('invalid').navFavorites).toBe('Favoritos');
  });

  it('defines the exact 4 blocks and marks all items as provisional', () => {
    expect(GUIDE_BLOCKS.map((b) => b.title.es)).toEqual([
      'Conoce Malpartida',
      '¿Qué hacer?',
      '¿Dónde comer y beber?',
      '¿Dónde dormir?',
    ]);
    expect(PROVISIONAL_GUIDE_ITEMS.length).toBeGreaterThanOrEqual(4);
    expect(PROVISIONAL_GUIDE_ITEMS.every((item) => item.isProvisional)).toBe(true);
  });
});

describe('public asset resolution', () => {
  it('resolves local public/images paths cleanly across base URLs', () => {
    expect(resolvePublicAsset(FALLBACK_IMAGE_RELATIVE_PATH, '/')).toBe(
      '/images/fallback/placeholder.svg'
    );
    expect(resolvePublicAsset('/images/que-hacer/ruta-cultural.svg', '/horeca/')).toBe(
      '/horeca/images/que-hacer/ruta-cultural.svg'
    );
  });
});

describe('favorites storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves, loads, toggles and ignores invalid/unknown entries', () => {
    const validIds = new Set(['cm-casco-historico', 'cb-tapeo-chinato']);
    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(['cm-casco-historico', 'unknown-id', 123, 'cm-casco-historico'])
    );

    expect(loadFavorites(validIds)).toEqual(['cm-casco-historico']);

    const toggledOn = toggleFavoriteId(['cm-casco-historico'], 'cb-tapeo-chinato');
    expect(toggledOn).toEqual(['cm-casco-historico', 'cb-tapeo-chinato']);
    expect(saveFavorites(toggledOn)).toBe(true);
    expect(loadFavorites(validIds)).toEqual(['cm-casco-historico', 'cb-tapeo-chinato']);

    const toggledOff = toggleFavoriteId(toggledOn, 'cm-casco-historico');
    expect(toggledOff).toEqual(['cb-tapeo-chinato']);
  });

  it('handles corrupt JSON and unavailable localStorage safely', () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '{corrupt');
    expect(loadFavorites()).toEqual([]);

    const proto = Object.getPrototypeOf(window.localStorage) as Storage;
    const getSpy = vi.spyOn(proto, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    expect(loadFavorites()).toEqual([]);
    getSpy.mockRestore();
  });
});

describe('recommender', () => {
  it('filters exact matches and falls back cleanly when no exact match exists', () => {
    const exact = recommendItems(PROVISIONAL_GUIDE_ITEMS, {
      blockId: 'donde-comer-y-beber',
      duration: 'corta',
      weatherPreference: 'exterior',
    });
    expect(exact.isExactMatch).toBe(true);
    expect(exact.items.map((i) => i.id)).toContain('cb-tapeo-chinato');

    const fallback = recommendItems(PROVISIONAL_GUIDE_ITEMS, {
      blockId: 'donde-dormir',
      duration: 'corta',
      weatherPreference: 'exterior',
    });
    expect(fallback.isExactMatch).toBe(false);
    expect(fallback.items.length).toBeGreaterThan(0);
  });
});

describe('weather parsing', () => {
  it('maps Open-Meteo codes and parses valid payload', () => {
    expect(mapWeatherCodeToCondition(0)).toBe('clear');
    expect(mapWeatherCodeToCondition(61)).toBe('rain');
    expect(mapWeatherCodeToCondition(95)).toBe('storm');

    const parsed = parseOpenMeteoResponse({
      current: {
        temperature_2m: 21.4,
        wind_speed_10m: 11.7,
        weather_code: 2,
        is_day: 1,
        time: '2026-11-27T11:00',
      },
      daily: {
        temperature_2m_max: [21.8, 23.4],
      },
    });
    expect(parsed.temperatureC).toBe(21);
    expect(parsed.tomorrowMaxC).toBe(23);
    expect(parsed.windKmh).toBe(12);
    expect(parsed.condition).toBe('partly-cloudy');
  });

  it('throws on malformed weather payloads', () => {
    expect(() => parseOpenMeteoResponse({})).toThrow();
  });
});
