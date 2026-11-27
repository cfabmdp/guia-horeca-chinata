import type {
  BlockId,
  DurationOption,
  GuideItem,
  WeatherSuitability,
} from '../types/horeca.ts';

export interface RecommenderCriteria {
  readonly blockId: BlockId | 'all';
  readonly duration: DurationOption | 'all';
  readonly weatherPreference: WeatherSuitability | 'all';
}

export interface RecommenderResult {
  readonly items: readonly GuideItem[];
  readonly isExactMatch: boolean;
}

export const DEFAULT_RECOMMENDER_CRITERIA: RecommenderCriteria = {
  blockId: 'all',
  duration: 'all',
  weatherPreference: 'all',
};

function matchesWeather(item: GuideItem, preference: WeatherSuitability | 'all'): boolean {
  if (preference === 'all' || preference === 'cualquiera') return true;
  return item.weatherSuitability === preference || item.weatherSuitability === 'cualquiera';
}

export function recommendItems(
  allItems: readonly GuideItem[],
  criteria: RecommenderCriteria
): RecommenderResult {
  const exactMatches = allItems.filter((item) => {
    const blockMatch = criteria.blockId === 'all' || item.blockId === criteria.blockId;
    const durationMatch = criteria.duration === 'all' || item.duration === criteria.duration;
    const weatherMatch = matchesWeather(item, criteria.weatherPreference);
    return blockMatch && durationMatch && weatherMatch;
  });

  if (exactMatches.length > 0) {
    return {
      items: exactMatches.slice(0, 4),
      isExactMatch: true,
    };
  }

  const scoredFallback = allItems
    .map((item) => {
      let score = 0;
      if (criteria.blockId !== 'all' && item.blockId === criteria.blockId) score += 2;
      if (criteria.duration !== 'all' && item.duration === criteria.duration) score += 1;
      if (matchesWeather(item, criteria.weatherPreference)) score += 1;
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.item);

  return {
    items: scoredFallback,
    isExactMatch: false,
  };
}
