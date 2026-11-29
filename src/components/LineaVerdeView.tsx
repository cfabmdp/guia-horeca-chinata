import { useCallback, useEffect, useState } from 'react';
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
}

interface LineaVerdeListResponse {
  readonly noticias: readonly NoticiaItem[];
  readonly actualizacion: string;
}

interface LineaVerdeViewProps {
  readonly copy: UiDictionary;
}

type ListState =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'done'; readonly data: LineaVerdeListResponse };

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
      className="relative flex min-h-[160px] cursor-pointer flex-col overflow-hidden rounded-[20px] shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition hover:-translate-y-0.5 hover:shadow-md"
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
      {/* Background image or fallback colour */}
      {hasImage ? (
        <img
          src={noticia.imagen!}
          alt={noticia.titulo}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 bg-[#2e5c3d]" aria-label={copy.lineaVerdeNoImage} />
      )}

      {/* Gradient overlay for text legibility */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/80"
        aria-hidden="true"
      />

      {/* Content layer */}
      <div className="relative z-10 flex h-full flex-col justify-between p-4">
        {/* Date at top */}
        {noticia.fecha && (
          <time className="text-[11px] font-medium text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
            {noticia.fecha}
          </time>
        )}

        {/* Title + "Leer noticia" button aligned right at bottom */}
        <div className="mt-auto space-y-2 pt-4">
          <h2 className="line-clamp-3 text-sm font-bold leading-snug text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
            {noticia.titulo}
          </h2>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="rounded-[40px] bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#1f2a24] transition hover:bg-white"
            >
              {copy.lineaVerdeReadMore}
            </button>
          </div>
        </div>
      </div>
    </article>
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
  return (
    <div className="space-y-4">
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

      {/* Sanitized HTML content — server already stripped scripts/on* attrs */}
      <div
        className="prose prose-sm max-w-none rounded-[20px] bg-white p-5 shadow-xs [&_img]:mx-auto [&_img]:max-w-full [&_img]:rounded-xl [&_img]:object-contain"
        dangerouslySetInnerHTML={{ __html: detail.contenidoHtml }}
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
  const [listState, setListState] = useState<ListState>({ status: 'loading' });
  const [detailState, setDetailState] = useState<DetailState | null>(null);
  const [fetchKey, setFetchKey] = useState(0);

  const loadList = useCallback(async (signal: AbortSignal) => {
    setListState({ status: 'loading' });
    try {
      const res = await fetch('/.netlify/functions/linea-verde', { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as LineaVerdeListResponse;
      if (!signal.aborted) setListState({ status: 'done', data });
    } catch {
      if (!signal.aborted) setListState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadList(controller.signal);
    return () => controller.abort();
  }, [loadList, fetchKey]);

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
      {/* Header card */}
      <div className="flex items-start justify-between gap-3 rounded-[20px] bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="text-base font-extrabold text-[#2e5c3d]">{copy.lineaVerdeTitle}</h2>
          <p className="mt-0.5 text-xs text-[#5a6b5e]">{copy.lineaVerdeSubtitle}</p>
          {listState.status === 'done' && (
            <p className="mt-1 text-[11px] text-stone-400">
              {new Date(listState.data.actualizacion).toLocaleString()}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setFetchKey((k) => k + 1)}
          aria-label={copy.lineaVerdeRefresh}
          className="shrink-0 rounded-full bg-[#eef2ea] p-2 text-sm text-[#2e5c3d] transition hover:bg-[#d4e4c8]"
        >
          ↺
        </button>
      </div>

      {listState.status === 'loading' && (
        <div className="flex min-h-[200px] items-center justify-center">
          <p className="text-sm text-[#5a6b5e]">{copy.lineaVerdeLoading}</p>
        </div>
      )}

      {listState.status === 'error' && (
        <div className="rounded-[20px] border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p className="font-bold">{copy.lineaVerdeError}</p>
          <p className="mt-1 text-xs text-red-500">{copy.lineaVerdeDevHint}</p>
        </div>
      )}

      {listState.status === 'done' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listState.data.noticias.map((noticia) => (
            <NoticiaCard
              key={noticia.id}
              noticia={noticia}
              copy={copy}
              onSelect={() => void handleSelectNoticia(noticia.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
