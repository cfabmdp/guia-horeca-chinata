import type { UiDictionary } from '../data/i18n.ts';
import type { LanguageCode, VisualActivityCard } from '../types/horeca.ts';
import { getGoogleMapsSearchUrl, getRouteWikilocUrl, stripTitle } from '../utils/locationLinks.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface ActivityVisualCardProps {
  readonly card: VisualActivityCard;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly isFavorite?: boolean;
  readonly onToggleFavorite?: (id: string) => void;
  readonly onOpenDetail?: (card: VisualActivityCard) => void;
}

export function ActivityVisualCard({
  card,
  language,
  copy,
  isFavorite = false,
  onToggleFavorite,
  onOpenDetail,
}: ActivityVisualCardProps) {
  const isRoute = card.id.startsWith('ruta-');
  const isEvent = card.id.startsWith('evt-');
  const mapsHref: string | undefined = isRoute
    ? getRouteWikilocUrl(card.title.es, card.externalUrl)
    : card.lat !== undefined && card.lng !== undefined
      ? `https://www.google.com/maps/dir/?api=1&destination=${card.lat},${card.lng}`
      : !isEvent
        ? getGoogleMapsSearchUrl(stripTitle(card.title.es))
        : undefined;
  const mapsLabel = isRoute ? copy.actionWikiloc : copy.actionDirections;

  const title = card.title[language];

  return (
    <article
      className={`relative flex min-h-[135px] flex-col justify-between overflow-hidden rounded-[18px] bg-stone-900 p-3 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]${onOpenDetail ? ' cursor-pointer' : ''}`}
      onClick={onOpenDetail ? () => onOpenDetail(card) : undefined}
      role={onOpenDetail ? 'button' : undefined}
      tabIndex={onOpenDetail ? 0 : undefined}
      aria-label={onOpenDetail ? title : undefined}
      onKeyDown={
        onOpenDetail
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenDetail(card);
              }
            }
          : undefined
      }
    >
      <ImageWithFallback
        src={card.imagePath}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85"
        aria-hidden="true"
      />

      {onToggleFavorite && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavorite(card.id);
          }}
          aria-pressed={isFavorite}
          aria-label={`${copy.favoritesLabel}: ${title}`}
          className="absolute top-2 right-2 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-base backdrop-blur-[4px] transition hover:scale-110 hover:bg-black/80"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none select-none ${isFavorite ? 'text-[#ff4757]' : 'text-white'}`}
          >
            ♥
          </span>
        </button>
      )}

      <div className="relative z-10 flex flex-wrap gap-1 pr-10">
        <span className="inline-flex items-center rounded-[40px] bg-[#2e5c3d]/95 px-2 py-0.5 text-[10px] font-bold text-white">
          {card.badge[language]}
        </span>
      </div>

      <div className="relative z-10 mt-2">
        <h3 className="text-sm font-bold leading-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {title}
        </h3>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#f0f0f0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {card.description[language]}
        </p>

        {(mapsHref || card.phone || (!isRoute && card.externalUrl)) && (
          <div className="mt-2 flex flex-wrap justify-end gap-1.5">
            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
              >
                <span aria-hidden="true">📍</span>
                <span>{mapsLabel}</span>
              </a>
            )}
            {card.phone && (
              <a
                href={`tel:${card.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
              >
                <span aria-hidden="true">📞</span>
                <span>{copy.actionCall}</span>
              </a>
            )}
            {!isRoute && card.externalUrl && (
              <a
                href={card.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
              >
                <span aria-hidden="true">🌐</span>
                <span>{copy.actionWeb}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
