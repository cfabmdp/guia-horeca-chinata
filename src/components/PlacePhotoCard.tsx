import type { UiDictionary } from '../data/i18n.ts';
import type { EntityBadgeTone, EntityCardItem, LanguageCode } from '../types/horeca.ts';
import { getGoogleMapsSearchUrl } from '../utils/locationLinks.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface PlacePhotoCardProps {
  readonly item: EntityCardItem;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (id: string) => void;
  readonly onOpenDetail?: (item: EntityCardItem) => void;
}

function getMainBadgeColor(tone: EntityBadgeTone): string {
  switch (tone) {
    case 'restaurante':
      return 'bg-[#c2603a] text-white';
    case 'bar':
    case 'pub':
      return 'bg-[#7a8c3e] text-white';
    case 'alojamiento':
      return 'bg-[#2c3e50] text-white';
    case 'turismo-activo':
      return 'bg-[#2e5c3d] text-white';
    case 'centro-hipico':
      return 'bg-[#8b5a2b] text-white';
  }
}

export function PlacePhotoCard({
  item,
  language,
  copy,
  isFavorite,
  onToggleFavorite,
  onOpenDetail,
}: PlacePhotoCardProps) {
  const favoriteActionLabel = `${copy.favoritesLabel}: ${item.name}`;

  return (
    <article
      className={`relative flex min-h-[145px] flex-col justify-between overflow-hidden rounded-[18px] bg-stone-900 p-3 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]${onOpenDetail ? ' cursor-pointer' : ''}`}
      onClick={onOpenDetail ? () => onOpenDetail(item) : undefined}
      role={onOpenDetail ? 'button' : undefined}
      tabIndex={onOpenDetail ? 0 : undefined}
      aria-label={onOpenDetail ? item.name : undefined}
      onKeyDown={
        onOpenDetail
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenDetail(item);
              }
            }
          : undefined
      }
    >
      <ImageWithFallback
        src={item.imagePath}
        alt={item.name}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-black/50 to-black/85"
        aria-hidden="true"
      />

      {/* Corazón arriba a la derecha */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggleFavorite(item.id);
        }}
        aria-pressed={isFavorite}
        aria-label={favoriteActionLabel}
        className="absolute top-2 right-2 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-base backdrop-blur-[4px] transition hover:scale-110 hover:bg-black/80"
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none select-none ${isFavorite ? 'text-[#ff4757]' : 'text-white'}`}
        >
          ♥
        </span>
      </button>

      {/* Badges arriba a la izquierda */}
      <div className="relative z-10 flex flex-wrap gap-1 pr-9">
        <span
          className={`inline-flex items-center rounded-[40px] px-2 py-0.5 text-[10px] font-bold ${getMainBadgeColor(item.badgeTone)}`}
        >
          {item.categoryLabel[language]}
        </span>

        {item.services?.parking && (
          <span className="inline-flex items-center rounded-[40px] bg-[#1E3A8A] px-2 py-0.5 text-[10px] font-bold text-white">
            {copy.badgeLabels.parking}
          </span>
        )}
        {item.services?.wifi && (
          <span className="inline-flex items-center rounded-[40px] bg-[#4B5563] px-2 py-0.5 text-[10px] font-bold text-white">
            {copy.badgeLabels.wifi}
          </span>
        )}
        {item.services?.pool && (
          <span className="inline-flex items-center rounded-[40px] bg-[#14B8A6] px-2 py-0.5 text-[10px] font-bold text-white">
            {copy.badgeLabels.pool}
          </span>
        )}
        {item.isPendingVerification && (
          <span className="inline-flex items-center rounded-[40px] bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-amber-200 backdrop-blur-[2px]">
            {copy.pendingVerificationBadge}
          </span>
        )}
      </div>

      {/* Título, descripción y botones de acción verificados */}
      <div className="relative z-10 mt-2">
        <h3 className="text-sm font-bold leading-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {item.name}
        </h3>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#f0f0f0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {item.description[language]}
        </p>

        {(() => {
          const mapsHref = getGoogleMapsSearchUrl(item.mapsSearchName ?? item.name, item.address);
          return mapsHref || item.phone || item.webUrl ? (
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
                  <span>{copy.actionDirections}</span>
                </a>
              )}
              {item.phone && (
                <a
                  href={`tel:${item.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
                >
                  <span aria-hidden="true">📞</span>
                  <span>{copy.actionCall}</span>
                </a>
              )}
              {item.webUrl && (
                <a
                  href={item.webUrl}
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
          ) : null;
        })()}
      </div>
    </article>
  );
}
