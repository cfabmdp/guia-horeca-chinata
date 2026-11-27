import { LANGUAGE_META, SUPPORTED_LANGUAGES, type UiDictionary } from '../data/i18n.ts';
import type { BlockDefinition, BlockId, LanguageCode } from '../types/horeca.ts';

interface HeaderProps {
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly blocks: readonly BlockDefinition[];
  readonly activeBlock: BlockId | 'all';
  readonly favoritesCount: number;
  readonly onSelectLanguage: (lang: LanguageCode) => void;
  readonly onSelectBlock: (block: BlockId | 'all') => void;
}

export function Header({
  language,
  copy,
  blocks,
  activeBlock,
  favoritesCount,
  onSelectLanguage,
  onSelectBlock,
}: HeaderProps) {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-2 text-center text-xs font-medium text-amber-950">
        {copy.provisionalBanner}
      </div>

      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
              {copy.brandTitle}
            </p>
            <p className="text-xs text-stone-600">{copy.brandSubtitle}</p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={copy.languageSelectorLabel}
          >
            {SUPPORTED_LANGUAGES.map((code) => {
              const active = code === language;
              const meta = LANGUAGE_META[code];
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectLanguage(code)}
                  aria-pressed={active}
                  aria-label={meta.name}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 ${
                    active
                      ? 'bg-red-800 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {meta.short}
                </button>
              );
            })}
          </div>
        </div>

        <nav aria-label="Navegación principal" className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectBlock('all')}
            aria-pressed={activeBlock === 'all'}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 ${
              activeBlock === 'all'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {copy.navAllBlocks}
          </button>

          {blocks.map((block) => {
            const active = activeBlock === block.id;
            return (
              <button
                key={block.id}
                type="button"
                onClick={() => onSelectBlock(block.id)}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 ${
                  active
                    ? 'bg-red-800 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {block.title[language]}
              </button>
            );
          })}

          <a
            href="#recommender"
            className="rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          >
            {copy.navRecommender}
          </a>

          <a
            href="#favorites"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          >
            <span>{copy.navFavorites}</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-red-100 px-1.5 py-0.5 text-xs font-bold text-red-900">
              {favoritesCount}
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}
