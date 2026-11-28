import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getUiCopy, isSupportedLanguage, SUPPORTED_LANGUAGES } from '../../data/i18n.ts';
import { getGoogleMapsSearchUrl, getRouteWikilocUrl, getWikilocSearchUrl, stripTitle } from '../locationLinks.ts';
import { shuffleItems } from '../shuffle.ts';
import {
  ACCOMMODATION_ITEMS,
  GUIDE_BLOCKS,
  HOSPITALITY_ITEMS,
  QUE_HACER_COMPANIES,
} from '../../data/guideData.ts';
import { mapWeatherCodeToCondition, parseOpenMeteoResponse } from '../../data/weather.ts';
import { FALLBACK_IMAGE_RELATIVE_PATH, resolvePublicAsset } from '../assets.ts';
import { FAVORITES_STORAGE_KEY, loadFavorites, saveFavorites, toggleFavoriteId } from '../favorites.ts';
import { recommendActivities } from '../recommender.ts';

describe('stripTitle', () => {
  it('removes leading emojis and trailing whitespace', () => {
    expect(stripTitle('🌲 Sendero a San Cristóbal')).toBe('Sendero a San Cristóbal');
    expect(stripTitle('🦅 Salto del Gitano (Peña Falcón)')).toBe('Salto del Gitano (Peña Falcón)');
    expect(stripTitle('🏰 Castillo de Monfragüe')).toBe('Castillo de Monfragüe');
  });

  it('removes metric suffixes like · 53 min · 3,9 km', () => {
    expect(stripTitle('Sendero Valdeherreros · 49 min · 3,2 km')).toBe('Sendero Valdeherreros');
    expect(stripTitle('🌳 Horco del Espino · 52 min · 4,2 km')).toBe('Horco del Espino');
  });

  it('preserves names with no emojis or metrics', () => {
    expect(stripTitle('Iglesia de San Juan Bautista')).toBe('Iglesia de San Juan Bautista');
  });
});

describe('getWikilocSearchUrl', () => {
  it('generates a Wikiloc map.do search URL with stripped title + town', () => {
    const url = getWikilocSearchUrl('🌲 Sendero a Equitación San Cristóbal');
    expect(url).toContain('https://es.wikiloc.com/wikiloc/map.do?q=');
    expect(url).toContain(encodeURIComponent('Sendero a Equitación San Cristóbal, Malpartida de Plasencia'));
  });

  it('strips metrics from route titles', () => {
    const url = getWikilocSearchUrl('Ruta Valdeherreros · 49 min · 3,2 km');
    expect(url).toContain(encodeURIComponent('Ruta Valdeherreros, Malpartida de Plasencia'));
    expect(url).not.toContain('min');
  });
});

describe('getRouteWikilocUrl', () => {
  it('returns the explicitUrl when provided', () => {
    const explicit = 'https://es.wikiloc.com/rutas-senderismo/my-route-123';
    expect(getRouteWikilocUrl('🌲 Sendero', explicit)).toBe(explicit);
  });

  it('falls back to getWikilocSearchUrl when no explicit URL', () => {
    const url = getRouteWikilocUrl('🐫 Cañada Real de San Polo');
    expect(url).toContain('https://es.wikiloc.com/wikiloc/map.do?q=');
    expect(url).toContain(encodeURIComponent('Cañada Real de San Polo, Malpartida de Plasencia'));
  });
});

describe('getGoogleMapsSearchUrl', () => {
  it('uses name + town when no address is given', () => {
    const url = getGoogleMapsSearchUrl('Bar Antares');
    expect(url).toBe(
      'https://www.google.com/maps/search/?api=1&query=Bar%20Antares%2C%20Malpartida%20de%20Plasencia'
    );
  });

  it('appends town when address is provided but does not contain "malpartida"', () => {
    const url = getGoogleMapsSearchUrl('Camping Monfragüe', 'Carr. Plasencia-Trujillo, km 9');
    expect(url).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(url).toContain(
      encodeURIComponent('Camping Monfragüe, Carr. Plasencia-Trujillo, km 9, Malpartida de Plasencia')
    );
  });

  it('does not append town when address already contains "malpartida"', () => {
    const url = getGoogleMapsSearchUrl('Bar Test', 'C/ Ejemplo, 1, Malpartida de Plasencia');
    expect(url).toContain(encodeURIComponent('Bar Test, C/ Ejemplo, 1, Malpartida de Plasencia'));
    expect(url).not.toContain(encodeURIComponent('Malpartida de Plasencia, Malpartida de Plasencia'));
  });

  it('encodes special characters correctly', () => {
    const url = getGoogleMapsSearchUrl('Hostal Restaurante Los Rosales', 'Paseo de la Diputación, 21');
    expect(url).toContain(
      encodeURIComponent('Hostal Restaurante Los Rosales, Paseo de la Diputación, 21, Malpartida de Plasencia')
    );
    expect(url).not.toContain(' ');
  });
});

