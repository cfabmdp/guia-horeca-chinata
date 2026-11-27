import { useEffect, useMemo, useState } from 'react';
import { FavoritesSection } from './components/FavoritesSection.tsx';
import { Footer } from './components/Footer.tsx';
import { GuideCard } from './components/GuideCard.tsx';
import { Header } from './components/Header.tsx';
import { PlaceDetailModal } from './components/PlaceDetailModal.tsx';
import { Recommender } from './components/Recommender.tsx';
import { WeatherWidget } from './components/WeatherWidget.tsx';
import { GUIDE_BLOCKS, PROVISIONAL_GUIDE_ITEMS } from './data/guideData.ts';
import { DEFAULT_LANGUAGE, getUiCopy, loadStoredLanguage, saveStoredLanguage } from './data/i18n.ts';
import type { BlockId, GuideItem, LanguageCode } from './types/horeca.ts';
import { loadFavorites, saveFavorites, toggleFavoriteId } from './utils/favorites.ts';

const VALID_ITEM_IDS = new Set(PROVISIONAL_GUIDE_ITEMS.map((item) => item.id));

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(
    () => loadStoredLanguage() ?? DEFAULT_LANGUAGE
  );
  const [activeBlock, setActiveBlock] = useState<BlockId | 'all'>('all');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites(VALID_ITEM_IDS));
  const [selectedItem, setSelectedItem] = useState<GuideItem | null>(null);

  const copy = useMemo(() => getUiCopy(language), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    saveStoredLanguage(language);
  }, [language]);

  const handleToggleFavorite = (itemId: string) => {
    setFavoriteIds((prev) => {
      const next = toggleFavoriteId(prev, itemId);
      saveFavorites(next);
      return next;
    });
  };

  const visibleBlocks = useMemo(
    () =>
      activeBlock === 'all'
        ? GUIDE_BLOCKS
        : GUIDE_BLOCKS.filter((block) => block.id === activeBlock),
    [activeBlock]
  );

  const selectedBlock = selectedItem
    ? GUIDE_BLOCKS.find((block) => block.id === selectedItem.blockId)
    : undefined;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-stone-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {copy.skipToContent}
      </a>

      <Header
        language={language}
        copy={copy}
        blocks={GUIDE_BLOCKS}
        activeBlock={activeBlock}
        favoritesCount={favoriteIds.length}
        onSelectLanguage={setLanguage}
        onSelectBlock={setActiveBlock}
      />

      <main id="main-content" className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-10">
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-center">
          <div className="rounded-3xl bg-gradient-to-br from-red-900 via-red-800 to-amber-800 p-6 text-white shadow-sm sm:p-8 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
              {copy.heroEyebrow}
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-4xl">{copy.heroTitle}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-100 sm:text-base">
              {copy.heroDescription}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#blocks"
                className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-red-900 transition hover:bg-stone-100"
              >
                {copy.exploreBlocksCta}
              </a>
              <a
                href="#recommender"
                className="rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {copy.openRecommenderCta}
              </a>
            </div>
          </div>

          <WeatherWidget copy={copy} />
        </section>

        <section id="blocks" aria-label={copy.navAllBlocks} className="space-y-10">
          {visibleBlocks.map((block) => {
            const blockItems = PROVISIONAL_GUIDE_ITEMS.filter((item) => item.blockId === block.id);
            return (
              <div key={block.id} id={block.id} className="space-y-4">
                <div className="flex flex-col gap-1 border-b border-stone-200 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-red-800">
                      {block.badge[language]}
                    </span>
                    <h2 className="text-2xl font-bold text-stone-900">{block.title[language]}</h2>
                  </div>
                  <p className="text-sm text-stone-600">{block.subtitle[language]}</p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {blockItems.map((item) => (
                    <GuideCard
                      key={item.id}
                      item={item}
                      language={language}
                      copy={copy}
                      isFavorite={favoriteIds.includes(item.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onOpenDetail={setSelectedItem}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <Recommender
          items={PROVISIONAL_GUIDE_ITEMS}
          blocks={GUIDE_BLOCKS}
          language={language}
          copy={copy}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onOpenDetail={setSelectedItem}
        />

        <FavoritesSection
          items={PROVISIONAL_GUIDE_ITEMS}
          language={language}
          copy={copy}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onOpenDetail={setSelectedItem}
        />
      </main>

      <Footer copy={copy} />

      <PlaceDetailModal
        item={selectedItem}
        block={selectedBlock}
        language={language}
        copy={copy}
        isFavorite={selectedItem ? favoriteIds.includes(selectedItem.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
