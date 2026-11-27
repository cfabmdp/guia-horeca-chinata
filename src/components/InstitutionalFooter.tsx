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
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 shadow-[0_-4px_16px_rgba(0,0,0,0.05)] backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-3 py-2 sm:px-6">
        <div className="grid grid-cols-2 items-center gap-2 sm:grid-cols-4 sm:gap-3">
          {INSTITUTIONAL_LOGOS.map((logo) => (
            <div key={logo.src} className="flex items-center justify-center">
              <ImageWithFallback
                src={logo.src}
                alt={logo.alt}
                className="h-8 w-auto max-w-full object-contain sm:h-10"
              />
            </div>
          ))}
        </div>
        <p className="mt-1 hidden text-center text-[10px] text-stone-500 sm:block">
          {copy.footerProvisionalDisclaimer}
        </p>
      </div>
    </footer>
  );
}
