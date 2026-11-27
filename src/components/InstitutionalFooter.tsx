import type { UiDictionary } from '../data/i18n.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface InstitutionalFooterProps {
  readonly copy: UiDictionary;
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

export function InstitutionalFooter({ copy }: InstitutionalFooterProps) {
  return (
    <footer className="mt-auto bg-white px-4 py-2.5 text-center shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
      <div className="mx-auto max-w-4xl">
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
        <p className="mt-1 text-[10px] text-stone-500">{copy.footerDisclaimer}</p>
      </div>
    </footer>
  );
}
