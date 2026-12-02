import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { UiDictionary } from '../data/i18n.ts';

interface NoticiaItem {
  readonly id: string;
  readonly titulo: string;
  readonly fecha: string | null;
  readonly url: string;
  readonly imagen: string | null;
}

interface NoticiaDetail {
  readonly id: string;
  readonly titulo: string;
  readonly fecha: string | null;
  readonly url: string;
  readonly contenidoHtml: string;
  readonly imagen: string | null;
}

interface LineaVerdePageResponse {
  readonly items: readonly NoticiaItem[];
  readonly page: number;
  readonly hasMore: boolean;
  readonly actualizacion: string;
}

interface LineaVerdeViewProps {
  readonly copy: UiDictionary;
}

type ListPhase = 'loading-initial' | 'loading-more' | 'done' | 'error' | 'load-more-error';

type DetailState =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'done'; readonly data: NoticiaDetail };

// ---------------------------------------------------------------------------
// Noticia card (list item)
// ---------------------------------------------------------------------------

function NoticiaCard({
  noticia,
  copy,
  onSelect,
}: {
  readonly noticia: NoticiaItem;
  readonly copy: UiDictionary;
  readonly onSelect: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(noticia.imagen) && !imgFailed;

  return (
    <article
      className="flex cursor-pointer gap-3 rounded-[20px] bg-white p-3 shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-md"
      onClick={onSelect}
      role="button"
      tabIndex={0}
      aria-label={noticia.titulo}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Square thumbnail — left column */}
      <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-[14px] bg-[#eef2ea]">
        {hasImage ? (
          <img
            src={noticia.imagen!}
            alt={noticia.titulo}
            className="h-full w-full object-cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-3xl opacity-40"
            aria-label={copy.lineaVerdeNoImage}
          >
            🌿
          </div>
        )}
      </div>

      {/* Text column — right */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="space-y-1">
          {noticia.fecha && (
            <time className="block text-[11px] font-medium text-[#5a6b5e]">{noticia.fecha}</time>
          )}
          <h2 className="line-clamp-3 text-sm font-bold leading-snug text-[#1f2a24]">
            {noticia.titulo}
          </h2>
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="rounded-[40px] bg-[#2e5c3d] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#1e4029]"
          >
            {copy.lineaVerdeReadMore}
          </button>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Client-side safety net: strip any residual junk (counter "1/ 1949", orphaned
// icon+date rows) that the server scraper may have missed.
// ---------------------------------------------------------------------------

function sanitizeDetailHtml(html: string): string {
  try {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;

    // Remove any element whose full text is a page counter ("1/ 1949")
    wrapper.querySelectorAll('td, th, p, span, div').forEach((el) => {
      if (/^\d+\s*\/\s*\d+$/.test((el.textContent ?? '').trim())) el.remove();
    });

    // Remove any element whose full text is exactly "Noticias y alertas" (sidebar heading)
    const isNya = (t: string) =>
      t.trim().toLowerCase().replace(/\s+/g, ' ') === 'noticias y alertas';
    wrapper
      .querySelectorAll('h1, h2, h3, h4, h5, h6, p, td, th, li, span, div')
      .forEach((el) => {
        if (isNya(el.textContent ?? '')) el.remove();
      });

    // Fix lazy-loaded images: copy data-src/data-lazy to src when src is empty or a placeholder
    wrapper.querySelectorAll('img').forEach((el) => {
      const img = el as HTMLImageElement;
      const dataSrc =
        img.getAttribute('data-src') ??
        img.getAttribute('data-lazy') ??
        img.getAttribute('data-original');
      if (dataSrc) {
        const currentSrc = img.getAttribute('src') ?? '';
        if (!currentSrc || currentSrc.startsWith('data:') || /spacer|blank|placeholder/i.test(currentSrc)) {
          img.setAttribute('src', dataSrc);
        }
      }
      // Remove display:none so images are visible once rendered
      const style = img.getAttribute('style') ?? '';
      if (/display\s*:\s*none/i.test(style)) {
        const cleaned = style.replace(/display\s*:\s*none\s*;?/gi, '').trim();
        if (cleaned) img.setAttribute('style', cleaned);
        else img.removeAttribute('style');
      }
    });

    // Remove table rows / list items with no real word content (≥3 letters).
    // Skip rows/items that contain images — an image-only cell is valid article content.
    wrapper.querySelectorAll('tr, li').forEach((el) => {
      if (el.querySelector('p, h1, h2, h3, h4, h5, h6')) return;
      if (el.querySelector('img')) return;
      if (/\p{L}{3,}/u.test(el.textContent ?? '')) return;
      el.remove();
    });

    // Remove tables / lists that are now empty. Skip containers that still hold images.
    wrapper.querySelectorAll('table, ul, ol').forEach((el) => {
      if (el.querySelector('img')) return;
      if (!(el.textContent ?? '').trim()) el.remove();
    });

    return wrapper.innerHTML;
  } catch {
    return html;
  }
}

// ---------------------------------------------------------------------------
// Image viewer portal
// ---------------------------------------------------------------------------

function ImageViewer({
  src,
  onClose,
  copy,
}: {
  readonly src: string;
  readonly onClose: () => void;
  readonly copy: UiDictionary;
}) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      {/* Toolbar — download (left) + close (right); stops propagation so tapping toolbar doesn't close */}
      <div
        className="absolute left-0 right-0 top-0 flex items-center justify-between p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/30 active:bg-white/40"
        >
          ⬇ {copy.lineaVerdeDownloadImage}
        </a>
        <button
          type="button"
          aria-label={copy.detailClose}
          onClick={onClose}
          className="rounded-full bg-white/20 p-2.5 text-white backdrop-blur-sm transition hover:bg-white/30 active:bg-white/40"
        >
          ✕
        </button>
      </div>
      {/* Image wrapped in <a> so tapping opens/downloads it natively on mobile */}
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={src}
          alt=""
          className="max-h-[calc(100vh-5rem)] max-w-full cursor-zoom-in rounded-xl object-contain shadow-2xl"
        />
      </a>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------
// Detail view
// ---------------------------------------------------------------------------

function NoticiaDetailView({
  detail,
  copy,
  onBack,
}: {
  readonly detail: NoticiaDetail;
  readonly copy: UiDictionary;
  readonly onBack: () => void;
}) {
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);
  const [heroFailed, setHeroFailed] = useState(false);

  const heroSrc = detail.imagen && !heroFailed ? detail.imagen : null;

  const handleContentClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG') {
      // Prevent the parent <a> (if any) from navigating or downloading the image
      e.preventDefault();
      e.stopPropagation();
      const src = (target as HTMLImageElement).src;
      if (src) setViewerSrc(src);
    }
  }, []);

  return (
    <div className="space-y-4">
      {viewerSrc !== null && (
        <ImageViewer src={viewerSrc} onClose={() => setViewerSrc(null)} copy={copy} />
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[40px] bg-stone-100 px-3.5 py-2 text-sm font-bold text-stone-700 hover:bg-stone-200"
        >
          <span aria-hidden="true">←</span>
          <span>{copy.backButton}</span>
        </button>
        {detail.fecha && (
          <time className="text-xs text-[#5a6b5e]">{detail.fecha}</time>
        )}
      </div>

      <h2 className="text-xl font-extrabold leading-tight text-[#1f2a24]">{detail.titulo}</h2>

      {/* Hero image — tap to open viewer */}
      {heroSrc && (
        <button
          type="button"
          className="w-full overflow-hidden rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2e5c3d]"
          aria-label={copy.lineaVerdeDownloadImage}
          onClick={() => setViewerSrc(heroSrc)}
        >
          <img
            src={heroSrc}
            alt={detail.titulo}
            className="max-h-72 w-full cursor-zoom-in object-cover"
            onError={() => setHeroFailed(true)}
          />
        </button>
      )}

      {/* Sanitized HTML content — server already stripped scripts/on* attrs */}
      <div
        className="prose prose-sm max-w-none rounded-[20px] bg-white p-5 shadow-xs [&_img]:mx-auto [&_img]:max-w-full [&_img]:cursor-zoom-in [&_img]:rounded-xl [&_img]:object-contain"
        dangerouslySetInnerHTML={{ __html: sanitizeDetailHtml(detail.contenidoHtml) }}
        onClick={handleContentClick}
      />

      <a
        href={detail.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-[40px] bg-[#2e5c3d] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1e4029]"
      >
        {copy.lineaVerdeOpenOriginal} ↗
      </a>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main view
// ---------------------------------------------------------------------------

export function LineaVerdeView({ copy }: LineaVerdeViewProps) {
  const [items, setItems] = useState<NoticiaItem[]>([]);
  const [phase, setPhase] = useState<ListPhase>('loading-initial');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [actualizacion, setActualizacion] = useState<string | null>(null);
  const [detailState, setDetailState] = useState<DetailState | null>(null);
  const [fetchKey, setFetchKey] = useState(0);
  const sentinelRef = useRef<HTMLDivElement>(null);
  // Stable ref used by IntersectionObserver callback to avoid re-creating the observer
  // every time loadMore changes (i.e. when page/phase/hasMore state updates).
  const loadMoreRef = useRef<() => void>(() => {});

  const loadPage = useCallback(async (pageToLoad: number, unmountSignal?: AbortSignal) => {
    const isFirst = pageToLoad === 1;
    setPhase(isFirst ? 'loading-initial' : 'loading-more');

    // 12-second timeout; also aborts when the component unmounts
    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => timeoutController.abort(), 12000);
    const onUnmount = () => timeoutController.abort();
    unmountSignal?.addEventListener('abort', onUnmount);

    try {
      const res = await fetch(
        `/.netlify/functions/linea-verde?page=${pageToLoad}`,
        { signal: timeoutController.signal },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Defensive parse — accept both paged { items, page, hasMore, actualizacion }
      // and any legacy/partial shape so the UI never stays stuck
      const raw = (await res.json()) as Partial<LineaVerdePageResponse>;
      const items: NoticiaItem[] = Array.isArray(raw.items) ? [...raw.items] : [];
      const page = typeof raw.page === 'number' ? raw.page : pageToLoad;
      const hasMore = typeof raw.hasMore === 'boolean' ? raw.hasMore : false;
      const actualizacion =
        typeof raw.actualizacion === 'string' ? raw.actualizacion : new Date().toISOString();

      setItems((prev) => {
        if (isFirst) return items;
        const seen = new Set(prev.map((it) => it.id));
        return [...prev, ...items.filter((it) => !seen.has(it.id))];
      });
      setPage(page);
      setHasMore(hasMore);
      setActualizacion(actualizacion);
      setPhase('done');
    } catch {
      if (!unmountSignal?.aborted) {
        setPhase(isFirst ? 'error' : 'load-more-error');
      }
    } finally {
      clearTimeout(timeoutId);
      unmountSignal?.removeEventListener('abort', onUnmount);
    }
  }, []);

  // Initial load — also re-runs on refresh (fetchKey bump)
  useEffect(() => {
    const controller = new AbortController();
    void loadPage(1, controller.signal);
    return () => controller.abort();
  }, [loadPage, fetchKey]);

  // Allow retry from load-more-error too
  const loadMore = useCallback(() => {
    if ((phase !== 'done' && phase !== 'load-more-error') || !hasMore) return;
    void loadPage(page + 1);
  }, [phase, hasMore, page, loadPage]);

  // Keep the ref in sync so the observer always calls the latest loadMore
  useEffect(() => {
    loadMoreRef.current = loadMore;
  }, [loadMore]);

  // IntersectionObserver — only active when phase='done' and there are more pages.
  // Does NOT depend on loadMore directly (uses ref) to prevent the observer from
  // being re-created on every page/state change, which caused immediate re-firing.
  useEffect(() => {
    if (phase !== 'done' || !hasMore) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) loadMoreRef.current(); },
      { rootMargin: '200px' },
    );
    const el = sentinelRef.current;
    if (el) obs.observe(el);
    return () => obs.disconnect();
  }, [phase, hasMore]);

  const handleSelectNoticia = useCallback(async (id: string) => {
    setDetailState({ status: 'loading' });
    try {
      const res = await fetch(`/.netlify/functions/linea-verde?id=${encodeURIComponent(id)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as NoticiaDetail;
      setDetailState({ status: 'done', data });
    } catch {
      setDetailState({ status: 'error' });
    }
  }, []);

  // ---- Detail mode ----
  if (detailState !== null) {
    if (detailState.status === 'loading') {
      return (
        <div className="flex min-h-[200px] items-center justify-center">
          <p className="text-sm text-[#5a6b5e]">{copy.lineaVerdeLoading}</p>
        </div>
      );
    }
    if (detailState.status === 'error') {
      return (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setDetailState(null)}
            className="inline-flex items-center gap-1.5 rounded-[40px] bg-stone-100 px-3.5 py-2 text-sm font-bold text-stone-700 hover:bg-stone-200"
          >
            <span aria-hidden="true">←</span>
            <span>{copy.backButton}</span>
          </button>
          <p className="text-sm text-red-600">{copy.lineaVerdeError}</p>
        </div>
      );
    }
    return (
      <NoticiaDetailView
        detail={detailState.data}
        copy={copy}
        onBack={() => setDetailState(null)}
      />
    );
  }

  // ---- List mode ----
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 rounded-[20px] bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="text-base font-extrabold text-[#2e5c3d]">{copy.lineaVerdeTitle}</h2>
          <p className="mt-0.5 text-xs text-[#5a6b5e]">{copy.lineaVerdeSubtitle}</p>
          {actualizacion !== null && (
            <p className="mt-1 text-[11px] text-stone-400">
              {new Date(actualizacion).toLocaleString()}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setItems([]);
            setPage(0);
            setHasMore(true);
            setFetchKey((k) => k + 1);
          }}
          aria-label={copy.lineaVerdeRefresh}
          className="shrink-0 rounded-full bg-[#eef2ea] p-2 text-sm text-[#2e5c3d] transition hover:bg-[#d4e4c8]"
        >
          ↺
        </button>
      </div>

      {phase === 'loading-initial' && (
        <div className="flex min-h-[200px] items-center justify-center">
          <p className="text-sm text-[#5a6b5e]">{copy.lineaVerdeLoading}</p>
        </div>
      )}

      {phase === 'error' && (
        <div className="rounded-[20px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p className="font-bold">{copy.lineaVerdeError}</p>
          <p className="mt-1 text-xs text-red-500">{copy.lineaVerdeDevHint}</p>
        </div>
      )}

      {(phase === 'done' || phase === 'loading-more' || phase === 'load-more-error') && items.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((noticia) => (
            <NoticiaCard
              key={noticia.id}
              noticia={noticia}
              copy={copy}
              onSelect={() => void handleSelectNoticia(noticia.id)}
            />
          ))}
        </div>
      )}

      {phase === 'loading-more' && (
        <div className="flex justify-center py-2">
          <p className="text-sm text-[#5a6b5e]">{copy.lineaVerdeLoading}</p>
        </div>
      )}

      {phase === 'load-more-error' && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border border-red-200 bg-red-50 px-5 py-4 text-center">
          <p className="text-sm text-red-600">{copy.lineaVerdeLoadMoreError}</p>
          <button
            type="button"
            onClick={loadMore}
            className="rounded-[40px] bg-[#eef2ea] px-5 py-2.5 text-sm font-bold text-[#2e5c3d] transition hover:bg-[#d4e4c8]"
          >
            {copy.lineaVerdeLoadMore}
          </button>
        </div>
      )}

      {phase === 'done' && hasMore && (
        <>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              className="rounded-[40px] bg-[#eef2ea] px-5 py-2.5 text-sm font-bold text-[#2e5c3d] transition hover:bg-[#d4e4c8]"
            >
              {copy.lineaVerdeLoadMore}
            </button>
          </div>
          {/* Sentinel for IntersectionObserver */}
          <div ref={sentinelRef} aria-hidden="true" className="h-px" />
        </>
      )}
    </div>
  );
}
