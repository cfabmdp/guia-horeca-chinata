import Fuse from 'fuse.js';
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
  return ID_TO_NAV.get(id) ?? { kind: 'block', blockId: 'que-hacer' as BlockId };
}

// ---------------------------------------------------------------------------
// Text normalization (strip diacritics + lowercase)
// ---------------------------------------------------------------------------

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

// ---------------------------------------------------------------------------
// Intent detection (normalized, with word-boundary guards)
// ---------------------------------------------------------------------------

type IntentKey =
  | 'greeting'
  | 'plan'
  | 'sleep'
  | 'food'
  | 'birds'
  | 'hiking'
  | 'culture'
  | 'horses'
  | 'active'
  | 'nature'
  | 'family'
  | 'calm';

// All patterns operate on the normalized (no-accent, lowercase) query
const INTENT_PATTERNS: Record<IntentKey, RegExp> = {
  // Greetings — anchored at the start to avoid false positives inside longer phrases
  greeting: /^(hola|buenas?|buenos|hello|hi\b|bonjour|salut\b|ola\b|ciao|bom\s*dia|boa\s*tarde|good\s*(morn|after|even)|hey\b)/,

  // Temporal plans — explicit "what to do" / time markers with word boundaries
  plan: /\bque\s*(hacer|puedo\s*hacer|puedo\s*visitar|visitar|ver)\b|\bque\s*se\s*puede\b|\bhoy\b|\bmanana\b|\besta\s*tarde\b|\bfin\s*de\s*semana\b|\bweekend\b|\baujourd\b|\bdemain\b|\bapres.?midi\b|\bthis\s*(afternoon|morning|weekend|evening)\b|\btonight\b|\bthis\s*week\b|\besta\s*semana\b/,

  // Accommodation — word boundaries to avoid "hostal" inside other words etc.
  sleep: /\bdormir\b|\bhotel\b|\balaojamiento\b|alojamiento\b|casa\s*rural|camping\b|caravana?\b|\bsleep\b|\bstay\b|\bhebergement\b|logement\b|\bhostal\b|\bhostel\b|\bnuit\b/,

  // Food — word boundaries to prevent short fragments firing
  food: /\bcomer\b|\bcenar\b|\bdesayunar?\b|\btapear\b|\btapas\b|\brestaurante\b|\bcafe\b|\bbeber\b|\beat\b|\bdrink\b|\bdine\b|\bdiner\b|\bmanger\b|\bboire\b|\balmuerzo?\b|\blunch\b|\bdinner\b|gastronomia|gastronomie|\bjantar\b/,

  // Birds — longer keywords; "bar" should NOT trigger birds, etc.
  birds: /\baves\b|\bbird(s|ing)?\b|\boiseaux?\b|\bobservacion\b|\bpajaros?\b|\brapaces\b|\bgrullas?\b|\bgrues?\b|\bbuitre\b|\bcernicalo\b|\bciguena\b|\baguila\b/,

  // Hiking / walking routes — includes "pasear" / "paseo" with boundary
  hiking: /senderismo\b|sender(o|a)?\b|\brutas?\b|\bcaminar\b|\bcaminata\b|hiking\b|randonn|\bpercurso\b|\bcamino\b|\btrail\b|\bexcursi|\bpasear\b|\bpaseo\b/,

  // Culture — broad but bounded
  culture: /patrimoni|cultur[ao]?\b|histori[ao]?\b|\bermita\b|\biglesia\b|\bcastillo\b|monument|\bheritage\b|\bchurch\b|histoire\b|\bcapilla\b|\byacimiento\b|romano\b|\bmuseo\b|arquitectura|architecture|centro\s*de?\s*visitantes?/,

  // Equestrian
  horses: /hipic[ao]?\b|\bcaball(o|ar)?\b|\bhorse(s|back)?\b|\bequit|\becutestre\b|\bponi\b|\bjinete\b/,

  // Active tourism / water / cycling
  active: /turismo\s*activo|aventura\b|\bpiragua?\b|\bkayak\b|\bcanoe(s|ing)?\b|\bbici\b|\bcicl|\bcycling\b|\bvelo\b|mountain\s*bike|\bagua\b/,

  // Nature / parks
  nature: /naturaleza\b|nature\b|monfrague\b|\breserva\b|\bparque\b|\bmonte\b|\bbosque\b|\bcampo\b|\boutdoors\b|plein\s*air|silvestre\b/,

  // Family / kids
  family: /\bfamilia\b|\bninos?\b|\bnenes?\b|\benfants?\b|\bchildren\b|\bkids?\b|\bfamille\b|\bfamiliar\b|\binfants?\b|\bfamily\b/,

  // Calm / relaxed / easy pace
  calm: /\btranquilo\b|\brelajad[ao]\b|\bpaseo\b|\bslow\b|\bcalme\b|\bdescansar\b|\bsuave\b|\bgentle\b|\brelax(e|ar)?\b|\bdesconect/,
};

