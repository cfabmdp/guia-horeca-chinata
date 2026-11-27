import { useState } from 'react';
import { LANGUAGE_META, type UiDictionary } from '../data/i18n.ts';
import type { LanguageCode, WeatherState } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface HeaderProps {
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly weather: WeatherState;
  readonly favoritesCount: number;
  readonly onRetryWeather: () => void;
  readonly onOpenLanguageGate: () => void;
  readonly onOpenFavorites: () => void;
  readonly onGoHome: () => void;
}

export function Header({
  language,
  copy,
  weather,
  favoritesCount,
  onRetryWeather,
  onOpenLanguageGate,
  onOpenFavorites,
  onGoHome,
}: HeaderProps) {
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: copy.brandTitle,
          text: copy.heroTitle,
          url: window.location.href,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setSharedFeedback(true);
        window.setTimeout(() => setSharedFeedback(false), 2000);
      }
    } catch {
      // Usuario canceló o entorno sin clipboard.
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <div className="bg-amber-50 border-b border-amber-200/70 px-3 py-1 text-center text-[11px] font-medium text-amber-950">
        {copy.provisionalBanner}
      </div>

      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Izquierda: píldora de clima */}
        <div className="flex min-w-0 shrink-0 items-center">
          {weather.status === 'loading' && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-600">
              <span aria-hidden="true">☀️</span>
              <span>{copy.weatherLoading}</span>
            </div>
          )}

          {weather.status === 'error' && (
            <button
              type="button"
              onClick={onRetryWeather}
              title={copy.weatherRetry}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-600 transition hover:bg-stone-100"
            >
              <span aria-hidden="true">⛅</span>
              <span>{copy.weatherError}</span>
            </button>
          )}

          {weather.status === 'success' && (
            <div
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-800"
              aria-label={copy.weatherTitle}
            >
              <span aria-hidden="true">
                {weather.data.condition === 'rain' ? '🌧️' : weather.data.condition === 'storm' ? '⛈️' : '☀️'}
              </span>
              <span>{weather.data.temperatureC}°</span>
              {weather.data.tomorrowMaxC !== null && (
                <span className="hidden text-[11px] font-medium text-stone-500 sm:inline">
                  · {copy.weatherTomorrowShort} {weather.data.tomorrowMaxC}°
                </span>
              )}
            </div>
          )}
        </div>

        {/* Centro: logo + título en verde #2e5c3d */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-[#2e5c3d]"
        >
          <ImageWithFallback
            src="images/brand/logo-horeca-chinata.svg"
            alt=""
            className="h-8 w-8 shrink-0 rounded-full sm:h-9 sm:w-9"
          />
          <span className="truncate text-sm font-bold tracking-tight text-[#2e5c3d] sm:text-lg">
            {copy.brandTitle}
          </span>
        </button>

        {/* Derecha: idioma, compartir y favoritos con contador rojo */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenLanguageGate}
            aria-label={copy.changeLanguageLabel}
            title={copy.changeLanguageLabel}
            className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-stone-200 bg-stone-50 transition hover:bg-stone-100"
          >
            <ImageWithFallback
              src={LANGUAGE_META[language].flagPath}
              alt={LANGUAGE_META[language].name}
              className="h-6 w-6 rounded-full object-cover"
            />
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={copy.shareLabel}
            title={sharedFeedback ? copy.shareCopied : copy.shareLabel}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 transition hover:bg-stone-100"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7M16 6l-4-4-4 4M12 2v13" />
            </svg>
            {sharedFeedback && (
              <span className="absolute -bottom-7 right-0 whitespace-nowrap rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                {copy.shareCopied}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenFavorites}
            aria-label={`${copy.navFavorites} (${favoritesCount})`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 transition hover:bg-stone-100"
          >
            <span aria-hidden="true" className="text-base leading-none text-red-600">
              ♥
            </span>
            <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-xs">
              {favoritesCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
