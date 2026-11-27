import { useEffect } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type { GuideItem, LanguageCode } from '../types/horeca.ts';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';

interface FavoritesModalProps {
  readonly isOpen: boolean;
  readonly items: readonly GuideItem[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
  readonly onClose: () => void;
}

export function FavoritesModal({
  isOpen,
  items,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
  onClose,
}: FavoritesModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const favoriteItems = items.filter((item) => favoriteIds.includes(item.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="favorites-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-stone-50 p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 id="favorites-modal-title" className="text-xl font-bold text-[#2e5c3d]">
              {copy.favoritesTitle}
            </h2>
            <p className="mt-0.5 text-xs text-stone-600">{copy.favoritesSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
          >
            ✕ {copy.closeModal}
          </button>
        </div>

        {favoriteItems.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
            <p className="text-base font-semibold text-stone-800">{copy.favoritesEmptyTitle}</p>
            <p className="mt-1 text-sm text-stone-600">{copy.favoritesEmptyBody}</p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {favoriteItems.map((item) => (
              <PlacePhotoCard
                key={item.id}
                item={item}
                language={language}
                copy={copy}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
