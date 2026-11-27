import { useMemo, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type {
  BlockDefinition,
  BlockId,
  DurationOption,
  GuideItem,
  LanguageCode,
  WeatherSuitability,
} from '../types/horeca.ts';
import {
  DEFAULT_RECOMMENDER_CRITERIA,
  recommendItems,
  type RecommenderCriteria,
} from '../utils/recommender.ts';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';

interface RecommenderProps {
  readonly items: readonly GuideItem[];
  readonly blocks: readonly BlockDefinition[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
}

export function Recommender({
  items,
  blocks,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
}: RecommenderProps) {
  const [criteria, setCriteria] = useState<RecommenderCriteria>(DEFAULT_RECOMMENDER_CRITERIA);

  const result = useMemo(() => recommendItems(items, criteria), [items, criteria]);

  return (
    <section
      id="recommender"
      aria-labelledby="recommender-heading"
      className="mx-auto max-w-4xl rounded-[20px] border border-stone-200 bg-white p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="recommender-heading" className="text-xl font-bold text-[#2e5c3d] sm:text-2xl">
            {copy.recommenderTitle}
          </h2>
          <p className="mt-1 text-sm text-stone-600">{copy.recommenderSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setCriteria(DEFAULT_RECOMMENDER_CRITERIA)}
          className="self-start rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
        >
          {copy.recommenderReset}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-700">
          <span>{copy.recommenderBlockLabel}</span>
          <select
            value={criteria.blockId}
            onChange={(event) =>
              setCriteria((prev) => ({
                ...prev,
                blockId: event.target.value as BlockId | 'all',
              }))
            }
            className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900 focus:border-[#2e5c3d] focus:outline-none"
          >
            <option value="all">{copy.recommenderAllBlocksOption}</option>
            {blocks.map((block) => (
              <option key={block.id} value={block.id}>
                {block.title[language]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-700">
          <span>{copy.recommenderDurationLabel}</span>
          <select
            value={criteria.duration}
            onChange={(event) =>
              setCriteria((prev) => ({
                ...prev,
                duration: event.target.value as DurationOption | 'all',
              }))
            }
            className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900 focus:border-[#2e5c3d] focus:outline-none"
          >
            <option value="all">{copy.recommenderAnyDurationOption}</option>
            <option value="corta">{copy.durationValues.corta}</option>
            <option value="media">{copy.durationValues.media}</option>
            <option value="completa">{copy.durationValues.completa}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-700">
          <span>{copy.recommenderWeatherLabel}</span>
          <select
            value={criteria.weatherPreference}
            onChange={(event) =>
              setCriteria((prev) => ({
                ...prev,
                weatherPreference: event.target.value as WeatherSuitability | 'all',
              }))
            }
            className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900 focus:border-[#2e5c3d] focus:outline-none"
          >
            <option value="all">{copy.recommenderAnyWeatherOption}</option>
            <option value="exterior">{copy.weatherSuitabilityValues.exterior}</option>
            <option value="interior">{copy.weatherSuitabilityValues.interior}</option>
          </select>
        </label>
      </div>

      <div className="mt-5">
        <p className="text-xs font-semibold text-stone-600">
          {result.isExactMatch ? copy.recommenderExactTitle : copy.recommenderFallbackNote}
        </p>

        {result.items.length === 0 ? (
          <p className="mt-3 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
            {copy.recommenderEmpty}
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {result.items.map((item) => (
              <PlacePhotoCard
                key={item.id}
                item={item}
                language={language}
                copy={copy}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
