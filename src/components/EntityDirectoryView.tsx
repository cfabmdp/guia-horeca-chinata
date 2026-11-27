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

const DORMIR_CATEGORY_KEYS = ['casa-rural', 'hotel-hostal', 'camping-caravanas'] as const;
const DORMIR_SERVICE_KEYS = ['parking', 'wifi', 'pool'] as const;

type DormirCategoryKey = (typeof DORMIR_CATEGORY_KEYS)[number];
type DormirServiceKey = (typeof DORMIR_SERVICE_KEYS)[number];

export function EntityDirectoryView({
  blockId,
  items,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
}: EntityDirectoryViewProps) {
  const [comerFilter, setComerFilter] = useState<string>('all');
  const [dormirActive, setDormirActive] = useState<ReadonlySet<string>>(new Set());

  const isComer = blockId === 'donde-comer-y-beber';

  const toggleDormir = (key: string) => {
    setDormirActive((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const filteredItems = useMemo(() => {
    if (isComer) {
      if (comerFilter === 'all') return items;
      return items.filter((item) => item.categoryKey === comerFilter);
    }

    const selectedCats = DORMIR_CATEGORY_KEYS.filter((k) => dormirActive.has(k));
    const selectedSvcs = DORMIR_SERVICE_KEYS.filter((k) => dormirActive.has(k));

    return items.filter((item) => {
      const catOk = selectedCats.length === 0 || selectedCats.includes(item.categoryKey as DormirCategoryKey);
      const svcOk = selectedSvcs.every((svc) => {
        if (svc === 'parking') return Boolean(item.services?.parking);
        if (svc === 'wifi') return Boolean(item.services?.wifi);
        if (svc === 'pool') return Boolean(item.services?.pool);
        return false;
      });
      return catOk && svcOk;
    });
  }, [comerFilter, dormirActive, isComer, items]);

  const dormirChipLabel: Record<DormirCategoryKey | DormirServiceKey, string> = {
    'casa-rural': copy.dormirFilters.casaRural,
    'hotel-hostal': copy.dormirFilters.hotelHostal,
    'camping-caravanas': copy.dormirFilters.campingCaravanas,
    parking: copy.dormirFilters.parking,
    wifi: copy.dormirFilters.wifi,
    pool: copy.dormirFilters.pool,
  };

  const dormirChipIcon: Record<DormirCategoryKey | DormirServiceKey, string> = {
    'casa-rural': '🏡',
    'hotel-hostal': '🏨',
    'camping-caravanas': '⛺',
    parking: '🅿️',
    wifi: '📶',
    pool: '🏊',
  };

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
      <div className="flex flex-col items-start gap-2 rounded-[20px] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#5a6b5e]">
          {isComer ? copy.comerSectionTitle : copy.dormirSectionTitle}
        </span>

        {isComer ? (
          <select
            aria-label={copy.comerSectionTitle}
            value={comerFilter}
            onChange={(event) => setComerFilter(event.target.value)}
            className="rounded-[40px] border border-stone-300 bg-[#f8f9f5] px-4 py-2 text-xs font-semibold text-[#1f2a24] focus:border-[#2e5c3d] focus:outline-none sm:text-sm"
          >
            <option value="all">{copy.comerFilters.all}</option>
            <option value="desayuno">{copy.comerFilters.desayuno}</option>
            <option value="restaurante">{copy.comerFilters.restaurante}</option>
            <option value="bar">{copy.comerFilters.bar}</option>
            <option value="pub">{copy.comerFilters.pub}</option>
          </select>
        ) : (
          <div className="w-full space-y-2">
            {/* Chips de categoría */}
            <div className="flex flex-wrap gap-1.5">
              {DORMIR_CATEGORY_KEYS.map((key) => {
                const isActive = dormirActive.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleDormir(key)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1 rounded-[40px] border px-3 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-[#2e5c3d] bg-[#2e5c3d] text-white'
                        : 'border-stone-300 bg-[#f8f9f5] text-[#1f2a24] hover:border-[#2e5c3d]'
                    }`}
                  >
                    <span aria-hidden="true">{dormirChipIcon[key]}</span>
                    <span>{dormirChipLabel[key]}</span>
                  </button>
                );
              })}
            </div>
            {/* Chips de servicios */}
            <div className="flex flex-wrap gap-1.5">
              {DORMIR_SERVICE_KEYS.map((key) => {
                const isActive = dormirActive.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleDormir(key)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1 rounded-[40px] border px-3 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-[#2e5c3d] bg-[#2e5c3d] text-white'
                        : 'border-stone-300 bg-[#f8f9f5] text-[#1f2a24] hover:border-[#2e5c3d]'
                    }`}
                  >
                    <span aria-hidden="true">{dormirChipIcon[key]}</span>
                    <span>{dormirChipLabel[key]}</span>
                  </button>
                );
              })}
            </div>
            {/* Botón limpiar */}
            {dormirActive.size > 0 && (
              <button
                type="button"
                onClick={() => setDormirActive(new Set())}
                className="text-xs font-semibold text-[#2e5c3d] underline underline-offset-2 transition hover:text-[#1f4a2e]"
              >
                {copy.dormirFiltersClear}
              </button>
            )}
          </div>
        )}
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
