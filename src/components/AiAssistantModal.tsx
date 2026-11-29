import { useEffect, useRef, useState } from 'react';
import type { UiDictionary } from '../data/i18n.ts';
import type {
  AiAssistantResult,
  AiNavTarget,
  ConversationTurn,
  LanguageCode,
} from '../types/horeca.ts';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
  MUNICIPAL_ACTIVITIES,
  QUE_HACER_COMPANIES,
} from '../data/guideData.ts';
import {
  detectQueryIntents,
  getPrimaryIntent,
  queryAssistant,
  resolveAiNavTarget,
} from '../utils/aiAssistant.ts';

interface AiAssistantModalProps {
  readonly isOpen: boolean;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly onClose: () => void;
  readonly onNavigate: (target: AiNavTarget) => void;
  /** Pre-fills the input with a query and auto-submits on mount (from EntityDetailModal). */
  readonly initialQuery?: string;
  /** Called when the initialQuery has been consumed so the parent can clear it. */
  readonly onInitialQueryConsumed?: () => void;
}

function getEntityDisplayInfo(id: string): { name: string; category: string } | null {
  const all = [...HOSPITALITY_ITEMS, ...ACCOMMODATION_ITEMS, ...QUE_HACER_COMPANIES];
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

function ResultList({
  result,
  copy,
  onNavigate,
  onSuggestion,
}: {
  result: AiAssistantResult;
  copy: UiDictionary;
  onNavigate: (target: AiNavTarget) => void;
  onSuggestion: (q: string) => void;
}) {
  return (
    <div className="space-y-2.5 rounded-[24px] bg-[#eef2ea] p-4">
      <strong className="block text-sm text-[#1f2a24]">{copy.aiResultsTitle}</strong>
      {result.summary && <p className="text-xs text-stone-600">{result.summary}</p>}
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
                <span className="text-sm font-bold text-[#1f2a24]">{info.name}</span>
                <span className="rounded-full bg-[#eef2ea] px-2 py-0.5 text-[10px] font-semibold text-[#2e5c3d]">
                  {info.category}
                </span>
              </div>
            )}
            <p className="mt-0.5 text-xs text-stone-600">{item.reason}</p>
            <span className="mt-1 block text-[11px] font-semibold text-[#2e5c3d]">
              {copy.recommenderClickHint}
            </span>
          </button>
        );
      })}
      {result.suggestions.length > 0 && (
        <div className="pt-1">
          <p className="mb-1.5 text-[11px] font-semibold text-stone-500">{copy.aiSuggestionsLabel}</p>
          <div className="flex flex-wrap gap-1.5">
            {result.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSuggestion(s)}
                className="rounded-[40px] border border-[#2e5c3d]/40 bg-white px-3 py-1 text-[11px] font-semibold text-[#2e5c3d] transition hover:bg-[#2e5c3d] hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AiAssistantModal({
  isOpen,
  language,
  copy,
  onClose,
  onNavigate,
  initialQuery,
  onInitialQueryConsumed,
}: AiAssistantModalProps) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [history, setHistory] = useState<ConversationTurn[]>([]);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialQueryRef = useRef<string | undefined>(undefined);

  // Auto-submit initialQuery when modal opens with one
  useEffect(() => {
    if (!isOpen || !initialQuery || initialQuery === initialQueryRef.current) return;
    initialQueryRef.current = initialQuery;
    setQuery(initialQuery);
    // We defer the submit to the next tick so state is set
    const t = setTimeout(() => {
      onInitialQueryConsumed?.();
    }, 0);
    return () => clearTimeout(t);
  }, [isOpen, initialQuery, onInitialQueryConsumed]);

  useEffect(() => {
    if (!isOpen) {
      abortRef.current?.abort();
      initialQueryRef.current = undefined;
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

  // Scroll to bottom on new turn (scrollIntoView may be absent in test envs)
  useEffect(() => {
    if (history.length > 0 && typeof bottomRef.current?.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history.length]);

  if (!isOpen) return null;

  const previousIntents = history.flatMap((t) =>
    [...detectQueryIntents(t.query)] as string[]
  );
  const lastTurn = history.length > 0 ? history[history.length - 1] : null;
  const lastRecommendedIds = lastTurn?.result.items.map((i) => i.id) ?? [];
  const lastMainIntent = lastTurn
    ? getPrimaryIntent(detectQueryIntents(lastTurn.query) as unknown as string[])
    : null;

  const handleSubmit = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    if (!overrideQuery) setQuery('');

    try {
      const res = await queryAssistant(q, language, controller.signal, {
        previousIntents,
        lastRecommendedIds,
        lastMainIntent,
        seenIds,
      });
      if (!controller.signal.aborted) {
        setHistory((prev) => [...prev, { query: q, result: res }]);
        setSeenIds((prev) => [...new Set([...prev, ...res.items.map((i) => i.id)])]);
        setStatus('done');
        if (overrideQuery) setQuery('');
      }
    } catch {
      if (!controller.signal.aborted) setStatus('done');
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') void handleSubmit();
  };

  const handleSuggestion = (q: string) => {
    void handleSubmit(q);
  };

  const handleClose = () => {
    setHistory([]);
    setQuery('');
    setStatus('idle');
    setSeenIds([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[460px] flex-col overflow-hidden rounded-[32px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 p-6 pb-4">
          <button
            type="button"
            onClick={handleClose}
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

        {/* Scrollable conversation */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
          {history.map((turn, i) => (
            <div key={i} className="space-y-2">
              <p className="rounded-[18px] bg-[#2e5c3d] px-4 py-2 text-sm font-semibold text-white self-end w-fit max-w-[85%] ml-auto">
                {turn.query}
              </p>
              <ResultList
                result={turn.result}
                copy={copy}
                onNavigate={onNavigate}
                onSuggestion={handleSuggestion}
              />
            </div>
          ))}

          {status === 'loading' && (
            <p className="text-center text-sm text-stone-500">{copy.aiLoading}</p>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="shrink-0 flex gap-2 border-t border-stone-100 p-4">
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
            disabled={status === 'loading' || !query.trim()}
            className="rounded-[40px] bg-[#2e5c3d] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1e4029] disabled:opacity-50"
          >
            {status === 'loading' ? '…' : copy.aiSubmit}
          </button>
        </div>
      </div>
    </div>
  );
}
