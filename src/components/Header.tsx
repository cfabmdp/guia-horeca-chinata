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

function getLocaleForDate(language: LanguageCode): string {
  switch (language) {
    case 'es':
      return 'es-ES';
    case 'en':
      return 'en-GB';
    case 'fr':
      return 'fr-FR';
    case 'pt':
      return 'pt-PT';
  }
}

function getHeartColor(count: number): string {
  const intensity = Math.min(1, count / 6);
  const r = Math.floor(170 + (231 - 170) * intensity);
  const g = Math.floor(170 + (76 - 170) * intensity);
  const b = Math.floor(170 + (60 - 170) * intensity);
  return `rgb(${r}, ${g}, ${b})`;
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

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowWeekday = tomorrowDate.toLocaleDateString(getLocaleForDate(language), {
    weekday: 'short',
  });

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: copy.brandTitle,
          text: `${copy.heroTitle} - ${copy.heroSubtitle}`,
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
      // Cancelado por el usuario o entorno sin portapapeles.
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Izquierda: píldora de clima (#f0f0f0) */}
        <div className="flex shrink-0 items-center">
          {weather.status === 'loading' && (
            <div className="inline-flex items-center gap-1.5 rounded-[40px] bg-[#f0f0f0] px-3 py-1 text-xs font-medium text-stone-700 shadow-xs">
              <span aria-hidden="true">🌡️</span>
              <span>{copy.weatherLoading}</span>
            </div>
          )}

          {weather.status === 'error' && (
            <button
              type="button"
              onClick={onRetryWeather}
              title={copy.weatherRetry}
              className="inline-flex items-center gap-1.5 rounded-[40px] bg-[#f0f0f0] px-3 py-1 text-xs font-medium text-stone-700 shadow-xs transition hover:bg-stone-200"
            >
              <span aria-hidden="true">🌡️</span>
              <span>{copy.weatherError}</span>
            </button>
          )}

          {weather.status === 'success' && (
            <a
              href="https://www.aemet.es/es/eltiempo/prediccion/municipios/malpartida-de-plasencia-id10116"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.weatherTitle}
              className="inline-flex items-center gap-3 rounded-[40px] bg-[#f0f0f0] px-3 py-1 text-xs font-semibold text-[#1f2a24] shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition hover:bg-stone-200 sm:text-sm"
            >
              <span className="inline-flex items-center gap-1">
                <span aria-hidden="true">
                  {weather.data.condition === 'rain' ? '🌧️' : weather.data.condition === 'storm' ? '⛈️' : '☀️'}
                </span>
                <span>{weather.data.temperatureC}°C</span>
              </span>
              {weather.data.tomorrowMaxC !== null && (
                <span className="hidden items-center gap-1 text-stone-600 sm:inline-flex">
                  <span>{tomorrowWeekday}</span>
                  <span>{weather.data.tomorrowMaxC}°</span>
                </span>
              )}
            </a>
          )}
        </div>

        {/* Centro: logo + título en verde #2e5c3d */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-1 py-0.5 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[#2e5c3d]"
        >
          <ImageWithFallback
            src="images/brand/logo-horeca-chinata.svg"
            alt="HORECA"
            className="h-8 w-8 shrink-0 rounded-full"
          />
          <span className="truncate text-base font-extrabold tracking-tight text-[#2e5c3d] sm:text-[1.35rem]">
            {copy.brandTitle}
          </span>
        </button>

        {/* Derecha: idioma, compartir y favoritos con contador rojo */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenLanguageGate}
            aria-label={copy.changeLanguageLabel}
            title={copy.changeLanguageLabel}
            className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-black/5"
          >
            <ImageWithFallback
              src={LANGUAGE_META[language].flagPath}
              alt={LANGUAGE_META[language].name}
              className="h-6 w-6 rounded-full object-cover shadow-xs"
            />
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={copy.shareLabel}
            title={sharedFeedback ? copy.shareCopied : copy.shareLabel}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#3498db] transition hover:scale-105 hover:bg-black/5"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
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
            aria-label={`${copy.favoritesLabel} (${favoritesCount})`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-105 hover:bg-black/5"
          >
            <span
              aria-hidden="true"
              style={{ color: getHeartColor(favoritesCount) }}
              className="text-2xl leading-none"
            >
              ♥
            </span>
            <span className="absolute -top-1 -right-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#e74c3c] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {favoritesCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
