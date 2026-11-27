import type { UiDictionary } from '../data/i18n.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface InstitutionalFooterProps {
  readonly copy: UiDictionary;
}

export function InstitutionalFooter({ copy }: InstitutionalFooterProps) {
  return (
    <footer className="mt-auto bg-white px-4 py-2.5 text-center shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
      <div className="mx-auto max-w-4xl">
        <ImageWithFallback
          src="images/institutional/logos-footer.png"
          alt="Organizaciones participantes"
          className="mx-auto h-10 w-auto max-w-full object-contain sm:h-12"
        />
        <p className="mt-1 text-[10px] text-stone-500">{copy.footerDisclaimer}</p>
      </div>
    </footer>
  );
}
