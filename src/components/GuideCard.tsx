import type { UiDictionary } from '../data/i18n.ts';
import type { GuideItem, LanguageCode } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface GuideCardProps {
  readonly item: GuideItem;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (id: string) => void;
  readonly onOpenDetail: (item: GuideItem) => void;
}

export function GuideCard({
  item,
  language,
  copy,
  isFavorite,
  onToggleFavorite,
  onOpenDetail,
}: GuideCardProps) {
  const title = item.title[language];
  const favoriteLabel = isFavorite ? copy.removeFavorite : copy.addFavorite;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-stone-300 hover:shadow-sm">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
        <ImageWithFallback
          src={item.imagePath}
          alt={item.imageAlt[language]}
          className="h-full w-full object-cover"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-amber-900 shadow-xs backdrop-blur-xs">
          {copy.provisionalBadge}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-red-800">{item.zone[language]}</p>
        <h3 className="mt-1 text-lg font-semibold leading-snug text-stone-900">{title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
          {item.summary[language]}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.tags[language].map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-stone-100 pt-4">
          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          >
            {copy.viewDetails}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-pressed={isFavorite}
            aria-label={`${favoriteLabel}: ${title}`}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 ${
              isFavorite
                ? 'border-red-300 bg-red-50 text-red-900 hover:bg-red-100'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
            <span>{favoriteLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