function detectIntents(query: string): Set<IntentKey> {
  const q = normalizeText(query);
  const found = new Set<IntentKey>();
  for (const [key, pattern] of Object.entries(INTENT_PATTERNS) as [IntentKey, RegExp][]) {
    if (pattern.test(q)) found.add(key);
  }
  return found;
}

// ---------------------------------------------------------------------------
// Follow-up / alternatives detection (normalized)
// ---------------------------------------------------------------------------

const ALTERNATIVES_PATTERN =
  /otras?\s*opciones?|algo\s*(diferente|distinto|mas)|alternativ|mas\s*opciones?|otras?\s*sugerencia|more\s*options?|other\s*options?|something\s*else|alternatives?|d.?autres\b|autres\s*(choix|options?)|mais\s*op[cç][oõ]es|outras\s*op[cç][oõ]es|algo\s*mas\b/;

const CONTINUATION_PATTERN =
  /^(y\s+|tambien\s+|et\s+|and\s+|e\s+|tambem\s+|\+\s*|mas\s+|more\s+|plus\s+|mais\s+|aussi\b)/;

function isShortQuery(tokens: string[]): boolean {
  return tokens.length < 3;
}

// ---------------------------------------------------------------------------
// Token-based text scoring (normalized)
// ---------------------------------------------------------------------------

const STOPWORDS = new Set([
  'the', 'que', 'con', 'para', 'los', 'las', 'una', 'uno', 'les', 'des', 'sur',
  'dans', 'com', 'uma', 'por', 'del', 'hay', 'and', 'for', 'are', 'est',
  'pas', 'par', 'qui', 'mais', 'quel', 'quoi', 'can',
]);

