import type { UiDictionary } from '../data/i18n.ts';

interface FooterProps {
  readonly copy: UiDictionary;
}

export function Footer({ copy }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-xs text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-semibold text-stone-800">{copy.footerNote}</p>
        <p>{copy.footerProvisionalDisclaimer}</p>
      </div>
    </footer>
  );
}
