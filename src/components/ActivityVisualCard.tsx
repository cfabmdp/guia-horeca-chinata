import type { UiDictionary } from '../data/i18n.ts';
import type { LanguageCode, VisualActivityCard } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface ActivityVisualCardProps {
  readonly card: VisualActivityCard;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
}

export function ActivityVisualCard({ card, language, copy }: ActivityVisualCardProps) {
  const routeHref =
    card.externalUrl ??
    (card.lat !== undefined && card.lng !== undefined
      ? `https://www.google.com/maps/dir/?api=1&destination=${card.lat},${card.lng}`
      : undefined);

  return (
    <article className="relative flex min-h-[135px] flex-col justify-between overflow-hidden rounded-[18px] bg-stone-900 p-3 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
      <ImageWithFallback
        src={card.imagePath}
        alt={card.title[language]}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-wrap gap-1">
        <span className="inline-flex items-center rounded-[40px] bg-[#2e5c3d]/95 px-2 py-0.5 text-[10px] font-bold text-white">
          {card.badge[language]}
        </span>
      </div>

      <div className="relative z-10 mt-2">
        <h3 className="text-sm font-extrabold leading-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {card.title[language]}
        </h3>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#f0f0f0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {card.description[language]}
        </p>

        {routeHref && (
          <div className="mt-2 flex justify-end">
            <a
              href={routeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
            >
              <span aria-hidden="true">📍</span>
              <span>{copy.actionViewRoute}</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
