import type { AiAssistantItem, AiAssistantResult, AiNavTarget, BlockId, LanguageCode } from '../types/horeca.ts';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
  MUNICIPAL_ACTIVITIES,
  QUE_HACER_COMPANIES,
} from '../data/guideData.ts';
import { DEFAULT_RECOMMENDER_CRITERIA, recommendActivities } from './recommender.ts';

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
// Intent detection (multilingual)
// ---------------------------------------------------------------------------

type IntentKey = 'sleep' | 'food' | 'birds' | 'hiking' | 'culture' | 'horses' | 'active' | 'nature';

const INTENT_PATTERNS: Record<IntentKey, RegExp> = {
  sleep: /dormir|hotel|alojamiento|casa.?rural|camping|carava|sleep|stay|hébergement|logement|hostal|hostel|nuit|aloj/i,
  food: /comer|cenar|restaurante|bar\b|caf[eé]|beber|eat|drink|dine|manger|boire|tapas|desayun|almuerz|lunch|dinner|gastronomia|gastronomie|jantar/i,
  birds: /aves?\b|bird|oiseaux?|observac|pájaros?|rapaces|grulla|grues|buitre|cernícalo|cigüeña|águila|grues?/i,
  hiking: /sender|rutas?\b|caminat|hiking|randonn|percurso|camino|trail|excursi/i,
  culture: /patrimoni|cultura|ermita|iglesia|castillo|monument|históric|heritage|church|histoire|capilla|yacimiento|romano|museo|arquitectura|architecture/i,
  horses: /hipic|caball|horse|équit|equit|ecuestre|poni|jinete/i,
  active: /turismo.?activo|aventura|pirag|kayak|canoe|canoë|bici|cicl|cycling|vélo|mountain.?bike|agua\b/i,
  nature: /naturaleza|nature|monfrague|monfragüe|reserva|parque|monte|bosque|campo|outdoors|plein.?air|silvestre/i,
};

function detectIntents(query: string): Set<IntentKey> {
  const found = new Set<IntentKey>();
  for (const [key, pattern] of Object.entries(INTENT_PATTERNS) as [IntentKey, RegExp][]) {
    if (pattern.test(query)) found.add(key);
  }
  return found;
}

// ---------------------------------------------------------------------------
// Token-based text scoring
// ---------------------------------------------------------------------------

const STOPWORDS = new Set([
  'the', 'que', 'con', 'para', 'los', 'las', 'una', 'uno', 'les', 'des', 'sur',
  'dans', 'com', 'uma', 'por', 'del', 'una', 'hay', 'hay', 'hay', 'and', 'for',
  'are', 'est', 'pas', 'par', 'qui', 'mais', 'quel', 'quoi', 'can', 'can',
]);

function queryTokens(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^\w\sáéíóúüñàèìòùâêîôûäëïöü]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function scoreText(tokens: string[], text: string): number {
  if (!tokens.length) return 0;
  const lc = text.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (lc.includes(t)) score += t.length > 4 ? 2 : 1;
  }
  return score;
}

// ---------------------------------------------------------------------------
// Follow-up suggestion prompts per language
// ---------------------------------------------------------------------------

type FollowUpKey = 'askFood' | 'askSleep' | 'askBirds' | 'askHiking' | 'askCulture' | 'askActive' | 'askHorses' | 'askNature';

const FOLLOW_UP_QUERIES: Record<LanguageCode, Record<FollowUpKey, string>> = {
  es: {
    askFood: '¿Dónde comer?',
    askSleep: '¿Dónde dormir?',
    askBirds: 'Avistamiento de aves',
    askHiking: 'Rutas de senderismo',
    askCulture: 'Patrimonio cultural',
    askActive: 'Turismo activo',
    askHorses: 'Rutas a caballo',
    askNature: 'Naturaleza y parques',
  },
  en: {
    askFood: 'Where to eat?',
    askSleep: 'Where to stay?',
    askBirds: 'Birdwatching',
    askHiking: 'Hiking routes',
    askCulture: 'Cultural heritage',
    askActive: 'Active tourism',
    askHorses: 'Horse routes',
    askNature: 'Nature & parks',
  },
  fr: {
    askFood: 'Où manger ?',
    askSleep: 'Où dormir ?',
    askBirds: 'Observation des oiseaux',
    askHiking: 'Randonnées',
    askCulture: 'Patrimoine culturel',
    askActive: 'Tourisme actif',
    askHorses: 'Promenades à cheval',
    askNature: 'Nature et parcs',
  },
  pt: {
    askFood: 'Onde comer?',
    askSleep: 'Onde dormir?',
    askBirds: 'Observação de aves',
    askHiking: 'Rotas de caminhada',
    askCulture: 'Património cultural',
    askActive: 'Turismo ativo',
    askHorses: 'Passeios a cavalo',
    askNature: 'Natureza e parques',
  },
};

function buildSuggestions(intents: Set<IntentKey>, previousIntents: readonly IntentKey[], language: LanguageCode): string[] {
  const fu = FOLLOW_UP_QUERIES[language];
  const covered = new Set([...intents, ...previousIntents]);
  const suggestions: string[] = [];

  if (!covered.has('food')) suggestions.push(fu.askFood);
  if (!covered.has('sleep')) suggestions.push(fu.askSleep);
  if (!covered.has('birds') && !covered.has('nature')) suggestions.push(fu.askBirds);
  if (!covered.has('hiking')) suggestions.push(fu.askHiking);
  if (!covered.has('culture')) suggestions.push(fu.askCulture);
  if (!covered.has('active') && !covered.has('horses')) suggestions.push(fu.askActive);

  return suggestions.slice(0, 3);
}

