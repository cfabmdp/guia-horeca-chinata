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
    <article className="relative flex min-h-[165px] flex-col justify-between overflow-hidden rounded-[20px] bg-stone-900 p-3.5 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
      <ImageWithFallback
        src={card.imagePath}
        alt={card.title[language]}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center rounded-[40px] bg-[#2e5c3d]/95 px-2.5 py-0.5 text-[11px] font-bold text-white">
          {card.badge[language]}
        </span>
      </div>

      <div className="relative z-10 mt-3">
        <h3 className="text-[15px] font-extrabold leading-snug text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {card.title[language]}
        </h3>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-[#f0f0f0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {card.description[language]}
        </p>

        {routeHref && (
          <div className="mt-2.5 flex justify-end">
            <a
              href={routeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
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
