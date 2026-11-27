import { useEffect } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type { BlockDefinition, GuideItem, LanguageCode } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface PlaceDetailModalProps {
  readonly item: GuideItem | null;
  readonly block: BlockDefinition | undefined;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (id: string) => void;
  readonly onClose: () => void;
}

export function PlaceDetailModal({
  item,
  block,
  language,
  copy,
  isFavorite,
  onToggleFavorite,
  onClose,
}: PlaceDetailModalProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const favoriteLabel = isFavorite ? copy.removeFavorite : copy.addFavorite;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="place-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
          <ImageWithFallback
            src={item.imagePath}
            alt={item.imageAlt[language]}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeModal}
            className="absolute top-3 right-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-stone-900 shadow-sm hover:bg-white"
          >
            ✕ {copy.closeModal}
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2">
            {block && (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-800">
                {block.title[language]}
              </span>
            )}
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              {copy.provisionalBadge}
            </span>
          </div>

          <h2 id="place-detail-title" className="mt-3 text-2xl font-bold text-stone-900">
            {item.title[language]}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-700">
            {item.description[language]}
          </p>

          <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-stone-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase text-stone-500">{copy.zoneLabel}</dt>
              <dd className="mt-0.5 font-medium text-stone-900">{item.zone[language]}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-stone-500">
                {copy.scheduleLabel}
              </dt>
              <dd className="mt-0.5 font-medium text-stone-900">{item.scheduleNote[language]}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-stone-500">
                {copy.durationLabel}
              </dt>
              <dd className="mt-0.5 font-medium text-stone-900">
                {copy.durationValues[item.duration]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-stone-500">
                {copy.weatherSuitabilityLabel}
              </dt>
              <dd className="mt-0.5 font-medium text-stone-900">
                {copy.weatherSuitabilityValues[item.weatherSuitability]}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-pressed={isFavorite}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                isFavorite
                  ? 'border-red-300 bg-red-50 text-red-900 hover:bg-red-100'
                  : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
              }`}
            >
              {isFavorite ? '♥ ' : '♡ '}
              {favoriteLabel}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"
            >
              {copy.closeModal}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
