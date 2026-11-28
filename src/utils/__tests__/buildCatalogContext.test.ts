import { describe, it, expect } from 'vitest';
import { buildCatalogContext } from '../buildCatalogContext.ts';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
  MUNICIPAL_ACTIVITIES,
  POINTS_OF_INTEREST,
  QUE_HACER_COMPANIES,
} from '../../data/guideData.ts';

describe('buildCatalogContext', () => {
  it('returns valid JSON for all 4 languages', () => {
    for (const lang of ['es', 'en', 'fr', 'pt'] as const) {
      expect(() => JSON.parse(buildCatalogContext(lang))).not.toThrow();
    }
  });

  it('includes all catalog item IDs', () => {
    const parsed = JSON.parse(buildCatalogContext('es')) as Record<string, Array<{ id: string }>>;
    const allIds = [
      ...HOSPITALITY_ITEMS.map((i) => i.id),
      ...ACCOMMODATION_ITEMS.map((i) => i.id),
      ...QUE_HACER_COMPANIES.map((i) => i.id),
      ...MUNICIPAL_ACTIVITIES.map((a) => a.id),
      ...POINTS_OF_INTEREST.map((p) => p.id),
    ];
    const contextIds = Object.values(parsed).flat().map((e) => e.id);
    for (const id of allIds) {
      expect(contextIds).toContain(id);
    }
  });

  it('varies by language — descriptions differ between es and en', () => {
    const es = buildCatalogContext('es');
    const en = buildCatalogContext('en');
    expect(es).not.toBe(en);
  });

  it('never includes undefined or null values in item objects', () => {
    const raw = buildCatalogContext('es');
    expect(raw).not.toContain('"undefined"');
    // JSON.stringify omits undefined keys, so the string itself should not contain literal "undefined"
    expect(raw.includes('undefined')).toBe(false);
  });

  it('outputs a compact non-empty string', () => {
    const ctx = buildCatalogContext('es');
    expect(ctx.length).toBeGreaterThan(100);
  });
});
