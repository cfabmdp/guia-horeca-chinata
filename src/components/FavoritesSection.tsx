import type { UiDictionary } from '../data/i18n.ts';
import type { GuideItem, LanguageCode } from '../types/horeca.ts';
import { GuideCard } from './GuideCard.tsx';

interface FavoritesSectionProps {
  readonly items: readonly GuideItem[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
  readonly onOpenDetail: (item: GuideItem) => void;
}

export function FavoritesSection({
  items,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
  onOpenDetail,
}: FavoritesSectionProps) {
  const favoriteItems = items.filter((item) => favoriteIds.includes(item.id));

  return (
    <section id="favorites" aria-labelledby="favorites-heading" className="space-y-4">
      <div>
        <h2 id="favorites-heading" className="text-2xl font-bold text-stone-900">
          {copy.favoritesTitle}
        </h2>
        <p className="mt-1 text-sm text-stone-600">{copy.favoritesSubtitle}</p>
      </div>

      {favoriteItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
          <p className="text-base font-semibold text-stone-800">{copy.favoritesEmptyTitle}</p>
          <p className="mt-1 text-sm text-stone-600">{copy.favoritesEmptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {favoriteItems.map((item) => (
            <GuideCard
              key={item.id}
              item={item}
              language={language}
              copy={copy}
              isFavorite={true}
              onToggleFavorite={onToggleFavorite}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      )}
    </section>
  );
}
