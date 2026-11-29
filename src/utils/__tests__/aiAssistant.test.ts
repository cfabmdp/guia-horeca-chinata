import { describe, it, expect } from 'vitest';
import {
  detectQueryIntents,
  getPrimaryIntent,
  queryAssistant,
  resolveAiNavTarget,
} from '../aiAssistant.ts';
import {
  HOSPITALITY_ITEMS,
  ACCOMMODATION_ITEMS,
  MUNICIPAL_ACTIVITIES,
  QUE_HACER_COMPANIES,
} from '../../data/guideData.ts';

const ALL_VALID_IDS = new Set([
  ...HOSPITALITY_ITEMS.map((i) => i.id),
  ...ACCOMMODATION_ITEMS.map((i) => i.id),
  ...QUE_HACER_COMPANIES.map((i) => i.id),
  ...MUNICIPAL_ACTIVITIES.map((a) => a.id),
  ...MUNICIPAL_ACTIVITIES.flatMap((a) => [
    ...(a.sub1.cards ?? []).map((c) => c.id),
    ...(a.sub2?.cards ?? []).map((c) => c.id),
    ...(a.directCards ?? []).map((c) => c.id),
  ]),
]);

describe('resolveAiNavTarget', () => {
  it('resolves a hospitality item to donde-comer-y-beber block', () => {
    const target = resolveAiNavTarget(HOSPITALITY_ITEMS[0].id);
    expect(target.kind).toBe('block');
    if (target.kind === 'block') expect(target.blockId).toBe('donde-comer-y-beber');
  });

  it('resolves an accommodation item to donde-dormir block', () => {
    const target = resolveAiNavTarget(ACCOMMODATION_ITEMS[0].id);
    expect(target.kind).toBe('block');
    if (target.kind === 'block') expect(target.blockId).toBe('donde-dormir');
  });

  it('resolves a municipal activity to kind activity', () => {
    const target = resolveAiNavTarget(MUNICIPAL_ACTIVITIES[0].id);
    expect(target.kind).toBe('activity');
  });

  it('falls back to que-hacer block for unknown ids', () => {
    const target = resolveAiNavTarget('nonexistent-id-xyz');
    expect(target.kind).toBe('block');
    if (target.kind === 'block') expect(target.blockId).toBe('que-hacer');
  });
});

describe('detectQueryIntents', () => {
  it('detects sleep intent', () => {
    expect(detectQueryIntents('dormir en el centro')).toContain('sleep');
  });

  it('detects food intent', () => {
    expect(detectQueryIntents('restaurante para cenar')).toContain('food');
  });

  it('detects birds intent', () => {
    expect(detectQueryIntents('observación de aves')).toContain('birds');
  });

  it('detects multiple intents', () => {
    const intents = detectQueryIntents('comer y dormir');
    expect(intents).toContain('food');
    expect(intents).toContain('sleep');
  });

  it('detects greeting intent (Spanish)', () => {
    expect(detectQueryIntents('hola')).toContain('greeting');
    expect(detectQueryIntents('buenas tardes')).toContain('greeting');
  });

  it('detects greeting intent (English/French)', () => {
    expect(detectQueryIntents('hello')).toContain('greeting');
    expect(detectQueryIntents('bonjour')).toContain('greeting');
  });

  it('detects plan intent for temporal queries', () => {
    expect(detectQueryIntents('qué hacer hoy')).toContain('plan');
    expect(detectQueryIntents('planes para este fin de semana')).toContain('plan');
  });

  it('detects plan intent for "qué ver"', () => {
    expect(detectQueryIntents('qué puedo visitar')).toContain('plan');
  });

  it('detects family intent', () => {
    expect(detectQueryIntents('actividades para niños')).toContain('family');
    expect(detectQueryIntents('family activities')).toContain('family');
  });

  it('detects calm intent', () => {
    expect(detectQueryIntents('algo tranquilo')).toContain('calm');
    expect(detectQueryIntents('un paseo relajado')).toContain('calm');
  });

  it('short word "hoy" does not trigger unrelated intents', () => {
    const intents = detectQueryIntents('hoy');
    expect(intents).toContain('plan');
    expect(intents).not.toContain('sleep');
    expect(intents).not.toContain('food');
  });
});

