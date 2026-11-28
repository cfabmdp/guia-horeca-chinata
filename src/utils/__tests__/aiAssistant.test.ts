import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { queryAssistant, resolveAiNavTarget } from '../aiAssistant.ts';
import { HOSPITALITY_ITEMS, ACCOMMODATION_ITEMS, MUNICIPAL_ACTIVITIES } from '../../data/guideData.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('resolveAiNavTarget', () => {
  it('resolves a hospitality item to donde-comer-y-beber block', () => {
    const id = HOSPITALITY_ITEMS[0].id;
    const target = resolveAiNavTarget(id);
    expect(target.kind).toBe('block');
    if (target.kind === 'block') {
      expect(target.blockId).toBe('donde-comer-y-beber');
    }
  });

  it('resolves an accommodation item to donde-dormir block', () => {
    const id = ACCOMMODATION_ITEMS[0].id;
    const target = resolveAiNavTarget(id);
    expect(target.kind).toBe('block');
    if (target.kind === 'block') {
      expect(target.blockId).toBe('donde-dormir');
    }
  });

  it('resolves a municipal activity to kind activity', () => {
    const id = MUNICIPAL_ACTIVITIES[0].id;
    const target = resolveAiNavTarget(id);
    expect(target.kind).toBe('activity');
  });

  it('falls back to que-hacer block for unknown ids', () => {
    const target = resolveAiNavTarget('nonexistent-id-xyz');
    expect(target.kind).toBe('block');
    if (target.kind === 'block') {
      expect(target.blockId).toBe('que-hacer');
    }
  });
});

describe('queryAssistant — fallback scenarios', () => {
  it('activates fallback when fetch throws (network error)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    const result = await queryAssistant('dormir en el pueblo', 'es');
    expect(result.isAiFallback).toBe(true);
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('activates fallback when API returns not_configured', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ error: 'not_configured' }),
      }),
    );
    const result = await queryAssistant('comer bien', 'es');
    expect(result.isAiFallback).toBe(true);
  });

  it('activates fallback when HTTP response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );
    const result = await queryAssistant('aves', 'es');
    expect(result.isAiFallback).toBe(true);
  });

  it('discards invalid IDs from AI response and falls back if none remain', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          items: [
            { id: 'made-up-place-1', reason: 'Inventado' },
            { id: 'another-fake-id', reason: 'También inventado' },
          ],
          summary: 'Respuesta con IDs inválidos',
        }),
      }),
    );
    const result = await queryAssistant('cualquier cosa', 'es');
    // All IDs invalid → falls back to deterministic
    expect(result.isAiFallback).toBe(true);
  });

  it('keeps only valid IDs from a mixed AI response', async () => {
    const validId = HOSPITALITY_ITEMS[0].id;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          items: [
            { id: validId, reason: 'Válido' },
            { id: 'fake-id-xyz', reason: 'Inválido' },
          ],
          summary: 'Solo el primero es real',
        }),
      }),
    );
    const result = await queryAssistant('comer', 'es');
    expect(result.isAiFallback).toBe(false);
    expect(result.items.some((it) => it.id === validId)).toBe(true);
    expect(result.items.some((it) => it.id === 'fake-id-xyz')).toBe(false);
  });

  it('returns a well-formed result with summary when API succeeds', async () => {
    const validId = ACCOMMODATION_ITEMS[0].id;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          items: [{ id: validId, reason: 'Buen alojamiento' }],
          summary: 'Opciones de alojamiento disponibles',
        }),
      }),
    );
    const result = await queryAssistant('donde dormir', 'es');
    expect(result.isAiFallback).toBe(false);
    expect(result.summary).toBe('Opciones de alojamiento disponibles');
    expect(result.items[0].id).toBe(validId);
    expect(result.items[0].reason).toBe('Buen alojamiento');
  });
});

describe('queryAssistant — keyword fallback routing', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('sleep keywords return accommodation items', async () => {
    const result = await queryAssistant('dormir cerca del centro', 'es');
    expect(result.isAiFallback).toBe(true);
    const ids = result.items.map((i) => i.id);
    const accommodationIds = new Set(ACCOMMODATION_ITEMS.map((a) => a.id));
    expect(ids.some((id) => accommodationIds.has(id))).toBe(true);
  });

  it('bird keywords return ave activity', async () => {
    const result = await queryAssistant('observación de aves', 'es');
    expect(result.isAiFallback).toBe(true);
    expect(result.items.some((it) => it.id === 'act-aves')).toBe(true);
  });

  it('hiking keywords return senderismo activity', async () => {
    const result = await queryAssistant('rutas de senderismo', 'es');
    expect(result.isAiFallback).toBe(true);
    expect(result.items.some((it) => it.id === 'act-senderismo')).toBe(true);
  });
});
