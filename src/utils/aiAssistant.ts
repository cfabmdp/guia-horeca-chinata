import type { AiAssistantItem, AiAssistantResult, AiNavTarget, BlockId, LanguageCode } from '../types/horeca.ts';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
  MUNICIPAL_ACTIVITIES,
  QUE_HACER_COMPANIES,
} from '../data/guideData.ts';
import { DEFAULT_RECOMMENDER_CRITERIA, recommendActivities } from './recommender.ts';
import { buildCatalogContext } from './buildCatalogContext.ts';

// ---------------------------------------------------------------------------
// Valid catalog ID sets (built once)
// ---------------------------------------------------------------------------

const VALID_CATALOG_IDS: ReadonlySet<string> = new Set([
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

// ---------------------------------------------------------------------------
// Navigation target resolution
// ---------------------------------------------------------------------------

const ID_TO_NAV: ReadonlyMap<string, AiNavTarget> = (() => {
  const map = new Map<string, AiNavTarget>();

  for (const item of HOSPITALITY_ITEMS) {
    map.set(item.id, { kind: 'block', blockId: 'donde-comer-y-beber' });
  }
  for (const item of ACCOMMODATION_ITEMS) {
    map.set(item.id, { kind: 'block', blockId: 'donde-dormir' });
  }
  for (const item of QUE_HACER_COMPANIES) {
    const activityId = item.categoryKey === 'centro-hipico' ? 'act-hipica' : 'act-turismo-activo';
    map.set(item.id, { kind: 'activity', activityId });
  }
  for (const activity of MUNICIPAL_ACTIVITIES) {
    map.set(activity.id, { kind: 'activity', activityId: activity.id });
    const subSections: Array<{ key: string; cards?: readonly { id: string }[] }> = [
      { key: `${activity.id}-sub1`, cards: activity.sub1.cards },
      ...(activity.sub2 ? [{ key: `${activity.id}-sub2`, cards: activity.sub2.cards }] : []),
    ];
    for (const { key, cards } of subSections) {
      for (const card of cards ?? []) {
        map.set(card.id, { kind: 'activity', activityId: activity.id, subKey: key });
      }
    }
    for (const card of activity.directCards ?? []) {
      map.set(card.id, { kind: 'activity', activityId: activity.id });
    }
  }

  return map;
})();

export function resolveAiNavTarget(id: string): AiNavTarget {
  return (
    ID_TO_NAV.get(id) ?? { kind: 'block', blockId: 'que-hacer' as BlockId }
  );
}

// ---------------------------------------------------------------------------
// Deterministic fallback
// ---------------------------------------------------------------------------

function deterministicFallback(query: string, language: LanguageCode): AiAssistantResult {
  const q = query.toLowerCase();

  const isSleep = /dormir|hotel|alojamiento|casa rural|camping|carava|sleep|stay|hébergement|logement|hostal|hostel|dormir|nuit/i.test(q);
  const isFood = /comer|cenar|restaurante|bar|caf[eé]|beber|eat|drink|dine|manger|boire|tapas|desayun/i.test(q);
  const isBirds = /aves?|bird|oiseaux?|observac/i.test(q);
  const isHiking = /sender|ruta|caminat|hiking|randonn|percurso/i.test(q);

  let items: AiAssistantItem[] = [];

  if (isSleep) {
    items = ACCOMMODATION_ITEMS.slice(0, 3).map((it) => ({
      id: it.id,
      reason: it.description[language],
    }));
  } else if (isFood) {
    items = HOSPITALITY_ITEMS.filter((it) => it.categoryKey === 'restaurante')
      .slice(0, 2)
      .concat(HOSPITALITY_ITEMS.filter((it) => it.categoryKey === 'bar').slice(0, 1))
      .map((it) => ({ id: it.id, reason: it.description[language] }));
  } else if (isBirds) {
    const avesActivity = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    if (avesActivity) {
      items = [{ id: avesActivity.id, reason: avesActivity.sub1.title[language] }];
    }
  } else if (isHiking) {
    const senderismo = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-senderismo');
    if (senderismo) {
      items = [{ id: senderismo.id, reason: senderismo.sub1.title[language] }];
    }
  }

  if (items.length === 0) {
    // Generic fallback: top recommender results
    items = recommendActivities(DEFAULT_RECOMMENDER_CRITERIA).map((rec) => ({
      id: rec.targetActivityId,
      reason: rec.description[language],
    }));
  }

  return { items, summary: '', isAiFallback: true };
}

// ---------------------------------------------------------------------------
// Main query function
// ---------------------------------------------------------------------------

interface ApiResponseShape {
  items?: unknown;
  summary?: unknown;
  error?: string;
}

export async function queryAssistant(
  query: string,
  language: LanguageCode,
  signal?: AbortSignal,
): Promise<AiAssistantResult> {
  const catalog = buildCatalogContext(language);

  let raw: ApiResponseShape | null = null;

  try {
    const response = await fetch('/.netlify/functions/ai-query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, language, catalog }),
      signal,
    });

    if (!response.ok) {
      return deterministicFallback(query, language);
    }

    raw = (await response.json()) as ApiResponseShape;

    if (raw.error === 'not_configured') {
      return deterministicFallback(query, language);
    }
  } catch {
    return deterministicFallback(query, language);
  }

  // Validate and filter items — discard any id not in the real catalog
  const rawItems = Array.isArray(raw?.items) ? (raw.items as unknown[]) : [];
  const validatedItems: AiAssistantItem[] = rawItems
    .filter(
      (item): item is { id: string; reason: string } =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Record<string, unknown>)['id'] === 'string' &&
        typeof (item as Record<string, unknown>)['reason'] === 'string' &&
        VALID_CATALOG_IDS.has((item as Record<string, unknown>)['id'] as string),
    )
    .map((item) => ({ id: item.id, reason: item.reason }));

  const summary = typeof raw?.summary === 'string' ? raw.summary : '';

  if (validatedItems.length === 0) {
    return deterministicFallback(query, language);
  }

  return { items: validatedItems, summary, isAiFallback: false };
}
