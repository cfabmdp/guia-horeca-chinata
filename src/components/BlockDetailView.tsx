import { useEffect, useRef, useState } from 'react';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
} from '../data/guideData.ts';
import { shuffleItems } from '../utils/shuffle.ts';
import type { UiDictionary } from '../data/i18n.ts';
import type {
  BlockDefinition,
  EntityCardItem,
  LanguageCode,
  VisualActivityCard,
} from '../types/horeca.ts';
import { getSpeechLangCode } from '../utils/recommender.ts';
import { ActivityDetailModal } from './ActivityDetailModal.tsx';
import { ActivityVisualCard } from './ActivityVisualCard.tsx';
import { ConoceMalpartidaView } from './ConoceMalpartidaView.tsx';
import { EntityDetailModal } from './EntityDetailModal.tsx';
import { EntityDirectoryView } from './EntityDirectoryView.tsx';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';
import { QueHacerView } from './QueHacerView.tsx';

interface BlockDetailViewProps {
  readonly block?: BlockDefinition;
  readonly isFavoritesView?: boolean;
  readonly allFavoritableItems: readonly EntityCardItem[];
  readonly allFavoritableActivityCards: readonly VisualActivityCard[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onBack: () => void;
  readonly onToggleFavorite: (id: string) => void;
  readonly scrollToActivityId?: string;
  readonly scrollToSubKey?: string;
  readonly onAskAssistant?: (query: string) => void;
}

export function BlockDetailView({
  block,
  isFavoritesView = false,
  allFavoritableItems,
  allFavoritableActivityCards,
  language,
  copy,
  favoriteIds,
  onBack,
  onToggleFavorite,
  scrollToActivityId,
  scrollToSubKey,
  onAskAssistant,
}: BlockDetailViewProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const contentRef = useRef<HTMLElement | null>(null);
  const [shuffledHospitality] = useState(() => shuffleItems(HOSPITALITY_ITEMS));
  const [shuffledAccommodation] = useState(() => shuffleItems(ACCOMMODATION_ITEMS));
  const [favDetailItem, setFavDetailItem] = useState<EntityCardItem | null>(null);
  const [favActivityDetail, setFavActivityDetail] = useState<VisualActivityCard | null>(null);

  const headerColor = isFavoritesView ? '#f8b195' : (block?.colorHex ?? '#2e5c3d');
  const headerTitle = isFavoritesView ? copy.favoritesTitle : (block?.title[language] ?? '');

  useEffect(() => {
    setIsSpeaking(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [block?.id, isFavoritesView, language]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const rawVisibleText =
      contentRef.current?.innerText || contentRef.current?.textContent || '';
    const cleanedVisibleText = rawVisibleText.replace(/\s+/g, ' ').trim();
    const contentText = cleanedVisibleText
      ? `${headerTitle}. ${cleanedVisibleText}`
      : `${headerTitle}. ${block?.subtitle[language] ?? ''}`;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(contentText);
    utterance.lang = getSpeechLangCode(language);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const favoriteItems = allFavoritableItems.filter((item) => favoriteIds.includes(item.id));
  const favoriteActivityCards = allFavoritableActivityCards.filter((card) =>
    favoriteIds.includes(card.id)
  );
  const totalFavoritesShown = favoriteItems.length + favoriteActivityCards.length;

  return (
    <div className="animate-app-entrance flex-1 bg-[#f8f9f5]">
      {/* Cabecera interior sticky con color del bloque y borde inferior redondeado */}
      <header
        style={{ backgroundColor: headerColor }}
        className="sticky top-0 z-40 rounded-b-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.1)]"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3.5 text-white sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-[40px] border-2 border-white/70 bg-white/22 px-3.5 py-1.5 text-sm font-bold text-white transition hover:-translate-x-0.5 hover:bg-white/38"
          >
            <span aria-hidden="true">←</span>
            <span>{copy.backButton}</span>
          </button>

          <h1 className="flex-1 truncate text-lg font-bold text-white sm:text-xl">{headerTitle}</h1>

          <button
            type="button"
            onClick={handleToggleSpeech}
            aria-pressed={isSpeaking}
            className={`inline-flex items-center gap-1.5 rounded-[40px] px-3 py-1.5 text-xs font-semibold text-white transition ${
              isSpeaking ? 'bg-red-700/80' : 'bg-white/20 hover:bg-white/35'
            }`}
          >
            <span aria-hidden="true">{isSpeaking ? '⏹' : '🔊'}</span>
            <span>{isSpeaking ? copy.stopReading : copy.readAloud}</span>
          </button>
        </div>
      </header>

      <main ref={contentRef} className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {isFavoritesView ? (
          totalFavoritesShown === 0 ? (
            <div className="rounded-[20px] border border-[#cbd5e1] bg-white p-6 text-center text-sm text-[#5a6b5e]">
              {copy.favoritesEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {favoriteItems.map((item) => (
                <PlacePhotoCard
                  key={item.id}
                  item={item}
                  language={language}
                  copy={copy}
                  isFavorite={true}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={setFavDetailItem}
                />
              ))}
              {favoriteActivityCards.map((card) => (
                <ActivityVisualCard
                  key={card.id}
                  card={card}
                  language={language}
                  copy={copy}
                  isFavorite={true}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={setFavActivityDetail}
                />
              ))}
            </div>
          )
        ) : block?.id === 'conoce-malpartida' ? (
          <ConoceMalpartidaView language={language} copy={copy} />
        ) : block?.id === 'que-hacer' ? (
          <QueHacerView
            language={language}
            copy={copy}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
            scrollToActivityId={scrollToActivityId}
            scrollToSubKey={scrollToSubKey}
            onAskAssistant={onAskAssistant}
          />
        ) : block?.id === 'donde-comer-y-beber' ? (
          <EntityDirectoryView
            blockId="donde-comer-y-beber"
            items={shuffledHospitality}
            language={language}
            copy={copy}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
            onAskAssistant={onAskAssistant}
          />
        ) : block?.id === 'donde-dormir' ? (
          <EntityDirectoryView
            blockId="donde-dormir"
            items={shuffledAccommodation}
            language={language}
            copy={copy}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
            onAskAssistant={onAskAssistant}
          />
        ) : null}
      </main>

      {/* Modales de detalle para favoritos */}
      <EntityDetailModal
        item={favDetailItem}
        language={language}
        copy={copy}
        onClose={() => setFavDetailItem(null)}
        onAskAssistant={onAskAssistant}
      />
      <ActivityDetailModal
        card={favActivityDetail}
        language={language}
        copy={copy}
        onClose={() => setFavActivityDetail(null)}
        onAskAssistant={onAskAssistant}
      />
    </div>
  );
}
