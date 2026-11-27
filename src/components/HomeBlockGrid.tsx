import type { BlockDefinition, BlockId, LanguageCode } from '../types/horeca.ts';
import { BlockIcon } from './BlockIcon.tsx';

interface HomeBlockGridProps {
  readonly blocks: readonly BlockDefinition[];
  readonly language: LanguageCode;
  readonly onSelectBlock: (blockId: BlockId) => void;
}

export function HomeBlockGrid({ blocks, language, onSelectBlock }: HomeBlockGridProps) {
  return (
    <section aria-label="Bloques principales" className="mx-auto max-w-4xl">
      <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
        {blocks.map((block) => (
          <button
            key={block.id}
            type="button"
            onClick={() => onSelectBlock(block.id)}
            style={{ backgroundColor: block.colorHex }}
            className="group flex flex-col overflow-hidden rounded-[20px] text-left shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5c3d]"
          >
            <div className="flex w-full items-center justify-center bg-white/20 px-4 py-6 sm:py-9">
              <BlockIcon
                blockId={block.id}
                className="h-12 w-12 text-white drop-shadow-xs transition-transform duration-200 group-hover:scale-105 sm:h-16 sm:w-16"
              />
            </div>

            <div className="flex flex-1 items-center justify-center px-3 py-4 text-center sm:px-5 sm:py-5">
              <span className="text-base font-bold leading-snug text-white drop-shadow-xs sm:text-xl">
                {block.title[language]}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
