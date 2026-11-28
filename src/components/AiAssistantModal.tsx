import { useEffect, useRef, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type {
  AiAssistantResult,
  AiNavTarget,
  LanguageCode,
} from '../types/horeca.ts';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
  MUNICIPAL_ACTIVITIES,
  QUE_HACER_COMPANIES,
} from '../data/guideData.ts';
import { queryAssistant, resolveAiNavTarget } from '../utils/aiAssistant.ts';

interface AiAssistantModalProps {
  readonly isOpen: boolean;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly onClose: () => void;
  readonly onNavigate: (target: AiNavTarget) => void;
}

// Lightweight lookup for display info (name + category) from any catalog id
function getEntityDisplayInfo(id: string): { name: string; category: string } | null {
  const all = [
    ...HOSPITALITY_ITEMS,
    ...ACCOMMODATION_ITEMS,
    ...QUE_HACER_COMPANIES,
  ];
  const entity = all.find((e) => e.id === id);
  if (entity) return { name: entity.name, category: entity.categoryKey };

  for (const activity of MUNICIPAL_ACTIVITIES) {
    if (activity.id === id) return { name: activity.title.es, category: 'actividad' };
    const allCards = [
      ...(activity.sub1.cards ?? []),
      ...(activity.sub2?.cards ?? []),
      ...(activity.directCards ?? []),
    ];
    const card = allCards.find((c) => c.id === id);
    if (card) return { name: card.title.es, category: 'actividad' };
  }
  return null;
}

export function AiAssistantModal({
  isOpen,
  language,
  copy,
  onClose,
  onNavigate,
}: AiAssistantModalProps) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<AiAssistantResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!isOpen) {
      abortRef.current?.abort();
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      window.removeEventListener('keydown', handleKey);
      clearTimeout(focusTimer);
      abortRef.current?.abort();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    const q = query.trim();
    if (!q) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setResult(null);

    try {
      const res = await queryAssistant(q, language, controller.signal);
      if (!controller.signal.aborted) {
        setResult(res);
        setStatus('done');
      }
    } catch {
      if (!controller.signal.aborted) {
        setStatus('error');
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') void handleSubmit();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-[32px] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.backButton}
            className="flex shrink-0 items-center gap-1.5 rounded-[40px] bg-stone-100 px-3.5 py-2 text-sm font-bold text-stone-700 hover:bg-stone-200"
          >
            <span aria-hidden="true">←</span>
            <span>{copy.backButton}</span>
          </button>
          <h3
            id="ai-modal-title"
            className="flex-1 text-center text-lg font-bold text-[#2e5c3d]"
          >
            {copy.aiModalTitle}
          </h3>
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={copy.aiInputPlaceholder}
            className="flex-1 rounded-[40px] border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#2e5c3d] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={status === 'loading' || query.trim() === ''}
            className="rounded-[40px] bg-[#2e5c3d] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1e4029] disabled:opacity-50"
          >
            {status === 'loading' ? '…' : copy.aiSubmit}
          </button>
        </div>

        {/* Loading */}
        {status === 'loading' && (
          <p className="mt-4 text-center text-sm text-stone-500">{copy.aiLoading}</p>
        )}

        {/* Error */}
        {status === 'error' && (
          <p className="mt-4 text-center text-sm text-red-600">{copy.aiError}</p>
        )}

        {/* Results */}
        {status === 'done' && result && (
          <div className="mt-4 space-y-2.5 rounded-[24px] bg-[#eef2ea] p-4">
            {result.isAiFallback && (
              <div className="mb-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs text-amber-700">
                ⚠️ {copy.aiFallbackBanner}
              </div>
            )}
            <strong className="block text-sm text-[#1f2a24]">{copy.aiResultsTitle}</strong>
            {result.summary && (
              <p className="text-xs text-stone-600">{result.summary}</p>
            )}
            {result.items.length === 0 && (
              <p className="text-sm text-stone-600">{copy.aiNoResults}</p>
            )}
            {result.items.map((item) => {
              const info = getEntityDisplayInfo(item.id);
              const navTarget = resolveAiNavTarget(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(navTarget)}
                  className="block w-full rounded-[20px] border-l-4 border-[#2e5c3d] bg-white p-3 text-left transition hover:translate-x-1 hover:bg-stone-50"
                >
                  {info && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#1f2a24]">{info.name}</span>
                      <span className="rounded-full bg-[#eef2ea] px-2 py-0.5 text-[10px] font-semibold text-[#2e5c3d]">
                        {info.category}
                      </span>
                    </div>
                  )}
                  <p className="mt-0.5 text-xs text-stone-600">{item.reason}</p>
                  <span className="mt-1 block text-[11px] font-semibold text-[#2e5c3d]">
                    🔍 {copy.recommenderClickHint}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
