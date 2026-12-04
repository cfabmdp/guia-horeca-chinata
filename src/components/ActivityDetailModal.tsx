import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { UiDictionary } from '../data/i18n.ts';
import type { LanguageCode, VisualActivityCard } from '../types/horeca.ts';
import { trackEvent } from '../utils/analytics.ts';
import { triggerShare } from '../utils/shareAction.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface ActivityDetailModalProps {
  readonly card: VisualActivityCard | null;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly onClose: () => void;
  readonly onAskAssistant?: (query: string) => void;
}

export function ActivityDetailModal({
  card,
  language,
  copy,
  onClose,
  onAskAssistant,
}: ActivityDetailModalProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setShared(false);
    if (card) trackEvent('activity_open', { id: card.id });
  }, [card?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!card) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [card, onClose]);

  useEffect(() => {
    if (!card) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [card]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [card?.id]);

  if (!card) return null;

  const isRoute = card.id.startsWith('ruta-');
  const mapsHref =
    card.lat !== undefined && card.lng !== undefined
      ? `https://www.google.com/maps/dir/?api=1&destination=${card.lat},${card.lng}`
      : undefined;

  const handleAsk = () => {
    onAskAssistant?.(card.title[language]);
    onClose();
  };

  const handleShare = async () => {
    trackEvent('action_share', { id: card.id });
    const result = await triggerShare(card.title[language], card.description[language], window.location.href);
    if (result === 'copied') {
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image header */}
        <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-52">
          <ImageWithFallback
            src={card.imagePath}
            alt={card.title[language]}
            className="h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.detailClose}
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-[4px] transition hover:bg-black/75"
          >
            <span aria-hidden="true" className="text-base leading-none">✕</span>
          </button>
          <span className="absolute bottom-3 left-3 rounded-[40px] bg-[#2e5c3d] px-3 py-1 text-[11px] font-bold text-white">
            {card.badge[language]}
          </span>
        </div>

        {/* Body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-4">
          <h2
            id="activity-detail-title"
            className="text-xl font-bold leading-tight text-[#1f2a24]"
          >
            {card.title[language]}
          </h2>

          <p className="text-sm leading-relaxed text-stone-700">{card.description[language]}</p>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('action_directions', { id: card.id })}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
              >
                <span aria-hidden="true">📍</span>
                <span>{isRoute ? copy.actionWikiloc : copy.actionDirections}</span>
              </a>
            )}
            {card.phone && (
              <a
                href={`tel:${card.phone}`}
                onClick={() => trackEvent('action_call', { id: card.id })}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
              >
                <span aria-hidden="true">📞</span>
                <span>{copy.actionCall}</span>
              </a>
            )}
            {card.externalUrl && (
              <a
                href={card.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('action_external_link', { id: card.id })}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
              >
                <span aria-hidden="true">🌐</span>
                <span>{isRoute ? copy.actionWikiloc : copy.actionWeb}</span>
              </a>
            )}
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
            >
              <span aria-hidden="true">🔗</span>
              <span>{shared ? copy.shareCopied : copy.shareLabel}</span>
            </button>
            {onAskAssistant && (
              <button
                type="button"
                onClick={handleAsk}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-[#2e5c3d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1e4029]"
              >
                <span aria-hidden="true">🔍</span>
                <span>{copy.detailAskAssistant}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
