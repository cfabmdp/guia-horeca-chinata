import { useEffect, useMemo, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type { BlockDefinition, GuideItem, LanguageCode } from '../types/horeca.ts';
import { BlockIcon } from './BlockIcon.tsx';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';

interface BlockDetailViewProps {
  readonly block: BlockDefinition;
  readonly items: readonly GuideItem[];
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onBack: () => void;
  readonly onToggleFavorite: (id: string) => void;
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  es: 'es-ES',
  en: 'en-GB',
  fr: 'fr-FR',
  pt: 'pt-PT',
};

export function BlockDetailView({
  block,
  items,
  language,
  copy,
  favoriteIds,
  onBack,
  onToggleFavorite,
}: BlockDetailViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (!map.has(item.categoryKey)) {
        map.set(item.categoryKey, item.categoryLabel[language]);
      }
    }
    return Array.from(map.entries());
  }, [items, language]);

  const filteredItems = useMemo(
    () =>
      selectedCategory === 'all'
        ? items
        : items.filter((item) => item.categoryKey === selectedCategory),
    [items, selectedCategory]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [block.id]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = [
      block.title[language],
      block.subtitle[language],
      ...filteredItems.map((item) => `${item.title[language]}. ${item.summary[language]}`),
    ].join('. ');

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = SPEECH_LANG_MAP[language];
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-24">
      {/* Cabecera sticky con el color exacto del bloque */}
      <header
        style={{ backgroundColor: block.colorHex }}
        className="sticky top-0 z-40 shadow-sm"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 text-white sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full bg-white/20 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/30"
          >
            {copy.backButton}
          </button>

          <h1 className="truncate text-center text-base font-bold sm:text-xl">
            {block.title[language]}
          </h1>

          <button
            type="button"
            onClick={handleToggleSpeech}
            aria-pressed={isSpeaking}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/30"
          >
            <span aria-hidden="true">{isSpeaking ? '⏹' : '🔊'}</span>
            <span>{isSpeaking ? copy.stopReading : copy.readAloud}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        {/* Tarjeta blanca introductoria */}
        <section className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-xs">
          <div
            style={{ backgroundColor: block.colorHex }}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
          >
            <BlockIcon blockId={block.id} className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-900">{block.title[language]}</h2>
            <p className="mt-0.5 text-sm text-stone-600">{block.subtitle[language]}</p>
          </div>
        </section>

        {/* Barra blanca de filtro */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-3.5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
            {copy.filterSectionTitle}
          </span>

          <select
            aria-label={copy.filterSectionTitle}
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="rounded-full border border-stone-300 bg-stone-50 px-4 py-1.5 text-sm font-medium text-stone-800 focus:border-[#2e5c3d] focus:outline-none"
          >
            <option value="all">{copy.filterAllCategories}</option>
            {categories.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </section>

        {/* Tarjetas con foto de fondo */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
        </section>
      </main>
    </div>
  );
}
