import { describe, it, expect } from 'vitest';
import { queryAssistant, resolveAiNavTarget, detectQueryIntents } from '../aiAssistant.ts';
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

  it('works in all 4 languages', async () => {
    for (const lang of ['es', 'en', 'fr', 'pt'] as const) {
      const result = await queryAssistant('dormir', lang);
      expect(result.items.length).toBeGreaterThan(0);
      expect(typeof result.items[0].reason).toBe('string');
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

  it('suggestions do not include already-covered intent', async () => {
    // After asking about food, suggestions should not include food again
    const result = await queryAssistant('restaurante para cenar', 'es');
    const suggestions = result.suggestions;
    expect(suggestions.every((s) => !s.toLowerCase().includes('comer'))).toBe(true);
  });

  it('context from previous turns reduces suggestion overlap', async () => {
    // After sleep + food covered, neither should appear in suggestions
    const result = await queryAssistant('aves', 'es', undefined, {
      previousIntents: ['sleep', 'food'],
    });
    const suggestions = result.suggestions;
    // should not suggest sleep or food (already covered)
    expect(suggestions.every((s) => !s.toLowerCase().includes('dormir'))).toBe(true);
    expect(suggestions.every((s) => !s.toLowerCase().includes('comer'))).toBe(true);
  });
});
