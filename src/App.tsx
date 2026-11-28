import { useCallback, useEffect, useMemo, useState } from 'react';
import { BlockDetailView } from './components/BlockDetailView.tsx';
import { Header } from './components/Header.tsx';
import { HomeBlockGrid } from './components/HomeBlockGrid.tsx';
import { ImageWithFallback } from './components/ImageWithFallback.tsx';
import { InstitutionalFooter } from './components/InstitutionalFooter.tsx';
import { LanguageGate } from './components/LanguageGate.tsx';
import {
  ALL_FAVORITABLE_ACTIVITY_CARDS,
  ALL_FAVORITABLE_ITEMS,
  GUIDE_BLOCKS,
} from './data/guideData.ts';
import {
  DEFAULT_LANGUAGE,
  getUiCopy,
  loadStoredLanguage,
  saveStoredLanguage,
} from './data/i18n.ts';
import { fetchLocalWeather } from './data/weather.ts';
import type { BlockId, LanguageCode, WeatherState } from './types/horeca.ts';
import { loadFavorites, saveFavorites, toggleFavoriteId } from './utils/favorites.ts';

const VALID_ITEM_IDS = new Set([
  ...ALL_FAVORITABLE_ITEMS.map((item) => item.id),
  ...ALL_FAVORITABLE_ACTIVITY_CARDS.map((card) => card.id),
]);

type ActiveView =
  | { readonly type: 'home' }
  | { readonly type: 'block'; readonly blockId: BlockId }
  | { readonly type: 'favorites' };

export default function App() {
  const [storedLanguage] = useState<LanguageCode | null>(() => loadStoredLanguage());
  const [language, setLanguage] = useState<LanguageCode>(storedLanguage ?? DEFAULT_LANGUAGE);
  const [showLanguageGate, setShowLanguageGate] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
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

  if (showLanguageGate) {
    return <LanguageGate onSelectLanguage={handleSelectLanguage} />;
  }

  const activeBlock =
    activeView.type === 'block'
      ? GUIDE_BLOCKS.find((block) => block.id === activeView.blockId)
      : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9f5] text-[#1f2a24]">
      {activeView.type === 'home' ? (
        <>
          <Header
            language={language}
            copy={copy}
            weather={weather}
            favoritesCount={favoriteIds.length}
            onRetryWeather={handleRetryWeather}
            onOpenLanguageGate={() => setShowLanguageGate(true)}
            onOpenFavorites={() => setActiveView({ type: 'favorites' })}
            onGoHome={() => setActiveView({ type: 'home' })}
          />

          <main className="animate-app-entrance mx-auto flex w-full max-w-5xl flex-1 flex-col justify-start gap-5 px-3 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-8">
            <section className="px-2 text-center">
              <ImageWithFallback
                src="images/brand/logo-horeca-chinata.svg"
                alt="Logo Guía HORECA Chinata"
                className="mx-auto mb-3 h-44 w-full max-w-xs rounded-2xl bg-white p-4 object-contain ring-1 ring-black/[0.06] sm:h-52 sm:max-w-sm"
              />
              <h1 className="whitespace-pre-line text-[1.75rem] font-extrabold leading-tight text-[#2e5c3d] sm:text-4xl">
                {copy.heroTitle}
              </h1>
              <p className="mt-1.5 whitespace-pre-line text-sm text-[#5a6b5e] sm:text-base">{copy.heroSubtitle}</p>
            </section>

            <HomeBlockGrid
              blocks={GUIDE_BLOCKS}
              language={language}
              onSelectBlock={(blockId) => setActiveView({ type: 'block', blockId })}
            />
          </main>
        </>
      ) : (
        <BlockDetailView
          block={activeBlock}
          isFavoritesView={activeView.type === 'favorites'}
          allFavoritableItems={ALL_FAVORITABLE_ITEMS}
          allFavoritableActivityCards={ALL_FAVORITABLE_ACTIVITY_CARDS}
          language={language}
          copy={copy}
          favoriteIds={favoriteIds}
          onBack={() => setActiveView({ type: 'home' })}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      <InstitutionalFooter copy={copy} />
    </div>
  );
}
