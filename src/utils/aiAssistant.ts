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
  birds: /aves?\b|bird|oiseaux?|observac|pájaros?|rapaces|grulla|grues|buitre|cernícalo|cigüeña|águila/i,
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
// Follow-up / alternatives detection (multilingual)
// ---------------------------------------------------------------------------

const ALTERNATIVES_PATTERN =
  /otras?.?opci[oó]n|otras?.?opciones|algo.?diferente|alternativ|m[aá]s opciones|otras.?sugerencia|more options?|other options?|something.?else|alternatives?|d.?autres|autres choix|autres options|mais op[çc][oõ]es|outras op[çc][oõ]es|algo.?m[aá]s/i;

// Patterns that signal "continue on the same topic from last turn"
const CONTINUATION_PATTERN =
  /^(y |también |et |and |e |também |tambi[eé]n |\+ |más |more |plus |mais )/i;

// A query is "short" (likely a follow-up) if it has fewer than 3 meaningful tokens
function isShortQuery(tokens: string[]): boolean {
  return tokens.length < 3;
}

// ---------------------------------------------------------------------------
// Token-based text scoring
// ---------------------------------------------------------------------------

const STOPWORDS = new Set([
  'the', 'que', 'con', 'para', 'los', 'las', 'una', 'uno', 'les', 'des', 'sur',
  'dans', 'com', 'uma', 'por', 'del', 'una', 'hay', 'and', 'for',
  'are', 'est', 'pas', 'par', 'qui', 'mais', 'quel', 'quoi', 'can',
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
// Conversational summaries per intent and language
// ---------------------------------------------------------------------------

type SummaryKey = IntentKey | 'fallback' | 'alternatives' | 'continuation';

const SUMMARIES: Record<LanguageCode, Record<SummaryKey, string>> = {
  es: {
    sleep: 'Aquí tienes opciones de alojamiento cerca de Malpartida de Plasencia.',
    food: 'Estos son los mejores lugares para comer y beber en la zona.',
    birds: 'El entorno de Monfragüe es un paraíso para el avistamiento de aves.',
    hiking: 'Rutas de senderismo para disfrutar del paisaje a tu ritmo.',
    culture: 'Lugares con historia y patrimonio en Malpartida de Plasencia.',
    horses: 'Empresas locales para rutas y actividades ecuestres.',
    active: 'Empresas de turismo activo con actividades en plena naturaleza.',
    nature: 'Espacios naturales y actividades al aire libre en la zona.',
    fallback: 'Te propongo estas opciones para empezar a explorar la guía.',
    alternatives: 'Aquí tienes otras opciones diferentes a las anteriores.',
    continuation: 'Siguiendo con tu consulta, aquí tienes más opciones.',
  },
  en: {
    sleep: 'Here are accommodation options near Malpartida de Plasencia.',
    food: 'These are the best places to eat and drink in the area.',
    birds: 'The Monfragüe area is a paradise for birdwatching.',
    hiking: 'Hiking routes to enjoy the landscape at your own pace.',
    culture: 'Places with history and heritage in Malpartida de Plasencia.',
    horses: 'Local companies for equestrian routes and activities.',
    active: 'Active tourism companies with activities in nature.',
    nature: 'Natural spaces and outdoor activities in the area.',
    fallback: 'Here are some options to start exploring the guide.',
    alternatives: 'Here are other options different from the previous ones.',
    continuation: 'Continuing your query, here are more options.',
  },
  fr: {
    sleep: 'Voici des hébergements près de Malpartida de Plasencia.',
    food: 'Les meilleurs endroits pour manger et boire dans la région.',
    birds: "La région de Monfragüe est un paradis pour l'observation des oiseaux.",
    hiking: 'Des randonnées pour profiter du paysage à votre rythme.',
    culture: "Lieux chargés d'histoire et de patrimoine à Malpartida.",
    horses: 'Entreprises locales pour des promenades et activités équestres.',
    active: 'Prestataires de tourisme actif avec des activités en pleine nature.',
    nature: 'Espaces naturels et activités de plein air dans la région.',
    fallback: 'Voici quelques options pour commencer à explorer le guide.',
    alternatives: "Voici d'autres options différentes des précédentes.",
    continuation: "Pour continuer votre recherche, voici d'autres options.",
  },
  pt: {
    sleep: 'Aqui estão opções de alojamento perto de Malpartida de Plasencia.',
    food: 'Os melhores lugares para comer e beber na zona.',
    birds: 'A região de Monfragüe é um paraíso para a observação de aves.',
    hiking: 'Rotas de caminhada para desfrutar da paisagem ao seu ritmo.',
    culture: 'Lugares com história e património em Malpartida de Plasencia.',
    horses: 'Empresas locais para passeios e atividades equestres.',
    active: 'Empresas de turismo ativo com atividades na natureza.',
    nature: 'Espaços naturais e atividades ao ar livre na zona.',
    fallback: 'Aqui estão algumas opções para começar a explorar o guia.',
    alternatives: 'Aqui estão outras opções diferentes das anteriores.',
    continuation: 'A continuar a sua consulta, aqui estão mais opções.',
  },
};

function buildSummary(
  intents: Set<IntentKey>,
  isAlternatives: boolean,
  isContinuation: boolean,
  language: LanguageCode,
  itemCount: number,
): string {
  if (itemCount === 0) return '';
  const s = SUMMARIES[language];
  if (isAlternatives) return s.alternatives;
  if (isContinuation) return s.continuation;
  // Pick the highest-priority intent
  const priority: IntentKey[] = ['birds', 'horses', 'culture', 'hiking', 'active', 'nature', 'food', 'sleep'];
  for (const k of priority) {
    if (intents.has(k)) return s[k];
  }
  return s.fallback;
}

// ---------------------------------------------------------------------------
// Follow-up suggestion prompts per language
// ---------------------------------------------------------------------------

type FollowUpKey = 'askFood' | 'askSleep' | 'askBirds' | 'askHiking' | 'askCulture' | 'askActive' | 'askHorses' | 'askNature' | 'askAlternatives';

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
    askAlternatives: 'Otras opciones',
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
    askAlternatives: 'Other options',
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
    askAlternatives: 'Autres options',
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
    askAlternatives: 'Outras opções',
  },
};

