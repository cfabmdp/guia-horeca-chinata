import { useMemo, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type { BlockId, EntityCardItem, LanguageCode } from '../types/horeca.ts';
import { BlockIcon } from './BlockIcon.tsx';
import { EntityDetailModal } from './EntityDetailModal.tsx';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';

interface EntityDirectoryViewProps {
  readonly blockId: Extract<BlockId, 'donde-comer-y-beber' | 'donde-dormir'>;
  readonly items: readonly EntityCardItem[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
  readonly onAskAssistant?: (query: string) => void;
}

const COMER_CATEGORY_KEYS = ['restaurante', 'bar', 'pub'] as const;
const DORMIR_CATEGORY_KEYS = ['casa-rural', 'hotel-hostal', 'camping-caravanas'] as const;
const DORMIR_SERVICE_KEYS = ['parking', 'wifi', 'pool'] as const;

type ComerCategoryKey = (typeof COMER_CATEGORY_KEYS)[number];
type DormirCategoryKey = (typeof DORMIR_CATEGORY_KEYS)[number];
type DormirServiceKey = (typeof DORMIR_SERVICE_KEYS)[number];

export function EntityDirectoryView({
  blockId,
  items,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
  onAskAssistant,
}: EntityDirectoryViewProps) {
  const [comerActive, setComerActive] = useState<ReadonlySet<string>>(new Set());
  const [dormirActive, setDormirActive] = useState<ReadonlySet<string>>(new Set());
  const [detailItem, setDetailItem] = useState<EntityCardItem | null>(null);

  const isComer = blockId === 'donde-comer-y-beber';

  const toggleComer = (key: string) => {
    setComerActive((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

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
      if (comerActive.size === 0) return items;
      return items.filter((item) => comerActive.has(item.categoryKey));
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
  }, [comerActive, dormirActive, isComer, items]);

  const comerChipLabel: Record<ComerCategoryKey, string> = {
    restaurante: copy.comerFilters.restaurante,
    bar: copy.comerFilters.bar,
    pub: copy.comerFilters.pub,
  };

  const comerChipIcon: Record<ComerCategoryKey, string> = {
    restaurante: '🍽️',
    bar: '☕',
    pub: '🍻',
  };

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
          <div className="w-full space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {COMER_CATEGORY_KEYS.map((key) => {
                const isActive = comerActive.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleComer(key)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1 rounded-[40px] border px-3 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-[#C2603A] bg-[#C2603A] text-white'
                        : 'border-stone-300 bg-[#f8f9f5] text-[#1f2a24] hover:border-[#C2603A]'
                    }`}
                  >
                    <span aria-hidden="true">{comerChipIcon[key]}</span>
                    <span>{comerChipLabel[key]}</span>
                  </button>
                );
              })}
            </div>
            {comerActive.size > 0 && (
              <button
                type="button"
                onClick={() => setComerActive(new Set())}
                className="text-xs font-semibold text-[#C2603A] underline underline-offset-2 transition hover:text-[#9e4a28]"
              >
                {copy.comerFiltersClear}
              </button>
            )}
          </div>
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
            onOpenDetail={setDetailItem}
          />
        ))}
      </div>

      <EntityDetailModal
        item={detailItem}
        language={language}
        copy={copy}
        onClose={() => setDetailItem(null)}
        onAskAssistant={onAskAssistant}
      />
    </div>
  );
}