describe('shuffleItems', () => {
  it('returns a new array with the same elements in potentially different order', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const shuffled = shuffleItems(original);

    expect(shuffled).not.toBe(original);
    expect(shuffled).toHaveLength(original.length);
    expect(shuffled.slice().sort((a, b) => a - b)).toEqual(original);
  });

  it('does not mutate the input array', () => {
    const original = ['a', 'b', 'c', 'd'];
    const copy = [...original];
    shuffleItems(original);
    expect(original).toEqual(copy);
  });

  it('handles empty and single-element arrays', () => {
    expect(shuffleItems([])).toEqual([]);
    expect(shuffleItems([42])).toEqual([42]);
  });

  it('preserves all entity ids from QUE_HACER_COMPANIES', () => {
    const ids = QUE_HACER_COMPANIES.map((c) => c.id);
    const shuffled = shuffleItems(QUE_HACER_COMPANIES);
    expect(shuffled.map((c) => c.id).sort()).toEqual(ids.sort());
  });
});

describe('i18n and exact sector inventories', () => {
  it('supports es, en, fr, pt with fallback to es', () => {
    expect(SUPPORTED_LANGUAGES).toEqual(['es', 'en', 'fr', 'pt']);
    expect(isSupportedLanguage('pt')).toBe(true);
    expect(isSupportedLanguage('de')).toBe(false);
    expect(getUiCopy('fr').favoritesLabel).toBe('Favoris');
    expect(getUiCopy('invalid').favoritesLabel).toBe('Favoritos');
  });

  it('defines the 4 exact blocks and complete company lists per sector', () => {
    expect(GUIDE_BLOCKS.map((b) => b.title.es)).toEqual([
      'Conoce Malpartida',
      '¿Qué hacer?',
      '¿Dónde comer y beber?',
      '¿Dónde dormir?',
    ]);

    expect(QUE_HACER_COMPANIES.map((c) => c.name)).toEqual([
      'Rutas por Monfragüe',
      'Monfragüe Treasures',
      'Naturlingua',
      'Centro Hípico La Luz',
      'Equitación San Cristóbal',
    ]);

    expect(HOSPITALITY_ITEMS).toHaveLength(17);
    expect(ACCOMMODATION_ITEMS).toHaveLength(16);

    // Verifica datos contrastados en empresas seleccionadas y ausencia de campos inventados en pendientes sin datos
    const enRuta = QUE_HACER_COMPANIES.find((c) => c.id === 'ta-en-ruta');
    expect(enRuta?.phone).toBe('+34927404113');
    expect(enRuta?.address).toBe('C/ San Blas, 4 bis');
    expect(enRuta?.webUrl).toBe('https://www.rutaspormonfrague.es');

    const malikDoner = HOSPITALITY_ITEMS.find((h) => h.id === 'r-malik-doner-kebab');
    expect(malikDoner?.name).toBe('Malik Döner Kebab Pizzería & Pollo Asado');
    expect(malikDoner?.phone).toBe('+34671090436');

    const palacio = ACCOMMODATION_ITEMS.find((a) => a.id === 'a-haza-concepcion');
    expect(palacio?.webUrl).toBe('https://www.hazadelaconcepcion.com');

    const elEncinar = ACCOMMODATION_ITEMS.find((a) => a.id === 'a-caravanas-el-encinar');
    expect(elEncinar?.phone).toBe('+34628536975');
    expect(elEncinar?.address).toBe('Trujillo Km. 9, 10680');
    expect(elEncinar?.webUrl).toBe('http://www.autocaravanaselencinar.es/');
    expect(elEncinar?.isPendingVerification).toBe(false);

    // Todos los items sin web verificados sólo quedan con isPendingVerification=false pero sin webUrl/lat/lng
    const iesoquercus = HOSPITALITY_ITEMS.find((item) => item.id === 'r-ieso-quercus');
    expect(iesoquercus?.isPendingVerification).toBe(false);
    expect(iesoquercus?.phone).toBe('+34686160775');
    expect(iesoquercus?.webUrl).toBeUndefined();
    expect(iesoquercus?.lat).toBeUndefined();

    // Nuevos items r-los-rosales y r-zagala tienen datos correctos
    const losRosales = HOSPITALITY_ITEMS.find((h) => h.id === 'r-los-rosales');
    expect(losRosales?.name).toBe('Hostal Restaurante Los Rosales');
    expect(losRosales?.categoryKey).toBe('restaurante');
    expect(losRosales?.phone).toBe('+34927404636');
    expect(losRosales?.isPendingVerification).toBe(false);

    const zagala = HOSPITALITY_ITEMS.find((h) => h.id === 'r-zagala');
    expect(zagala?.name).toBe('Restaurante Zagala');
    expect(zagala?.categoryKey).toBe('restaurante');
    expect(zagala?.phone).toBe('+34693732726');
    expect(zagala?.webUrl).toBe('https://www.hazadelaconcepcion.com/restaurante-zagala/');
    expect(zagala?.isPendingVerification).toBe(false);

    // Distribución de categoryKey en hostelería: 8 bar, 6 restaurante, 3 pub
    const barCount = HOSPITALITY_ITEMS.filter((h) => h.categoryKey === 'bar').length;
    const restauranteCount = HOSPITALITY_ITEMS.filter((h) => h.categoryKey === 'restaurante').length;
    const pubCount = HOSPITALITY_ITEMS.filter((h) => h.categoryKey === 'pub').length;
    expect(barCount).toBe(8);
    expect(restauranteCount).toBe(6);
    expect(pubCount).toBe(3);
  });
});

