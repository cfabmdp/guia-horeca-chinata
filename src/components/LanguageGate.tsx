import {
  DEFAULT_LANGUAGE,
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  UI_COPY,
} from '../data/i18n.ts';
import type { LanguageCode } from '../types/horeca.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface LanguageGateProps {
  readonly onSelectLanguage: (language: LanguageCode) => void;
}

export function LanguageGate({ onSelectLanguage }: LanguageGateProps) {
  const copy = UI_COPY[DEFAULT_LANGUAGE];

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-900 px-4 py-8">
      <ImageWithFallback
        src="images/welcome/malpartida-bg.svg"
        alt="Malpartida de Plasencia"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-stone-950/35" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md rounded-[28px] border border-white/50 bg-white/82 p-7 text-center shadow-2xl backdrop-blur-md sm:p-9">
        <div className="mx-auto flex flex-col items-center">
          <ImageWithFallback
            src="images/brand/logo-horeca-chinata.svg"
            alt={copy.welcomeTitle}
            className="h-20 w-20 rounded-full shadow-md"
          />
          <h1 className="mt-4 text-lg font-extrabold tracking-wide text-[#2e5c3d] sm:text-xl">
            {copy.welcomeTitle}
          </h1>
          <p className="mt-0.5 text-xs font-semibold tracking-[0.18em] text-stone-700">
            {copy.welcomeSubtitle}
          </p>
        </div>

        <p className="mt-6 text-sm font-semibold text-stone-800">{copy.selectLanguagePrompt}</p>

        <div
          className="mx-auto mt-5 grid max-w-[260px] grid-cols-2 gap-5"
          role="group"
          aria-label={copy.languageSelectorLabel}
        >
          {SUPPORTED_LANGUAGES.map((code) => {
            const meta = LANGUAGE_META[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => onSelectLanguage(code)}
                aria-label={meta.name}
                className="group flex flex-col items-center gap-2 rounded-2xl p-2 transition hover:scale-105 hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5c3d]"
              >
                <span className="h-20 w-20 overflow-hidden rounded-full shadow-md ring-2 ring-white transition group-hover:ring-[#2e5c3d]">
                  <ImageWithFallback
                    src={meta.flagPath}
                    alt={meta.name}
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="text-xs font-bold tracking-wider text-stone-800">{meta.short}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-[11px] font-medium text-stone-600">
          {copy.welcomeProvisionalNote}
        </p>
      </div>
    </div>
  );
}