// ---------------------------------------------------------------------------
// Local search
// ---------------------------------------------------------------------------

function localSearch(query: string, language: LanguageCode, previousIntents: readonly IntentKey[]): AiAssistantResult {
  const rawIntents = detectIntents(query);
  // Merge in previous intents for context-aware follow-ups (but with lower weight)
  const intents = new Set(rawIntents);
  const tokens = queryTokens(query);

  type Candidate = { id: string; reason: string; score: number };
  const candidates: Candidate[] = [];

  // --- Accommodation ---
  if (intents.has('sleep') || intents.has('nature')) {
    for (const item of ACCOMMODATION_ITEMS) {
      let score = intents.has('sleep') ? 10 : 3;
      score += scoreText(tokens, item.name);
      score += scoreText(tokens, item.description[language]);
      candidates.push({ id: item.id, reason: item.description[language], score });
    }
  }

  // --- Food & drink ---
  if (intents.has('food')) {
    for (const item of HOSPITALITY_ITEMS) {
      let score = 10;
      if (item.categoryKey === 'restaurante') score += 2;
      score += scoreText(tokens, item.name);
      score += scoreText(tokens, item.description[language]);
      candidates.push({ id: item.id, reason: item.description[language], score });
    }
  }

  // --- Activity: birds ---
  if (intents.has('birds') || intents.has('nature')) {
    const aves = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    if (aves) {
      const score = intents.has('birds') ? 15 : 4;
      candidates.push({ id: aves.id, reason: aves.sub1.title[language], score });
    }
  }

  // --- Activity: hiking ---
  if (intents.has('hiking') || intents.has('nature')) {
    const senderismo = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-senderismo');
    if (senderismo) {
      const score = intents.has('hiking') ? 15 : 4;
      candidates.push({ id: senderismo.id, reason: senderismo.sub1.title[language], score });
    }
  }

  // --- Activity: culture ---
  if (intents.has('culture')) {
    const patrimonio = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-patrimonio');
    if (patrimonio) {
      candidates.push({ id: patrimonio.id, reason: patrimonio.sub1.title[language], score: 15 });
    }
    const centro = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-centro-visitantes');
    if (centro) {
      candidates.push({ id: centro.id, reason: centro.sub1.title[language], score: 12 });
    }
  }

  // --- Activity: horses ---
  if (intents.has('horses')) {
    for (const company of QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'centro-hipico')) {
      candidates.push({ id: company.id, reason: company.description[language], score: 15 });
    }
  }

  // --- Active / water / cycling ---
  if (intents.has('active')) {
    for (const company of QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'turismo-activo')) {
      let score = 12;
      score += scoreText(tokens, company.name);
      score += scoreText(tokens, company.description[language]);
      candidates.push({ id: company.id, reason: company.description[language], score });
    }
  }

  // --- Text-only match (name / description) for items not yet added ---
  if (tokens.length > 0) {
    const addedIds = new Set(candidates.map((c) => c.id));

    for (const item of [...HOSPITALITY_ITEMS, ...ACCOMMODATION_ITEMS, ...QUE_HACER_COMPANIES]) {
      if (addedIds.has(item.id)) continue;
      const score = scoreText(tokens, item.name) * 3 + scoreText(tokens, item.description[language]);
      if (score > 0) {
        candidates.push({ id: item.id, reason: item.description[language], score });
      }
    }

    for (const activity of MUNICIPAL_ACTIVITIES) {
      if (addedIds.has(activity.id)) continue;
      const score =
        scoreText(tokens, activity.title[language]) * 3 +
        scoreText(tokens, activity.sub1.summary?.[language] ?? '');
      if (score > 0) {
        candidates.push({ id: activity.id, reason: activity.sub1.title[language], score });
      }
    }
  }

  // --- Deduplicate, sort and cap ---
  const seen = new Set<string>();
  const sorted = candidates
    .filter((c) => {
      if (seen.has(c.id) || !VALID_CATALOG_IDS.has(c.id)) return false;
      seen.add(c.id);
      return true;
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  // --- Generic fallback if nothing matched ---
  if (sorted.length === 0) {
    const recs = recommendActivities(DEFAULT_RECOMMENDER_CRITERIA);
    const items: AiAssistantItem[] = recs.map((rec) => ({
      id: rec.targetActivityId,
      reason: rec.description[language],
    }));
    const suggestions = buildSuggestions(intents, previousIntents, language);
    return { items, summary: '', suggestions };
  }

  const items: AiAssistantItem[] = sorted.map(({ id, reason }) => ({ id, reason }));
  const suggestions = buildSuggestions(rawIntents, previousIntents, language);
  return { items, summary: '', suggestions };
}

// ---------------------------------------------------------------------------
// Public API — always local, always free
// ---------------------------------------------------------------------------

export interface AssistantContext {
  readonly previousIntents?: readonly string[];
}

export function queryAssistant(
  query: string,
  language: LanguageCode,
  signal?: AbortSignal,
  context?: AssistantContext,
): Promise<AiAssistantResult> {
  void signal; // AbortSignal accepted for API compatibility; local search is synchronous
  const previousIntents = (context?.previousIntents ?? []) as IntentKey[];
  return Promise.resolve(localSearch(query, language, previousIntents));
}

export { type IntentKey };
export function detectQueryIntents(query: string): readonly IntentKey[] {
  return [...detectIntents(query)];
}
