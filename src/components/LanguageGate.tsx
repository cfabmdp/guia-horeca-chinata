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
    <div
      id="language-screen"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-900 px-4 py-8"
    >
      <ImageWithFallback
        src="images/welcome/malpartida-bg.svg"
        alt="Malpartida de Plasencia"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-black/20" aria-hidden="true" />

      <div className="animate-container-entrance relative z-10 w-[90%] max-w-[460px] rounded-[32px] bg-white/40 px-8 py-10 text-center shadow-[0_25px_55px_rgba(0,0,0,0.4)] backdrop-blur-[4px]">
        <ImageWithFallback
          src="images/brand/logo-horeca-chinata.svg"
          alt="Logo HORECA Chinata"
          className="mx-auto mb-6 h-24 w-24 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)]"
        />

        <p className="mb-8 text-[1.1rem] font-bold text-[#1f2a24] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)]">
          {copy.selectLanguagePrompt}
        </p>

        <div
          className="mx-auto grid max-w-[260px] grid-cols-2 justify-items-center gap-x-10 gap-y-8"
          role="group"
          aria-label={copy.changeLanguageLabel}
        >
          {SUPPORTED_LANGUAGES.map((code) => {
            const meta = LANGUAGE_META[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => onSelectLanguage(code)}
                aria-label={meta.name}
                className="group h-[92px] w-[92px] cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e5c3d]"
              >
                <ImageWithFallback
                  src={meta.flagPath}
                  alt={meta.name}
                  className="h-full w-full rounded-full object-cover shadow-[0_12px_30px_rgba(0,0,0,0.4)] ring-[5px] ring-white/70 transition-all duration-300 group-hover:scale-115 group-hover:rotate-6"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