describe('public asset resolution', () => {
  it('resolves local public/images paths cleanly across base URLs', () => {
    expect(resolvePublicAsset(FALLBACK_IMAGE_RELATIVE_PATH, '/')).toBe(
      '/images/fallback/placeholder.svg'
    );
    expect(resolvePublicAsset('/images/que-hacer/turismo-activo.svg', '/horeca/')).toBe(
      '/horeca/images/que-hacer/turismo-activo.svg'
    );
  });
});

describe('favorites storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves, loads, toggles and ignores invalid/unknown entries', () => {
    const validIds = new Set(['r-antares', 'a-camping-monfrague']);
    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(['r-antares', 'unknown-id', 123, 'r-antares'])
    );

    expect(loadFavorites(validIds)).toEqual(['r-antares']);

    const toggledOn = toggleFavoriteId(['r-antares'], 'a-camping-monfrague');
    expect(toggledOn).toEqual(['r-antares', 'a-camping-monfrague']);
    expect(saveFavorites(toggledOn)).toBe(true);
    expect(loadFavorites(validIds)).toEqual(['r-antares', 'a-camping-monfrague']);

    const toggledOff = toggleFavoriteId(toggledOn, 'r-antares');
    expect(toggledOff).toEqual(['a-camping-monfrague']);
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
  it('returns targeted activity recommendations matching prototype criteria', () => {
    const birdwatching = recommendActivities({
      tipoActividad: 'aves',
      tiempoDisponible: 'medio',
      esfuerzoFisico: 'bajo',
    });
    expect(birdwatching[0]?.targetActivityId).toBe('act-aves');

    const longNature = recommendActivities({
      tipoActividad: 'naturaleza',
      tiempoDisponible: 'largo',
      esfuerzoFisico: 'medio',
    });
    expect(longNature.length).toBeGreaterThanOrEqual(2);
    expect(longNature.map((r) => r.targetActivityId)).toContain('act-senderismo');
  });

  it('all activity types yield at least one result', () => {
    const types = ['naturaleza', 'aves', 'cultura', 'hipica', 'bici', 'agua'] as const;
    for (const tipo of types) {
      expect(
        recommendActivities({ tipoActividad: tipo, tiempoDisponible: 'medio', esfuerzoFisico: 'bajo' }).length,
      ).toBeGreaterThan(0);
    }
  });

  it('never returns more than 3 results', () => {
    const res = recommendActivities({ tipoActividad: 'naturaleza', tiempoDisponible: 'medio', esfuerzoFisico: 'bajo' });
    expect(res.length).toBeLessThanOrEqual(3);
  });

  it('returns targetSubKey for centro-visitantes and patrimonio', () => {
    const visitantes = recommendActivities({ tipoActividad: 'naturaleza', tiempoDisponible: 'corto', esfuerzoFisico: 'bajo' });
    const rec = visitantes.find((r) => r.targetActivityId === 'act-centro-visitantes');
    expect(rec?.targetSubKey).toBe('act-centro-visitantes-sub1');

    const cultura = recommendActivities({ tipoActividad: 'cultura', tiempoDisponible: 'corto', esfuerzoFisico: 'bajo' });
    const pat = cultura.find((r) => r.targetActivityId === 'act-patrimonio');
    expect(pat?.targetSubKey).toBe('act-patrimonio-sub1');
  });

  it('hipica with no perfect time/effort match still returns exactly 1 result', () => {
    const res = recommendActivities({ tipoActividad: 'hipica', tiempoDisponible: 'largo', esfuerzoFisico: 'alto' });
    expect(res).toHaveLength(1);
    expect(res[0]?.targetActivityId).toBe('act-hipica');
  });

  it('sorts results so better time+effort matches rank higher', () => {
    // naturaleza/largo/alto: rec-senderismo-largo (time+effort match) > rec-turismo-activo (only time match)
    const res = recommendActivities({ tipoActividad: 'naturaleza', tiempoDisponible: 'largo', esfuerzoFisico: 'alto' });
    const ids = res.map((r) => r.id);
    expect(ids.indexOf('rec-senderismo-largo')).toBeLessThan(ids.indexOf('rec-turismo-activo'));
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
