import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { UiDictionary } from '../data/i18n.ts';
import type { EntityCardItem, LanguageCode } from '../types/horeca.ts';
import { trackEvent } from '../utils/analytics.ts';
import { getGoogleMapsSearchUrl } from '../utils/locationLinks.ts';
import { triggerShare } from '../utils/shareAction.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface EntityDetailModalProps {
  readonly item: EntityCardItem | null;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly onClose: () => void;
  readonly onAskAssistant?: (query: string) => void;
}

export function EntityDetailModal({
  item,
  language,
  copy,
  onClose,
  onAskAssistant,
}: EntityDetailModalProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setShared(false);
    if (item) trackEvent('entity_open', { id: item.id, category: item.categoryLabel['es'] ?? item.id });
  }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  useEffect(() => {
    if (!item) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [item]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [item?.id]);

  if (!item) return null;

  const mapsHref = getGoogleMapsSearchUrl(item.mapsSearchName ?? item.name, item.address);

  const handleAsk = () => {
    onAskAssistant?.(item.name);
    onClose();
  };

  const handleShare = async () => {
    trackEvent('action_share', { id: item.id });
    const result = await triggerShare(item.name, item.description[language], window.location.href);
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
      aria-labelledby="entity-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image header */}
        <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-52">
          <ImageWithFallback
            src={item.imagePath}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent"
            aria-hidden="true"
          />
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.detailClose}
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-[4px] transition hover:bg-black/75"
          >
            <span aria-hidden="true" className="text-base leading-none">✕</span>
          </button>
          {/* Category badge */}
          <span className="absolute bottom-3 left-3 rounded-[40px] bg-[#2e5c3d] px-3 py-1 text-[11px] font-bold text-white">
            {item.categoryLabel[language]}
          </span>
        </div>

        {/* Scrollable body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-4">
          <h2
            id="entity-detail-title"
            className="text-xl font-bold leading-tight text-[#1f2a24]"
          >
            {item.name}
          </h2>

          {/* Zone */}
          {item.zone && (
            <div>
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2e5c3d]">
                {copy.detailZoneLabel}
              </p>
              <p className="text-sm text-stone-600">{item.zone[language]}</p>
            </div>
          )}

          {/* Description */}
          <p className="text-sm leading-relaxed text-stone-700">{item.description[language]}</p>

          {/* Highlights */}
          {item.highlights && (
            <div className="rounded-[16px] bg-[#eef2ea] px-4 py-3">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#2e5c3d]">
                {copy.detailHighlightsLabel}
              </p>
              <p className="text-sm font-semibold text-[#2e5c3d]">{item.highlights[language]}</p>
            </div>
          )}

          {/* Services */}
          {(item.services?.parking || item.services?.wifi || item.services?.pool) && (
            <div className="flex flex-wrap gap-2">
              {item.services.parking && (
                <span className="rounded-[40px] bg-[#1E3A8A] px-3 py-1 text-[11px] font-bold text-white">
                  {copy.badgeLabels.parking}
                </span>
              )}
              {item.services.wifi && (
                <span className="rounded-[40px] bg-[#4B5563] px-3 py-1 text-[11px] font-bold text-white">
                  {copy.badgeLabels.wifi}
                </span>
              )}
              {item.services.pool && (
                <span className="rounded-[40px] bg-[#14B8A6] px-3 py-1 text-[11px] font-bold text-white">
                  {copy.badgeLabels.pool}
                </span>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            {mapsHref && (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('action_directions', { id: item.id })}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
              >
                <span aria-hidden="true">📍</span>
                <span>{copy.actionDirections}</span>
              </a>
            )}
            {item.phone && (
              <a
                href={`tel:${item.phone}`}
                onClick={() => trackEvent('action_call', { id: item.id })}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
              >
                <span aria-hidden="true">📞</span>
                <span>{copy.actionCall}</span>
              </a>
            )}
            {item.webUrl && (
              <a
                href={item.webUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('action_external_link', { id: item.id })}
                className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-800 transition hover:bg-stone-200"
              >
                <span aria-hidden="true">🌐</span>
                <span>{copy.actionWeb}</span>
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
