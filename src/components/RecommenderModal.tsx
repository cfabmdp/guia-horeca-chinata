import { useEffect, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type {
  LanguageCode,
  RecommenderActivityType,
  RecommenderEffortOption,
  RecommenderTimeOption,
} from '../types/horeca.ts';
import {
  DEFAULT_RECOMMENDER_CRITERIA,
  recommendActivities,
  type RecommendationResult,
  type RecommenderCriteria,
} from '../utils/recommender.ts';

interface RecommenderModalProps {
  readonly isOpen: boolean;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly onClose: () => void;
  readonly onSelectRecommendation: (result: RecommendationResult) => void;
}

export function RecommenderModal({
  isOpen,
  language,
  copy,
  onClose,
  onSelectRecommendation,
}: RecommenderModalProps) {
  const [criteria, setCriteria] = useState<RecommenderCriteria>(DEFAULT_RECOMMENDER_CRITERIA);
  const [results, setResults] = useState<readonly RecommendationResult[] | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateCriteria = (patch: Partial<RecommenderCriteria>) => {
    setCriteria((prev) => ({ ...prev, ...patch }));
  };

  const handleRecommend = () => {
    setResults(recommendActivities(criteria));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recommender-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[420px] overflow-y-auto rounded-[32px] bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="recommender-modal-title" className="mb-4 text-center text-lg font-bold text-[#2e5c3d]">
          {copy.recommenderModalTitle}
        </h3>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#1f2a24]">
              {copy.recommenderActivityLabel}
            </span>
            <select
              value={criteria.tipoActividad}
              onChange={(event) =>
                updateCriteria({ tipoActividad: event.target.value as RecommenderActivityType })
              }
              className="w-full rounded-[40px] border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
            >
              <option value="naturaleza">{copy.recommenderActivities.naturaleza}</option>
              <option value="aves">{copy.recommenderActivities.aves}</option>
              <option value="cultura">{copy.recommenderActivities.cultura}</option>
              <option value="hipica">{copy.recommenderActivities.hipica}</option>
              <option value="bici">{copy.recommenderActivities.bici}</option>
              <option value="agua">{copy.recommenderActivities.agua}</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#1f2a24]">
              {copy.recommenderTimeLabel}
            </span>
            <select
              value={criteria.tiempoDisponible}
              onChange={(event) =>
                updateCriteria({ tiempoDisponible: event.target.value as RecommenderTimeOption })
              }
              className="w-full rounded-[40px] border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
            >
              <option value="corto">{copy.recommenderTimes.corto}</option>
              <option value="medio">{copy.recommenderTimes.medio}</option>
              <option value="largo">{copy.recommenderTimes.largo}</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#1f2a24]">
              {copy.recommenderEffortLabel}
            </span>
            <select
              value={criteria.esfuerzoFisico}
              onChange={(event) =>
                updateCriteria({ esfuerzoFisico: event.target.value as RecommenderEffortOption })
              }
              className="w-full rounded-[40px] border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
            >
              <option value="bajo">{copy.recommenderEfforts.bajo}</option>
              <option value="medio">{copy.recommenderEfforts.medio}</option>
              <option value="alto">{copy.recommenderEfforts.alto}</option>
            </select>
          </label>
        </div>

        {results && (
          <div className="mt-4 space-y-2.5 rounded-[24px] bg-[#eef2ea] p-4">
            <strong className="block text-sm text-[#1f2a24]">{copy.recommenderResultsTitle}</strong>
            {results.length === 0 && (
              <p className="text-sm text-stone-600">{copy.recommenderNoResults}</p>
            )}
            {results.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onSelectRecommendation(rec)}
                className="block w-full rounded-[20px] border-l-4 border-[#2e5c3d] bg-white p-3 text-left transition hover:translate-x-1 hover:bg-stone-50"
              >
                <div className="text-sm font-extrabold text-[#1f2a24]">{rec.title[language]}</div>
                <div className="mt-0.5 text-xs text-stone-600">{rec.description[language]}</div>
                <div className="mt-1 text-[11px] font-semibold text-[#2e5c3d]">
                  {copy.recommenderClickHint}
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[40px] bg-stone-300 px-5 py-2 text-sm font-bold text-stone-800 hover:bg-stone-400"
          >
            {copy.recommenderClose}
          </button>
          <button
            type="button"
            onClick={handleRecommend}
            className="rounded-[40px] bg-[#2e5c3d] px-5 py-2 text-sm font-bold text-white hover:bg-[#1e4029]"
          >
            {copy.recommenderSubmit}
          </button>
        </div>
      </div>
    </div>
  );
}
