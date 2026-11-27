import { useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type { BadgeTone, GuideItem, LanguageCode } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface PlacePhotoCardProps {
  readonly item: GuideItem;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (id: string) => void;
}

function getBadgeClasses(tone: BadgeTone): string {
  switch (tone) {
    case 'parking':
      return 'bg-blue-600/95 text-white';
    case 'wifi':
      return 'bg-slate-600/95 text-white';
    case 'pool':
      return 'bg-teal-500/95 text-white';
    case 'accent':
      return 'bg-amber-500/95 text-stone-950';
    case 'category':
      return 'bg-emerald-700/95 text-white';
  }
}

export function PlacePhotoCard({
  item,
  language,
  copy,
  isFavorite,
  onToggleFavorite,
}: PlacePhotoCardProps) {
  const [actionHint, setActionHint] = useState<string | null>(null);
  const title = item.title[language];
  const favoriteLabel = isFavorite ? copy.removeFavorite : copy.addFavorite;

  const triggerProvisionalAction = (label: string) => {
    setActionHint(`${label} · ${copy.provisionalActionFeedback}`);
    window.setTimeout(() => setActionHint(null), 2600);
  };

  return (
    <article className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[20px] bg-stone-900 shadow-md sm:min-h-[330px]">
      <ImageWithFallback
        src={item.imagePath}
        alt={item.imageAlt[language]}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/30"
        aria-hidden="true"
      />

      {/* Fila superior: badges a la izquierda, corazón a la derecha */}
      <div className="relative z-10 flex items-start justify-between gap-2 p-4">
        <div className="flex flex-wrap gap-1.5">
          {item.badges.map((badge, index) => (
            <span
              key={`${badge.tone}-${index}`}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${getBadgeClasses(badge.tone)}`}
            >
              {badge.label[language]}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          aria-pressed={isFavorite}
          aria-label={`${favoriteLabel}: ${title}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/45 text-lg text-white backdrop-blur-xs transition hover:bg-black/65"
        >
          <span aria-hidden="true" className={isFavorite ? 'text-red-400' : 'text-white'}>
            {isFavorite ? '♥' : '♡'}
          </span>
        </button>
      </div>

      {/* Parte inferior: título, descripción y botones oscuros translúcidos */}
      <div className="relative z-10 p-4 pt-12 text-white sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
          {item.zone[language]} · {copy.provisionalBadge}
        </p>
        <h3 className="mt-1 text-lg font-bold leading-snug sm:text-xl">{title}</h3>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-stone-100/95">
          {item.description[language]}
        </p>

        {actionHint && (
          <p className="mt-2 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-medium text-amber-200">
            {actionHint}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(item.actions.mapQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-black/75"
          >
            {copy.actionDirections}
          </a>

          {item.actions.phoneDisplay && (
            <button
              type="button"
              onClick={() => triggerProvisionalAction(item.actions.phoneDisplay ?? copy.actionCall)}
              className="rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-black/75"
            >
              {copy.actionCall}
            </button>
          )}

          {item.actions.webUrl && (
            <button
              type="button"
              onClick={() => triggerProvisionalAction(copy.actionWeb)}
              className="rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-black/75"
            >
              {copy.actionWeb}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