function queryTokens(query: string): string[] {
  return normalizeText(query)
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function scoreText(tokens: string[], text: string): number {
  if (!tokens.length) return 0;
  const lc = normalizeText(text);
  let score = 0;
  for (const t of tokens) {
    if (lc.includes(t)) score += t.length > 4 ? 2 : 1;
  }
  return score;
}

// ---------------------------------------------------------------------------
// Conversational summaries (es / en / fr / pt)
// ---------------------------------------------------------------------------

type SummaryKey =
  | IntentKey
  | 'fallback'
  | 'alternatives'
  | 'continuation';

const SUMMARIES: Record<LanguageCode, Record<SummaryKey, string>> = {
  es: {
    greeting: '¡Hola! Aquí tienes lo más destacado de Malpartida de Plasencia.',
    plan: 'Algunas ideas para disfrutar hoy de la zona.',
    sleep: 'Opciones de alojamiento cerca de Malpartida de Plasencia.',
    food: 'Los mejores lugares para comer y beber en la zona.',
    birds: 'El entorno de Monfragüe es un paraíso para ver aves.',
    hiking: 'Rutas de senderismo para disfrutar del paisaje a tu ritmo.',
    culture: 'Lugares con historia y patrimonio en Malpartida de Plasencia.',
    horses: 'Empresas locales para rutas y actividades a caballo.',
    active: 'Actividades de turismo activo en plena naturaleza.',
    nature: 'Espacios naturales y actividades al aire libre.',
    family: 'Opciones para toda la familia en la zona.',
    calm: 'Propuestas tranquilas para disfrutar sin prisas.',
    fallback: 'Te propongo estas opciones para explorar la guía.',
    alternatives: 'Aquí tienes otras opciones, distintas a las anteriores.',
    continuation: 'Siguiendo con tu consulta, aquí tienes más.',
  },
  en: {
    greeting: 'Hello! Here are the highlights of Malpartida de Plasencia.',
    plan: 'Some ideas to enjoy the area today.',
    sleep: 'Accommodation options near Malpartida de Plasencia.',
    food: 'The best places to eat and drink in the area.',
    birds: 'The Monfragüe area is a paradise for birdwatching.',
    hiking: 'Hiking routes to enjoy the landscape at your own pace.',
    culture: 'Places with history and heritage in Malpartida de Plasencia.',
    horses: 'Local companies for equestrian routes and activities.',
    active: 'Active tourism activities in the heart of nature.',
    nature: 'Natural spaces and outdoor activities in the area.',
    family: 'Family-friendly options in the area.',
    calm: 'Relaxed proposals to enjoy without rushing.',
    fallback: 'Here are some options to explore the guide.',
    alternatives: 'Here are other options, different from the previous ones.',
    continuation: 'Continuing your query, here are more options.',
  },
  fr: {
    greeting: 'Bonjour ! Voici les points forts de Malpartida de Plasencia.',
    plan: "Quelques idées pour profiter de la région aujourd'hui.",
    sleep: 'Hébergements près de Malpartida de Plasencia.',
    food: 'Les meilleurs endroits pour manger et boire dans la région.',
    birds: "La région de Monfragüe est un paradis pour l'observation des oiseaux.",
    hiking: 'Des randonnées pour profiter du paysage à votre rythme.',
    culture: "Lieux chargés d'histoire et de patrimoine à Malpartida.",
    horses: 'Entreprises locales pour des promenades et activités équestres.',
    active: 'Activités de tourisme actif en pleine nature.',
    nature: 'Espaces naturels et activités de plein air dans la région.',
    family: 'Options pour toute la famille dans la région.',
    calm: 'Des propositions tranquilles pour profiter sans se presser.',
    fallback: 'Voici quelques options pour explorer le guide.',
    alternatives: "Voici d'autres options, différentes des précédentes.",
    continuation: 'Pour continuer votre recherche, voici la suite.',
  },
  pt: {
    greeting: 'Olá! Aqui estão os destaques de Malpartida de Plasencia.',
    plan: 'Algumas ideias para aproveitar a zona hoje.',
    sleep: 'Alojamentos perto de Malpartida de Plasencia.',
    food: 'Os melhores lugares para comer e beber na zona.',
    birds: 'A região de Monfragüe é um paraíso para a observação de aves.',
    hiking: 'Rotas de caminhada para desfrutar da paisagem ao seu ritmo.',
    culture: 'Lugares com história e património em Malpartida de Plasencia.',
    horses: 'Empresas locais para passeios e atividades equestres.',
    active: 'Atividades de turismo ativo em plena natureza.',
    nature: 'Espaços naturais e atividades ao ar livre na zona.',
    family: 'Opções para toda a família na zona.',
    calm: 'Propostas tranquilas para desfrutar sem pressa.',
    fallback: 'Aqui estão algumas opções para explorar o guia.',
    alternatives: 'Aqui estão outras opções, diferentes das anteriores.',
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
  const priority: IntentKey[] = [
    'greeting', 'plan', 'birds', 'horses', 'culture', 'hiking',
    'active', 'nature', 'family', 'calm', 'food', 'sleep',
  ];
  for (const k of priority) {
    if (intents.has(k)) return s[k];
  }
  return s.fallback;
}

// ---------------------------------------------------------------------------
// Follow-up suggestion prompts per language
// ---------------------------------------------------------------------------

type FollowUpKey =
  | 'askFood' | 'askSleep' | 'askBirds' | 'askHiking' | 'askCulture'
  | 'askActive' | 'askHorses' | 'askNature' | 'askAlternatives' | 'askFamily';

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
    askFamily: 'Planes en familia',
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
    askFamily: 'Family activities',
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
    askFamily: 'Activités en famille',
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
    askFamily: 'Atividades em família',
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

  if (hasMoreResults && intents.size > 0 && !intents.has('greeting') && !intents.has('plan')) {
    suggestions.push(fu.askAlternatives);
  }
  if (!covered.has('food')) suggestions.push(fu.askFood);
  if (!covered.has('sleep')) suggestions.push(fu.askSleep);
  if (!covered.has('birds') && !covered.has('nature')) suggestions.push(fu.askBirds);
  if (!covered.has('hiking')) suggestions.push(fu.askHiking);
  if (!covered.has('culture')) suggestions.push(fu.askCulture);
  if (!covered.has('active') && !covered.has('horses')) suggestions.push(fu.askActive);
  if (!covered.has('family')) suggestions.push(fu.askFamily);

  return suggestions.slice(0, 3);
}

// ---------------------------------------------------------------------------
// Fuse.js corpus and index (lazy, cached per language)
// ---------------------------------------------------------------------------

interface FuseEntry {
  id: string;
  text: string;
}

function buildFuseEntries(language: LanguageCode): FuseEntry[] {
  const entries: FuseEntry[] = [];
  for (const item of HOSPITALITY_ITEMS) {
    entries.push({
      id: item.id,
      text: [
        item.name,
        item.categoryLabel[language],
        item.description[language],
        item.zone?.[language] ?? '',
        item.highlights?.[language] ?? '',
        item.address ?? '',
      ]
        .filter(Boolean)
        .join(' '),
    });
  }
  for (const item of ACCOMMODATION_ITEMS) {
    entries.push({
      id: item.id,
      text: [
        item.name,
        item.categoryLabel[language],
        item.description[language],
        item.zone?.[language] ?? '',
        item.highlights?.[language] ?? '',
        item.address ?? '',
      ]
        .filter(Boolean)
        .join(' '),
    });
  }
  for (const item of QUE_HACER_COMPANIES) {
    entries.push({
      id: item.id,
      text: [
        item.name,
        item.categoryLabel[language],
        item.description[language],
        item.zone?.[language] ?? '',
        item.highlights?.[language] ?? '',
        item.address ?? '',
      ]
        .filter(Boolean)
        .join(' '),
    });
  }
  for (const activity of MUNICIPAL_ACTIVITIES) {
    const summary = activity.sub1.summary?.[language] ?? '';
    entries.push({
      id: activity.id,
      text: [activity.title[language], activity.sub1.title[language], summary]
        .filter(Boolean)
        .join(' '),
    });
  }
  return entries;
}

const fuseCache = new Map<LanguageCode, Fuse<FuseEntry>>();

function getFuse(language: LanguageCode): Fuse<FuseEntry> {
  if (!fuseCache.has(language)) {
    fuseCache.set(
      language,
      new Fuse(buildFuseEntries(language), {
        keys: ['text'],
        threshold: 0.38,
        includeScore: true,
        minMatchCharLength: 4,
        ignoreLocation: true,
      }),
    );
  }
  return fuseCache.get(language)!;
}

// Run fuzzy search and return id→score map (score is Fuse distance, lower=better).
// Guard: only run if the longest token is >= 4 chars (avoids short nonsense triggering matches).
function fuzeScore(query: string, language: LanguageCode): Map<string, number> {
  const longestToken = query
    .split(/\s+/)
    .reduce((max, t) => (t.length > max ? t.length : max), 0);
  if (longestToken < 4) return new Map();
  const results = getFuse(language).search(query);
  const map = new Map<string, number>();
  for (const r of results) {
    // Convert Fuse score (0=perfect, 1=worst) to a positive bonus (max 8)
    map.set(r.item.id, Math.round((1 - (r.score ?? 1)) * 8));
  }
  return map;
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
  seenIds: readonly string[],
): AiAssistantResult {
  const rawIntents = detectIntents(query);
  const tokens = queryTokens(query);
  const isAlternatives = ALTERNATIVES_PATTERN.test(normalizeText(query));
  const isContinuation = CONTINUATION_PATTERN.test(normalizeText(query));
  const isShort = isShortQuery(tokens);

  // For alternatives: penalize ALL seen IDs + last-turn IDs together.
  // For continuations: only penalize last-turn IDs lightly.
  const heavyExclude = new Set(
    isAlternatives ? [...seenIds, ...lastRecommendedIds] : [],
  );
  const lightExclude = new Set(isAlternatives ? [] : lastRecommendedIds);

  // Inherit last intent if no new intents detected and query looks like a follow-up
  const effectiveIntents = new Set(rawIntents);
  if (
    rawIntents.size === 0 &&
    (isShort || isContinuation || isAlternatives) &&
    lastMainIntent
  ) {
    effectiveIntents.add(lastMainIntent);
  }

  type Candidate = { id: string; reason: string; score: number };
  const candidates: Candidate[] = [];

  function penalize(id: string, base: number): number {
    if (heavyExclude.has(id)) return base - 30;
    if (lightExclude.has(id)) return base - 20;
    return base;
  }

  // --- Greeting / plan: mixed highlights ---
  if (effectiveIntents.has('greeting') || effectiveIntents.has('plan')) {
    const aves = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    if (aves) candidates.push({ id: aves.id, reason: aves.sub1.title[language], score: penalize(aves.id, 12) });
    const sender = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-senderismo');
    if (sender) candidates.push({ id: sender.id, reason: sender.sub1.title[language], score: penalize(sender.id, 11) });
    const centro = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-centro-visitantes');
    if (centro) candidates.push({ id: centro.id, reason: centro.sub1.title[language], score: penalize(centro.id, 10) });
    // Add one restaurant and one accommodation
    if (HOSPITALITY_ITEMS.length > 0) {
      const h = HOSPITALITY_ITEMS[0];
      candidates.push({ id: h.id, reason: h.description[language], score: penalize(h.id, 8) });
    }
    if (ACCOMMODATION_ITEMS.length > 0) {
      const a = ACCOMMODATION_ITEMS[0];
      candidates.push({ id: a.id, reason: a.description[language], score: penalize(a.id, 7) });
    }
  }

  // --- Accommodation ---
  if (effectiveIntents.has('sleep') || effectiveIntents.has('nature') || effectiveIntents.has('calm')) {
    for (const item of ACCOMMODATION_ITEMS) {
      let score = effectiveIntents.has('sleep') ? 10 : 3;
      score += scoreText(tokens, item.name);
      score += scoreText(tokens, item.description[language]);
      candidates.push({ id: item.id, reason: item.description[language], score: penalize(item.id, score) });
    }
  }

  // --- Food & drink ---
  if (effectiveIntents.has('food')) {
    for (const item of HOSPITALITY_ITEMS) {
      let score = 10;
      if (item.categoryKey === 'restaurante') score += 2;
      score += scoreText(tokens, item.name);
      score += scoreText(tokens, item.description[language]);
      candidates.push({ id: item.id, reason: item.description[language], score: penalize(item.id, score) });
    }
  }

  // --- Birds ---
  if (effectiveIntents.has('birds') || effectiveIntents.has('nature') || effectiveIntents.has('plan')) {
    const aves = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    if (aves && !effectiveIntents.has('greeting') && !effectiveIntents.has('plan')) {
      const base = effectiveIntents.has('birds') ? 15 : 4;
      candidates.push({ id: aves.id, reason: aves.sub1.title[language], score: penalize(aves.id, base) });
    }
  }

  // --- Hiking ---
  if (
    effectiveIntents.has('hiking') ||
    effectiveIntents.has('nature') ||
    effectiveIntents.has('calm') ||
    effectiveIntents.has('family')
  ) {
    const sender = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-senderismo');
    if (sender && !effectiveIntents.has('greeting') && !effectiveIntents.has('plan')) {
      const base = effectiveIntents.has('hiking') ? 15 : 4;
      candidates.push({ id: sender.id, reason: sender.sub1.title[language], score: penalize(sender.id, base) });
    }
  }

  // --- Culture ---
  if (effectiveIntents.has('culture') || effectiveIntents.has('family')) {
    const patrimonio = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-patrimonio');
    if (patrimonio) {
      candidates.push({ id: patrimonio.id, reason: patrimonio.sub1.title[language], score: penalize(patrimonio.id, 15) });
    }
    const centro = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-centro-visitantes');
    if (centro && !effectiveIntents.has('greeting') && !effectiveIntents.has('plan')) {
      candidates.push({ id: centro.id, reason: centro.sub1.title[language], score: penalize(centro.id, 12) });
    }
  }

  // --- Horses ---
  if (effectiveIntents.has('horses')) {
    for (const c of QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'centro-hipico')) {
      candidates.push({ id: c.id, reason: c.description[language], score: penalize(c.id, 15) });
    }
  }

  // --- Active tourism ---
  if (effectiveIntents.has('active') || effectiveIntents.has('family')) {
    for (const c of QUE_HACER_COMPANIES.filter((c) => c.categoryKey === 'turismo-activo')) {
      let score = 12;
      score += scoreText(tokens, c.name);
      score += scoreText(tokens, c.description[language]);
      candidates.push({ id: c.id, reason: c.description[language], score: penalize(c.id, score) });
    }
  }

  // --- Text-only match + Fuse fuzzy search (no intent matched yet) ---
  if (tokens.length > 0 && !effectiveIntents.has('greeting') && !effectiveIntents.has('plan')) {
    const addedIds = new Set(candidates.map((c) => c.id));
    const fuzzy = fuzeScore(query, language);

    for (const item of [...HOSPITALITY_ITEMS, ...ACCOMMODATION_ITEMS, ...QUE_HACER_COMPANIES]) {
      if (addedIds.has(item.id)) continue;
      const textScore = scoreText(tokens, item.name) * 3 + scoreText(tokens, item.description[language]);
      const fuseBonus = fuzzy.get(item.id) ?? 0;
      const score = textScore + fuseBonus;
      if (score > 0) {
        candidates.push({ id: item.id, reason: item.description[language], score: penalize(item.id, score) });
      }
    }

    for (const activity of MUNICIPAL_ACTIVITIES) {
      if (addedIds.has(activity.id)) continue;
      const textScore =
        scoreText(tokens, activity.title[language]) * 3 +
        scoreText(tokens, activity.sub1.summary?.[language] ?? '');
      const fuseBonus = fuzzy.get(activity.id) ?? 0;
      const score = textScore + fuseBonus;
      if (score > 0) {
        candidates.push({ id: activity.id, reason: activity.sub1.title[language], score: penalize(activity.id, score) });
      }
    }

    // Fuse-only: items surfaced by fuzzy but not by exact token matching
    for (const [id, fuseBonus] of fuzzy.entries()) {
      if (addedIds.has(id)) continue;
      if (candidates.some((c) => c.id === id)) continue;
      if (!VALID_CATALOG_IDS.has(id)) continue;
      const allItems = [...HOSPITALITY_ITEMS, ...ACCOMMODATION_ITEMS, ...QUE_HACER_COMPANIES];
      const item = allItems.find((i) => i.id === id);
      if (item) {
        candidates.push({ id, reason: item.description[language], score: penalize(id, fuseBonus) });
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

  // --- Generic fallback ---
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
  const summary = buildSummary(
    rawIntents,
    isAlternatives,
    isContinuation && rawIntents.size === 0,
    language,
    items.length,
  );
  const usedIntents = rawIntents.size > 0 ? rawIntents : effectiveIntents;
  const suggestions = buildSuggestions(usedIntents, previousIntents, items.length >= 5, language);
  return { items, summary, suggestions };
}

// ---------------------------------------------------------------------------
// Public API — always local, always free
// ---------------------------------------------------------------------------

export interface AssistantContext {
  readonly previousIntents?: readonly string[];
  readonly lastRecommendedIds?: readonly string[];
  readonly lastMainIntent?: string | null;
  readonly seenIds?: readonly string[];
}

export function queryAssistant(
  query: string,
  language: LanguageCode,
  signal?: AbortSignal,
  context?: AssistantContext,
): Promise<AiAssistantResult> {
  void signal;
  const previousIntents = (context?.previousIntents ?? []) as IntentKey[];
  const lastRecommendedIds = context?.lastRecommendedIds ?? [];
  const lastMainIntent = (context?.lastMainIntent ?? null) as IntentKey | null;
  const seenIds = context?.seenIds ?? [];
  return Promise.resolve(
    localSearch(query, language, previousIntents, lastRecommendedIds, lastMainIntent, seenIds),
  );
}

export { type IntentKey };

export function detectQueryIntents(query: string): readonly IntentKey[] {
  return [...detectIntents(query)];
}

export function getPrimaryIntent(intents: readonly string[]): string | null {
  const priority: IntentKey[] = [
    'birds', 'horses', 'culture', 'hiking', 'active', 'nature',
    'family', 'calm', 'food', 'sleep', 'plan', 'greeting',
  ];
  for (const k of priority) {
    if (intents.includes(k)) return k;
  }
  return null;
}
