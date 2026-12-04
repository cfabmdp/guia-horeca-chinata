import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { trackEvent } from './utils/analytics.ts';
import { AiAssistantModal } from './components/AiAssistantModal.tsx';
import { BlockDetailView } from './components/BlockDetailView.tsx';
import { Header } from './components/Header.tsx';
import { HomeBlockGrid } from './components/HomeBlockGrid.tsx';
import { ImageWithFallback } from './components/ImageWithFallback.tsx';
import { InstitutionalFooter } from './components/InstitutionalFooter.tsx';
import { LanguageGate } from './components/LanguageGate.tsx';
import { LineaVerdeView } from './components/LineaVerdeView.tsx';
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
import type { AiNavTarget, BlockId, LanguageCode, WeatherState } from './types/horeca.ts';
import { loadFavorites, saveFavorites, toggleFavoriteId } from './utils/favorites.ts';

const VALID_ITEM_IDS = new Set([
  ...ALL_FAVORITABLE_ITEMS.map((item) => item.id),
  ...ALL_FAVORITABLE_ACTIVITY_CARDS.map((card) => card.id),
]);

type ActiveView =
  | { readonly type: 'home' }
  | {
      readonly type: 'block';
      readonly blockId: BlockId;
      readonly scrollToActivityId?: string;
      readonly scrollToSubKey?: string;
    }
  | { readonly type: 'favorites' }
  | { readonly type: 'linea-verde' };

export default function App() {
  const [storedLanguage] = useState<LanguageCode | null>(() => loadStoredLanguage());
  const [language, setLanguage] = useState<LanguageCode>(storedLanguage ?? DEFAULT_LANGUAGE);
  const [showLanguageGate, setShowLanguageGate] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites(VALID_ITEM_IDS));
  const [weather, setWeather] = useState<WeatherState>({ status: 'loading' });
  const [weatherRequestKey, setWeatherRequestKey] = useState(0);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState<string | undefined>(undefined);

  const copy = useMemo(() => getUiCopy(language), [language]);

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const section =
      activeView.type === 'block' ? activeView.blockId : activeView.type;
    trackEvent('tab_view', { section });
  }, [activeView]);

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
    trackEvent('language_change', { language: selected });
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

  const handleAskAssistant = useCallback((query: string) => {
    setAiInitialQuery(query);
    setIsAiModalOpen(true);
  }, []);

  const handleAiNavigate = useCallback((target: AiNavTarget) => {
    setIsAiModalOpen(false);
    if (target.kind === 'block') {
      setActiveView({ type: 'block', blockId: target.blockId });
    } else {
      setActiveView({
        type: 'block',
        blockId: 'que-hacer',
        scrollToActivityId: target.activityId,
        scrollToSubKey: target.subKey,
      });
    }
  }, []);

  if (showLanguageGate) {
    return <LanguageGate onSelectLanguage={handleSelectLanguage} />;
  }

  const activeBlock =
    activeView.type === 'block'
      ? GUIDE_BLOCKS.find((block) => block.id === activeView.blockId)
      : undefined;

  const scrollToActivityId =
    activeView.type === 'block' ? activeView.scrollToActivityId : undefined;
  const scrollToSubKey =
    activeView.type === 'block' ? activeView.scrollToSubKey : undefined;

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
                className="mx-auto mb-2 h-36 w-full max-w-xs rounded-2xl bg-white p-3 object-contain ring-1 ring-black/[0.06] sm:h-44 sm:max-w-sm"
              />
              <h1 className="font-extrabold leading-tight text-[#2e5c3d]">
                {copy.heroTitle.split('\n').map((line, i) => (
                  <span
                    key={i}
                    className={
                      i === 0
                        ? 'block text-[clamp(1rem,3.5vw,1.4rem)] font-bold'
                        : 'block text-[clamp(1.35rem,5.5vw,2rem)]'
                    }
                  >
                    {line}
                  </span>
                ))}
              </h1>
              <p className="mt-1.5 whitespace-pre-line text-sm text-[#5a6b5e] sm:text-base">{copy.heroSubtitle}</p>
            </section>

            <HomeBlockGrid
              blocks={GUIDE_BLOCKS}
              language={language}
              onSelectBlock={(blockId) => setActiveView({ type: 'block', blockId })}
            />

            {/* Secondary action row: Noticias (left) + Consulta inteligente (right) */}
            <section aria-label="Acciones secundarias" className="mx-auto w-full max-w-4xl px-3">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => setActiveView({ type: 'linea-verde' })}
                  aria-label={copy.lineaVerdeMenuLabel}
                  className="flex min-h-[72px] items-center justify-center gap-2.5 rounded-[20px] bg-white px-3 py-3.5 font-semibold text-[#2e5c3d] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-[80px]"
                >
                  <span aria-hidden="true" className="shrink-0 text-lg">🌿</span>
                  <span className="text-sm leading-tight">{copy.lineaVerdeShortLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(true)}
                  aria-label={copy.aiButton}
                  className="flex min-h-[72px] items-center justify-center gap-2.5 rounded-[20px] bg-white px-3 py-3.5 font-semibold text-[#2e5c3d] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-[80px]"
                >
                  <span aria-hidden="true" className="shrink-0 text-lg">🔍</span>
                  <span className="whitespace-pre-line text-xs leading-tight">{copy.aiShortLabel}</span>
                </button>
              </div>
            </section>
          </main>
        </>
      ) : activeView.type === 'linea-verde' ? (
        <div className="animate-app-entrance mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-8">
          {/* Sticky back header matching block detail style */}
          <header className="sticky top-0 z-40 mb-4 rounded-b-[20px] bg-[#2e5c3d] shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
            <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3.5 text-white sm:px-6">
              <button
                type="button"
                onClick={() => setActiveView({ type: 'home' })}
                className="inline-flex items-center gap-1.5 rounded-[40px] border-2 border-white/70 bg-white/22 px-3.5 py-1.5 text-sm font-bold text-white transition hover:-translate-x-0.5 hover:bg-white/38"
              >
                <span aria-hidden="true">←</span>
                <span>{copy.backButton}</span>
              </button>
              <h1 className="flex-1 truncate text-lg font-bold text-white sm:text-xl">
                {copy.lineaVerdeMenuLabel}
              </h1>
            </div>
          </header>
          <LineaVerdeView copy={copy} />
        </div>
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
          scrollToActivityId={scrollToActivityId}
          scrollToSubKey={scrollToSubKey}
          onAskAssistant={handleAskAssistant}
        />
      )}

      <InstitutionalFooter />

      <AiAssistantModal
        isOpen={isAiModalOpen}
        language={language}
        copy={copy}
        onClose={() => setIsAiModalOpen(false)}
        onNavigate={handleAiNavigate}
        initialQuery={aiInitialQuery}
        onInitialQueryConsumed={() => setAiInitialQuery(undefined)}
      />
    </div>
  );
}