function buildSuggestions(
  intents: Set<IntentKey>,
  allCoveredIntents: readonly IntentKey[],
  hasMoreResults: boolean,
  language: LanguageCode,
): string[] {
  const fu = FOLLOW_UP_QUERIES[language];
  const covered = new Set([...intents, ...allCoveredIntents]);
  const suggestions: string[] = [];

  // Offer "other options" if there might be more within the same intent and results were returned
  if (hasMoreResults && intents.size > 0) suggestions.push(fu.askAlternatives);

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

function localSearch(
  query: string,
  language: LanguageCode,
  previousIntents: readonly IntentKey[],
  lastRecommendedIds: readonly string[],
  lastMainIntent: IntentKey | null,
): AiAssistantResult {
  const rawIntents = detectIntents(query);
  const tokens = queryTokens(query);
  const isAlternatives = ALTERNATIVES_PATTERN.test(query);
  const isContinuation = CONTINUATION_PATTERN.test(query);
  const isShort = isShortQuery(tokens);
  const excludedIds = new Set(isAlternatives ? lastRecommendedIds : []);

  // If this looks like a follow-up with no new intents, inherit the last intent
  const effectiveIntents = new Set(rawIntents);
  if (rawIntents.size === 0 && (isShort || isContinuation || isAlternatives) && lastMainIntent) {
    effectiveIntents.add(lastMainIntent);
  }

  type Candidate = { id: string; reason: string; score: number };
  const candidates: Candidate[] = [];

  // --- Accommodation ---
  if (effectiveIntents.has('sleep') || effectiveIntents.has('nature')) {
    for (const item of ACCOMMODATION_ITEMS) {
      let score = effectiveIntents.has('sleep') ? 10 : 3;
      score += scoreText(tokens, item.name);
      score += scoreText(tokens, item.description[language]);
      if (excludedIds.has(item.id)) score -= 20; // demote previously shown
      candidates.push({ id: item.id, reason: item.description[language], score });
    }
  }

  // --- Food & drink ---
  if (effectiveIntents.has('food')) {
    for (const item of HOSPITALITY_ITEMS) {
      let score = 10;
      if (item.categoryKey === 'restaurante') score += 2;
      score += scoreText(tokens, item.name);
      score += scoreText(tokens, item.description[language]);
      if (excludedIds.has(item.id)) score -= 20;
      candidates.push({ id: item.id, reason: item.description[language], score });
    }
  }

  // --- Activity: birds ---
  if (effectiveIntents.has('birds') || effectiveIntents.has('nature')) {
    const aves = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    if (aves) {
      let score = effectiveIntents.has('birds') ? 15 : 4;
      if (excludedIds.has(aves.id)) score -= 20;
      candidates.push({ id: aves.id, reason: aves.sub1.title[language], score });
    }
  }

  // --- Activity: hiking ---
  if (effectiveIntents.has('hiking') || effectiveIntents.has('nature')) {
    const senderismo = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-senderismo');
    if (senderismo) {
      let score = effectiveIntents.has('hiking') ? 15 : 4;
      if (excludedIds.has(senderismo.id)) score -= 20;
      candidates.push({ id: senderismo.id, reason: senderismo.sub1.title[language], score });
    }
  }

  // --- Activity: culture ---
  if (effectiveIntents.has('culture')) {
    const patrimonio = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-patrimonio');
    if (patrimonio) {
      let score = 15;
      if (excludedIds.has(patrimonio.id)) score -= 20;
      candidates.push({ id: patrimonio.id, reason: patrimonio.sub1.title[language], score });
    }
    const centro = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-centro-visitantes');
    if (centro) {
      let score = 12;
      if (excludedIds.has(centro.id)) score -= 20;
      candidates.push({ id: centro.id, reason: centro.sub1.title[language], score });
    }
  }

  // --- Activity: horses ---
  if (effectiveIntents.has('horses')) {
    for (const company of QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'centro-hipico')) {
      let score = 15;
      if (excludedIds.has(company.id)) score -= 20;
      candidates.push({ id: company.id, reason: company.description[language], score });
    }
  }

  // --- Active / water / cycling ---
  if (effectiveIntents.has('active')) {
    for (const company of QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'turismo-activo')) {
      let score = 12;
      score += scoreText(tokens, company.name);
      score += scoreText(tokens, company.description[language]);
      if (excludedIds.has(company.id)) score -= 20;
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

  // --- Deduplicate, validate, sort and cap ---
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
    const summary = buildSummary(effectiveIntents, false, false, language, items.length);
    const suggestions = buildSuggestions(effectiveIntents, previousIntents, false, language);
    return { items, summary, suggestions };
  }

  const items: AiAssistantItem[] = sorted.map(({ id, reason }) => ({ id, reason }));
  const summary = buildSummary(rawIntents, isAlternatives, isContinuation && rawIntents.size === 0, language, items.length);
  const suggestions = buildSuggestions(rawIntents.size > 0 ? rawIntents : effectiveIntents, previousIntents, items.length >= 5, language);
  return { items, summary, suggestions };
}

