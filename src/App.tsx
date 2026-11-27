import { useCallback, useEffect, useMemo, useState } from 'react';
import { BlockDetailView } from './components/BlockDetailView.tsx';
import { FavoritesModal } from './components/FavoritesModal.tsx';
import { Header } from './components/Header.tsx';
import { HomeBlockGrid } from './components/HomeBlockGrid.tsx';
import { InstitutionalFooter } from './components/InstitutionalFooter.tsx';
import { LanguageGate } from './components/LanguageGate.tsx';
import { Recommender } from './components/Recommender.tsx';
import { GUIDE_BLOCKS, PROVISIONAL_GUIDE_ITEMS } from './data/guideData.ts';
import {
  DEFAULT_LANGUAGE,
  getUiCopy,
  loadStoredLanguage,
  saveStoredLanguage,
} from './data/i18n.ts';
import { fetchLocalWeather } from './data/weather.ts';
import type { BlockId, LanguageCode, WeatherState } from './types/horeca.ts';
import { loadFavorites, saveFavorites, toggleFavoriteId } from './utils/favorites.ts';

const VALID_ITEM_IDS = new Set(PROVISIONAL_GUIDE_ITEMS.map((item) => item.id));

export default function App() {
  const [storedLanguage] = useState<LanguageCode | null>(() => loadStoredLanguage());
  const [language, setLanguage] = useState<LanguageCode>(storedLanguage ?? DEFAULT_LANGUAGE);
  const [showLanguageGate, setShowLanguageGate] = useState<boolean>(storedLanguage === null);
  const [activeBlockId, setActiveBlockId] = useState<BlockId | null>(null);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites(VALID_ITEM_IDS));
  const [weather, setWeather] = useState<WeatherState>({ status: 'loading' });
  const [weatherRequestKey, setWeatherRequestKey] = useState(0);

  const copy = useMemo(() => getUiCopy(language), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const controller = new AbortController();

    fetchLocalWeather(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setWeather({ status: 'success', data });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setWeather({ status: 'error' });
        }
      });

    return () => {
      controller.abort();
    };
  }, [weatherRequestKey]);

  const handleSelectLanguage = useCallback((selected: LanguageCode) => {
    setLanguage(selected);
    saveStoredLanguage(selected);
    setShowLanguageGate(false);
  }, []);

  const handleToggleFavorite = useCallback((itemId: string) => {
    setFavoriteIds((prev) => {
      const next = toggleFavoriteId(prev, itemId);
      saveFavorites(next);
      return next;
    });
  }, []);

  const handleRetryWeather = useCallback(() => {
    setWeather({ status: 'loading' });
    setWeatherRequestKey((prev) => prev + 1);
  }, []);

  const activeBlock = activeBlockId
    ? GUIDE_BLOCKS.find((block) => block.id === activeBlockId)
    : undefined;

  if (showLanguageGate) {
    return <LanguageGate onSelectLanguage={handleSelectLanguage} />;
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {activeBlock ? (
        <BlockDetailView
          block={activeBlock}
          items={PROVISIONAL_GUIDE_ITEMS.filter((item) => item.blockId === activeBlock.id)}
          language={language}
          copy={copy}
          favoriteIds={favoriteIds}
          onBack={() => setActiveBlockId(null)}
          onToggleFavorite={handleToggleFavorite}
        />
      ) : (
        <>
          <Header
            language={language}
            copy={copy}
            weather={weather}
            favoritesCount={favoriteIds.length}
            onRetryWeather={handleRetryWeather}
            onOpenLanguageGate={() => setShowLanguageGate(true)}
            onOpenFavorites={() => setIsFavoritesOpen(true)}
            onGoHome={() => setActiveBlockId(null)}
          />

          <main className="mx-auto max-w-5xl space-y-10 px-4 pt-7 pb-28 sm:px-6 sm:pt-10 sm:pb-32">
            {/* Hero centrado */}
            <section className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                {copy.heroEyebrow}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2e5c3d] sm:text-4xl">
                {copy.heroTitle}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600 sm:text-base">
                {copy.heroDescription}
              </p>
            </section>

            {/* Cuadrícula 2x2 de los 4 bloques */}
            <HomeBlockGrid
              blocks={GUIDE_BLOCKS}
              language={language}
              onSelectBlock={setActiveBlockId}
            />

            {/* Recomendador limpio debajo del 2x2 */}
            <Recommender
              items={PROVISIONAL_GUIDE_ITEMS}
              blocks={GUIDE_BLOCKS}
              language={language}
              copy={copy}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
            />
          </main>
        </>
      )}

      <InstitutionalFooter copy={copy} />

      <FavoritesModal
        isOpen={isFavoritesOpen}
        items={PROVISIONAL_GUIDE_ITEMS}
        language={language}
        copy={copy}
        favoriteIds={favoriteIds}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setIsFavoritesOpen(false)}
      />
    </div>
  );
}