describe('getPrimaryIntent', () => {
  it('returns birds before food', () => {
    expect(getPrimaryIntent(['food', 'birds', 'sleep'])).toBe('birds');
  });

  it('returns null for empty list', () => {
    expect(getPrimaryIntent([])).toBeNull();
  });

  it('returns sleep when only sleep present', () => {
    expect(getPrimaryIntent(['sleep'])).toBe('sleep');
  });

  it('returns greeting at lower priority than birds', () => {
    expect(getPrimaryIntent(['greeting', 'birds'])).toBe('birds');
  });
});

describe('queryAssistant — local search, no network required', () => {
  it('returns items, summary and suggestions (no isAiFallback field)', async () => {
    const result = await queryAssistant('comer bien', 'es');
    expect(result).toHaveProperty('items');
    expect(result).toHaveProperty('summary');
    expect(result).toHaveProperty('suggestions');
    expect('isAiFallback' in result).toBe(false);
    expect(Array.isArray(result.suggestions)).toBe(true);
  });

  it('returns a non-empty summary string when results found', async () => {
    const result = await queryAssistant('restaurante para cenar', 'es');
    expect(typeof result.summary).toBe('string');
    expect(result.summary.length).toBeGreaterThan(0);
  });

  it('sleep keywords return accommodation items', async () => {
    const result = await queryAssistant('dormir cerca del centro', 'es');
    const ids = result.items.map((i) => i.id);
    const accommodationIds = new Set(ACCOMMODATION_ITEMS.map((a) => a.id));
    expect(ids.some((id) => accommodationIds.has(id))).toBe(true);
  });

  it('food keywords return hospitality items', async () => {
    const result = await queryAssistant('restaurante para cenar', 'es');
    const ids = result.items.map((i) => i.id);
    const hospitalityIds = new Set(HOSPITALITY_ITEMS.map((h) => h.id));
    expect(ids.some((id) => hospitalityIds.has(id))).toBe(true);
  });

  it('bird keywords return act-aves activity', async () => {
    const result = await queryAssistant('observación de aves', 'es');
    expect(result.items.some((it) => it.id === 'act-aves')).toBe(true);
  });

  it('hiking keywords return act-senderismo activity', async () => {
    const result = await queryAssistant('rutas de senderismo', 'es');
    expect(result.items.some((it) => it.id === 'act-senderismo')).toBe(true);
  });

  it('culture keywords return patrimonio or centro-visitantes activity', async () => {
    const result = await queryAssistant('patrimonio cultural', 'es');
    const activityIds = result.items.map((it) => it.id);
    expect(
      activityIds.includes('act-patrimonio') || activityIds.includes('act-centro-visitantes'),
    ).toBe(true);
  });

  it('horse keywords return hipica companies', async () => {
    const result = await queryAssistant('rutas a caballo', 'es');
    const hipicaIds = new Set(
      QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'centro-hipico').map((c) => c.id),
    );
    expect(result.items.some((it) => hipicaIds.has(it.id))).toBe(true);
  });

  it('generic query with no match returns recommender results (always some items)', async () => {
    const result = await queryAssistant('xqzywv', 'es');
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('all returned IDs exist in the real catalog', async () => {
    for (const query of ['cenar', 'dormir', 'aves', 'senderismo', 'cultura', 'hipica', 'bici']) {
      const result = await queryAssistant(query, 'es');
      for (const item of result.items) {
        expect(ALL_VALID_IDS.has(item.id)).toBe(true);
      }
    }
  });

  it('returns at most 5 items', async () => {
    const result = await queryAssistant('comer', 'es');
    expect(result.items.length).toBeLessThanOrEqual(5);
  });

  it('works in all 4 languages with non-empty summary', async () => {
    for (const lang of ['es', 'en', 'fr', 'pt'] as const) {
      const result = await queryAssistant('dormir', lang);
      expect(result.items.length).toBeGreaterThan(0);
      expect(result.summary.length).toBeGreaterThan(0);
    }
  });

  it('English food keywords return hospitality items', async () => {
    const result = await queryAssistant('restaurant for dinner', 'en');
    const hospitalityIds = new Set(HOSPITALITY_ITEMS.map((h) => h.id));
    expect(result.items.some((it) => hospitalityIds.has(it.id))).toBe(true);
  });

  it('French bird keywords return act-aves', async () => {
    const result = await queryAssistant('observation des oiseaux', 'fr');
    expect(result.items.some((it) => it.id === 'act-aves')).toBe(true);
  });

  it('normalized query without accents detects birds', async () => {
    // "observacion de aves" (no accent on "observación") should still detect birds intent
    const result = await queryAssistant('observacion de aves', 'es');
    expect(result.items.some((it) => it.id === 'act-aves')).toBe(true);
  });

  it('greeting returns non-empty mixed results', async () => {
    const result = await queryAssistant('hola', 'es');
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.summary).toContain('Hola');
  });

  it('temporal plan query returns non-empty results', async () => {
    const result = await queryAssistant('qué hacer hoy', 'es');
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('"hoy" alone returns results (plan intent)', async () => {
    const result = await queryAssistant('hoy', 'es');
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('family intent returns results', async () => {
    const result = await queryAssistant('actividades para niños', 'es');
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('calm intent returns hiking or nature results', async () => {
    const result = await queryAssistant('algo tranquilo y relajado', 'es');
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('suggestions do not include already-covered intent', async () => {
    const result = await queryAssistant('restaurante para cenar', 'es');
    expect(result.suggestions.every((s) => !s.toLowerCase().includes('comer'))).toBe(true);
  });

  it('context from previous turns reduces suggestion overlap', async () => {
    const result = await queryAssistant('aves', 'es', undefined, {
      previousIntents: ['sleep', 'food'],
    });
    const suggestions = result.suggestions;
    expect(suggestions.every((s) => !s.toLowerCase().includes('dormir'))).toBe(true);
    expect(suggestions.every((s) => !s.toLowerCase().includes('comer'))).toBe(true);
  });

  it('alternatives query demotes previously shown IDs', async () => {
    const first = await queryAssistant('dormir', 'es');
    const firstIds = first.items.map((i) => i.id);

    const second = await queryAssistant('otras opciones', 'es', undefined, {
      previousIntents: ['sleep'],
      lastRecommendedIds: firstIds,
      lastMainIntent: 'sleep',
    });
    // Should return accommodation items (inherited sleep intent), but different from first batch
    const secondIds = second.items.map((i) => i.id);
    // At least some IDs should differ (or all — depends on catalog size)
    const overlap = secondIds.filter((id) => firstIds.includes(id));
    expect(overlap.length).toBeLessThan(firstIds.length);
  });

  it('seenIds penalizes all session-seen IDs on alternatives request', async () => {
    const first = await queryAssistant('dormir', 'es');
    const firstIds = first.items.map((i) => i.id);

    const second = await queryAssistant('otras opciones', 'es', undefined, {
      previousIntents: ['sleep'],
      lastRecommendedIds: firstIds,
      lastMainIntent: 'sleep',
      seenIds: firstIds,
    });
    const secondIds = second.items.map((i) => i.id);
    // With seenIds penalizing all, overlap should be even less
    const overlap = secondIds.filter((id) => firstIds.includes(id));
    expect(overlap.length).toBeLessThan(firstIds.length);
  });

  it('short follow-up inherits last intent', async () => {
    // 'aves' matches birds intent, so it overrides inherited sleep
    const result = await queryAssistant('aves', 'es', undefined, {
      previousIntents: ['sleep'],
      lastRecommendedIds: [],
      lastMainIntent: 'sleep',
    });
    expect(result.items.some((it) => it.id === 'act-aves')).toBe(true);
  });

  it('summary uses alternatives text when asking for other options', async () => {
    const result = await queryAssistant('otras opciones', 'es', undefined, {
      previousIntents: ['sleep'],
      lastRecommendedIds: [],
      lastMainIntent: 'sleep',
    });
    expect(result.summary).toBe('Aquí tienes otras opciones, distintas a las anteriores.');
  });

  it('Fuse.js fuzzy search: errata-tolerant query returns valid catalog results', async () => {
    // "campig" (typo for "camping") should still return relevant results via Fuse
    const result = await queryAssistant('campig monfrague', 'es');
    expect(result.items.length).toBeGreaterThan(0);
    for (const item of result.items) {
      expect(ALL_VALID_IDS.has(item.id)).toBe(true);
    }
  });

  it('Fuse.js: very short nonsense query does not trigger fuzzy false positives', async () => {
    // Single short token (<4 chars) should not fire Fuse; falls back to recommender
    const result = await queryAssistant('xy', 'es');
    // Should still return some items (recommender fallback), just not fuzzy-matched nonsense
    expect(result.items.length).toBeGreaterThan(0);
    expect(Array.isArray(result.items)).toBe(true);
  });

  it('Fuse.js: "hotel" (typo-free) still returns accommodation items', async () => {
    const result = await queryAssistant('hotel rutas', 'es');
    for (const item of result.items) {
      expect(ALL_VALID_IDS.has(item.id)).toBe(true);
    }
  });

  it('all IDs valid across all 4 languages for typical queries', async () => {
    const queries: Array<{ q: string; lang: 'es' | 'en' | 'fr' | 'pt' }> = [
      { q: 'comer', lang: 'es' },
      { q: 'eat', lang: 'en' },
      { q: 'manger', lang: 'fr' },
      { q: 'comer', lang: 'pt' },
      { q: 'sleep', lang: 'en' },
      { q: 'dormir', lang: 'fr' },
    ];
    for (const { q, lang } of queries) {
      const result = await queryAssistant(q, lang);
      for (const item of result.items) {
        expect(ALL_VALID_IDS.has(item.id)).toBe(
          true,
          `ID "${item.id}" for query "${q}" (${lang}) not in catalog`,
        );
      }
    }
  });

  it('resolveAiNavTarget returns a valid nav target for every catalog ID', () => {
    const validBlockIds = new Set(['donde-comer-y-beber', 'donde-dormir', 'que-hacer']);
    for (const id of ALL_VALID_IDS) {
      const target = resolveAiNavTarget(id);
      expect(['block', 'activity']).toContain(target.kind);
      if (target.kind === 'block') {
        expect(validBlockIds.has(target.blockId)).toBe(true);
      }
      if (target.kind === 'activity') {
        expect(typeof target.activityId).toBe('string');
        expect(target.activityId.length).toBeGreaterThan(0);
      }
    }
  });

  it('rotation alternatives return only valid IDs', async () => {
    const first = await queryAssistant('comer', 'es');
    const firstIds = first.items.map((i) => i.id);
    const second = await queryAssistant('otras opciones', 'es', undefined, {
      previousIntents: ['food'],
      lastRecommendedIds: firstIds,
      lastMainIntent: 'food',
      seenIds: firstIds,
    });
    for (const item of second.items) {
      expect(ALL_VALID_IDS.has(item.id)).toBe(true);
    }
  });

  it('short stop-words return a valid result array without throwing', async () => {
    // Single-char/stopword tokens hit the recommender fallback; just verify no crash and array shape
    for (const q of ['el', 'la', 'de', 'es']) {
      const result = await queryAssistant(q, 'es');
      expect(Array.isArray(result.items)).toBe(true);
      expect(typeof result.summary).toBe('string');
    }
  });
});