// ---------------------------------------------------------------------------
// Public API — always local, always free
// ---------------------------------------------------------------------------

export interface AssistantContext {
  readonly previousIntents?: readonly string[];
  readonly lastRecommendedIds?: readonly string[];
  readonly lastMainIntent?: string | null;
}

export function queryAssistant(
  query: string,
  language: LanguageCode,
  signal?: AbortSignal,
  context?: AssistantContext,
): Promise<AiAssistantResult> {
  void signal; // AbortSignal accepted for API compatibility; local search is synchronous
  const previousIntents = (context?.previousIntents ?? []) as IntentKey[];
  const lastRecommendedIds = context?.lastRecommendedIds ?? [];
  const lastMainIntent = (context?.lastMainIntent ?? null) as IntentKey | null;
  return Promise.resolve(localSearch(query, language, previousIntents, lastRecommendedIds, lastMainIntent));
}

export { type IntentKey };
export function detectQueryIntents(query: string): readonly IntentKey[] {
  return [...detectIntents(query)];
}

// Returns the dominant intent from a set (for storing as lastMainIntent)
export function getPrimaryIntent(intents: readonly string[]): string | null {
  const priority: IntentKey[] = ['birds', 'horses', 'culture', 'hiking', 'active', 'nature', 'food', 'sleep'];
  for (const k of priority) {
    if (intents.includes(k)) return k;
  }
  return null;
}
