import type { BlockDefinition, BlockId, LanguageCode } from '../types/horeca.ts';
import { BlockIcon } from './BlockIcon.tsx';

interface HomeBlockGridProps {
  readonly blocks: readonly BlockDefinition[];
  readonly language: LanguageCode;
  readonly onSelectBlock: (blockId: BlockId) => void;
}

export function HomeBlockGrid({ blocks, language, onSelectBlock }: HomeBlockGridProps) {
  return (
    <section aria-label="Bloques principales" className="mx-auto w-full max-w-4xl px-3">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        {blocks.map((block) => (
          <button
            key={block.id}
            type="button"
            onClick={() => onSelectBlock(block.id)}
            style={{ backgroundColor: block.colorHex }}
            className="group flex min-h-[145px] flex-col overflow-hidden rounded-[20px] text-white shadow-[0_5px_15px_rgba(0,0,0,0.12)] transition duration-200 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-[0_18px_28px_-8px_rgba(0,0,0,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5c3d] sm:min-h-[175px]"
          >
            <div className="flex h-[85px] w-full items-center justify-center bg-white/25 sm:h-[105px]">
              <BlockIcon
                blockId={block.id}
                className="h-11 w-11 text-white transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14"
              />
            </div>

            <div className="flex flex-1 items-center justify-center px-2.5 py-3 text-center">
              <span className="text-base font-extrabold leading-tight text-white sm:text-lg">
                {block.title[language]}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
