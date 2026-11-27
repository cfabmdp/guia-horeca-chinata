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

const INSTITUTIONAL_LOGOS = [
  {
    src: 'images/institutional/ayuntamiento.svg',
    alt: 'Ayuntamiento de Malpartida de Plasencia',
  },
  {
    src: 'images/institutional/espacios-digitalex.svg',
    alt: 'Espacios Digitalex',
  },
  {
    src: 'images/institutional/red-cit-circular-fab.svg',
    alt: 'Red CIT Circular FAB',
  },
  {
    src: 'images/institutional/diputacion-caceres.svg',
    alt: 'Diputación de Cáceres',
  },
] as const;

export function LanguageGate({ onSelectLanguage }: LanguageGateProps) {
  const copy = UI_COPY[DEFAULT_LANGUAGE];

  return (
    <div
      id="language-screen"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-stone-900"
    >
      <ImageWithFallback
        src="images/welcome/malpartida-bg.jpg"
        alt="Malpartida de Plasencia"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-black/20" aria-hidden="true" />

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-6">
        <div className="animate-container-entrance w-full max-w-[440px] rounded-[32px] bg-white/40 px-7 py-9 text-center shadow-[0_25px_55px_rgba(0,0,0,0.4)] backdrop-blur-[4px] sm:px-8 sm:py-10">
          <ImageWithFallback
            src="images/brand/logo-horeca-chinata.svg"
            alt="Logo HORECA Chinata"
            className="mx-auto mb-5 h-24 w-24 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)]"
          />

          <p className="mb-7 text-[1.1rem] font-bold text-[#1f2a24] drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)]">
            {copy.selectLanguagePrompt}
          </p>

          <div
            className="mx-auto grid max-w-[250px] grid-cols-2 justify-items-center gap-x-9 gap-y-7"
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
                  className="group h-[88px] w-[88px] cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e5c3d]"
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

      <footer
        aria-label="Organizaciones participantes"
        className="relative z-10 w-full border-t border-white/40 bg-white/92 px-4 py-2.5 backdrop-blur-sm"
      >
        <div className="mx-auto grid max-w-[680px] grid-cols-2 items-center gap-2 sm:grid-cols-4">
          {INSTITUTIONAL_LOGOS.map((logo) => (
            <div key={logo.src} className="flex items-center justify-center">
              <ImageWithFallback
                src={logo.src}
                alt={logo.alt}
                className="h-8 w-auto max-w-full object-contain sm:h-9"
              />
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}
