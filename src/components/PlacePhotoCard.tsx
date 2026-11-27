import type { UiDictionary } from '../data/i18n.ts';
import type { EntityBadgeTone, EntityCardItem, LanguageCode } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface PlacePhotoCardProps {
  readonly item: EntityCardItem;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (id: string) => void;
}

function getMainBadgeColor(tone: EntityBadgeTone): string {
  switch (tone) {
    case 'desayuno':
      return 'bg-[#d97706] text-white';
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
}: PlacePhotoCardProps) {
  const favoriteActionLabel = isFavorite ? `${copy.favoritesLabel}: ${item.name}` : `${copy.favoritesLabel}: ${item.name}`;

  return (
    <article className="relative flex min-h-[185px] flex-col justify-between overflow-hidden rounded-[20px] bg-stone-900 p-3.5 text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
      <ImageWithFallback
        src={item.imagePath}
        alt={item.name}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/85"
        aria-hidden="true"
      />

      {/* Corazón arriba a la derecha */}
      <button
        type="button"
        onClick={() => onToggleFavorite(item.id)}
        aria-pressed={isFavorite}
        aria-label={favoriteActionLabel}
        className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-base backdrop-blur-[4px] transition hover:scale-110 hover:bg-black/80"
      >
        <span aria-hidden="true" className={isFavorite ? 'text-[#ff4757]' : 'text-white'}>
          ♥
        </span>
      </button>

      {/* Badges arriba a la izquierda */}
      <div className="relative z-10 flex flex-wrap gap-1 pr-10">
        <span
          className={`inline-flex items-center rounded-[40px] px-2.5 py-0.5 text-[11px] font-bold ${getMainBadgeColor(item.badgeTone)}`}
        >
          {item.categoryLabel[language]}
        </span>

        {item.services?.parking && (
          <span className="inline-flex items-center rounded-[40px] bg-[#1E3A8A] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {copy.badgeLabels.parking}
          </span>
        )}
        {item.services?.wifi && (
          <span className="inline-flex items-center rounded-[40px] bg-[#4B5563] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {copy.badgeLabels.wifi}
          </span>
        )}
        {item.services?.pool && (
          <span className="inline-flex items-center rounded-[40px] bg-[#14B8A6] px-2.5 py-0.5 text-[11px] font-bold text-white">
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
      <div className="relative z-10 mt-3">
        <h3 className="text-[15px] font-extrabold leading-snug text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {item.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-[#f0f0f0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
          {item.description[language]}
        </p>

        {(item.lat !== undefined && item.lng !== undefined) || item.phone || item.webUrl ? (
          <div className="mt-2.5 flex flex-wrap justify-end gap-1.5">
            {item.lat !== undefined && item.lng !== undefined && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
              >
                <span aria-hidden="true">📍</span>
                <span>{copy.actionDirections}</span>
              </a>
            )}
            {item.phone && (
              <a
                href={`tel:${item.phone}`}
                className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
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
                className="inline-flex items-center gap-1 rounded-[40px] bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-[4px] transition hover:scale-95 hover:bg-black/75"
              >
                <span aria-hidden="true">🌐</span>
                <span>{copy.actionWeb}</span>
              </a>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
