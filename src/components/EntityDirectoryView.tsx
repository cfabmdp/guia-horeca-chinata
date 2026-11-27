import { useMemo, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type { BlockId, EntityCardItem, LanguageCode } from '../types/horeca.ts';
import { BlockIcon } from './BlockIcon.tsx';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';

interface EntityDirectoryViewProps {
  readonly blockId: Extract<BlockId, 'donde-comer-y-beber' | 'donde-dormir'>;
  readonly items: readonly EntityCardItem[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
}

export function EntityDirectoryView({
  blockId,
  items,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
}: EntityDirectoryViewProps) {
  const [filterValue, setFilterValue] = useState<string>('all');

  const isComer = blockId === 'donde-comer-y-beber';

  const filteredItems = useMemo(() => {
    if (filterValue === 'all') return items;

    if (isComer) {
      return items.filter((item) => item.categoryKey === filterValue);
    }

    if (filterValue === 'parking') return items.filter((item) => Boolean(item.services?.parking));
    if (filterValue === 'wifi') return items.filter((item) => Boolean(item.services?.wifi));
    if (filterValue === 'pool') return items.filter((item) => Boolean(item.services?.pool));
    return items.filter((item) => item.categoryKey === filterValue);
  }, [filterValue, isComer, items]);

  return (
    <div className="space-y-4">
      {/* Tarjeta blanca introductoria */}
      <div className="flex items-center gap-4 rounded-[20px] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <BlockIcon
          blockId={blockId}
          className={`h-10 w-10 shrink-0 ${isComer ? 'text-[#C2603A]' : 'text-[#e8c45a]'}`}
        />
        <p className="text-sm leading-snug text-[#5a6b5e]">
          {isComer ? copy.comerIntro : copy.dormirIntro}
        </p>
      </div>

      {/* Barra blanca de filtro */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#5a6b5e]">
          {isComer ? copy.comerSectionTitle : copy.dormirSectionTitle}
        </span>

        <select
          aria-label={isComer ? copy.comerSectionTitle : copy.dormirSectionTitle}
          value={filterValue}
          onChange={(event) => setFilterValue(event.target.value)}
          className="rounded-[40px] border border-stone-300 bg-[#f8f9f5] px-4 py-2 text-xs font-semibold text-[#1f2a24] focus:border-[#2e5c3d] focus:outline-none sm:text-sm"
        >
          {isComer ? (
            <>
              <option value="all">{copy.comerFilters.all}</option>
              <option value="desayuno">{copy.comerFilters.desayuno}</option>
              <option value="restaurante">{copy.comerFilters.restaurante}</option>
              <option value="bar">{copy.comerFilters.bar}</option>
              <option value="pub">{copy.comerFilters.pub}</option>
            </>
          ) : (
            <>
              <option value="all">{copy.dormirFilters.all}</option>
              <option value="casa-rural">{copy.dormirFilters.casaRural}</option>
              <option value="hotel-hostal">{copy.dormirFilters.hotelHostal}</option>
              <option value="camping-caravanas">{copy.dormirFilters.campingCaravanas}</option>
              <option value="parking">{copy.dormirFilters.parking}</option>
              <option value="wifi">{copy.dormirFilters.wifi}</option>
              <option value="pool">{copy.dormirFilters.pool}</option>
            </>
          )}
        </select>
      </div>

      {/* Tarjetas visuales */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {filteredItems.map((item) => (
          <PlacePhotoCard
            key={item.id}
            item={item}
            language={language}
            copy={copy}
            isFavorite={favoriteIds.includes(item.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  );
}
