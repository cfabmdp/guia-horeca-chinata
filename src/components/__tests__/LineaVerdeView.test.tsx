import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LineaVerdeView } from '../LineaVerdeView.tsx';
import { getUiCopy } from '../../data/i18n.ts';

const copy = getUiCopy('es');

const MOCK_PAGE_1 = {
  items: [
    {
      id: '123',
      titulo: 'Noticia de prueba con imagen',
      fecha: '28/11/2026',
      url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=123',
      imagen: 'https://www.lineaverdemalpartidadeplasencia.es/images/test.jpg',
    },
    {
      id: '456',
      titulo: 'Noticia sin imagen',
      fecha: '27/11/2026',
      url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=456',
      imagen: null,
    },
  ],
  page: 1,
  hasMore: true,
  actualizacion: '2026-11-29T10:00:00.000Z',
};

const MOCK_PAGE_2 = {
  items: [
    {
      id: '789',
      titulo: 'Noticia página 2',
      fecha: '26/11/2026',
      url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=789',
      imagen: null,
    },
  ],
  page: 2,
  hasMore: false,
  actualizacion: '2026-11-29T10:00:00.000Z',
};

const MOCK_DETAIL = {
  id: '123',
  titulo: 'Noticia de prueba con imagen',
  fecha: '28/11/2026',
  url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=123',
  contenidoHtml: '<p>Contenido de la noticia municipal.</p>',
  imagen: null,
};

const MOCK_DETAIL_WITH_IMAGE = {
  id: '123',
  titulo: 'Noticia de prueba con imagen',
  fecha: '28/11/2026',
  url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=123',
  contenidoHtml: '<p>Texto noticia.</p><img src="https://example.com/foto.jpg" alt="Foto noticia" />',
  imagen: null,
};

// Detail with no inline images but a hero imagen from the server
const MOCK_DETAIL_WITH_HERO = {
  id: '123',
  titulo: 'Noticia de prueba con imagen',
  fecha: '28/11/2026',
  url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=123',
  contenidoHtml: '<p>Texto sin imagen inline.</p>',
  imagen: 'https://example.com/hero.jpg',
};

function mockFetch(
  pagePayloads: Record<number, object> = { 1: MOCK_PAGE_1 },
  detailPayload: object = MOCK_DETAIL,
) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation((url: string) => {
      if (url.includes('?id=')) {
        return Promise.resolve({ ok: true, json: async () => detailPayload });
      }
      const m = url.match(/[?&]page=(\d+)/);
      const pageNum = m ? parseInt(m[1]) : 1;
      const payload = pagePayloads[pageNum] ?? pagePayloads[1];
      return Promise.resolve({ ok: true, json: async () => payload });
    }),
  );
}

beforeEach(() => {
  mockFetch();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals(); // prevent stubbed IntersectionObserver / fetch from leaking
  vi.useRealTimers(); // cleanup in case any test activated fake timers
});

describe('LineaVerdeView', () => {
  it('shows loading state initially', () => {
    // fetch never resolves for this test
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(() => {})));
    render(<LineaVerdeView copy={copy} />);
    expect(screen.getByText(copy.lineaVerdeLoading)).toBeDefined();
  });

  it('renders noticia titles after list loads', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
      expect(screen.getByText('Noticia sin imagen')).toBeDefined();
    });
  });

  it('renders thumbnail img for noticia with imagen', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      const img = screen.getByAltText('Noticia de prueba con imagen') as HTMLImageElement;
      expect(img.src).toContain('test.jpg');
    });
  });

  it('shows fallback icon for noticia without imagen', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      // Both noticias rendered; one has img, the other shows fallback icon aria-label
      expect(screen.getByLabelText(copy.lineaVerdeNoImage)).toBeDefined();
    });
  });

  it('shows detail view after clicking Leer noticia', async () => {
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    // Wait for list
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // Click first "Leer noticia" button
    const buttons = screen.getAllByRole('button', { name: copy.lineaVerdeReadMore });
    await user.click(buttons[0]);
    // Loading detail
    // Wait for detail content
    await waitFor(() => {
      expect(document.body.textContent).toContain('Contenido de la noticia municipal.');
    });
  });

  it('shows open original link in detail view', async () => {
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    const buttons = screen.getAllByRole('button', { name: copy.lineaVerdeReadMore });
    await user.click(buttons[0]);
    await waitFor(() => {
      const link = screen.getByRole('link', { name: new RegExp(copy.lineaVerdeOpenOriginal) });
      expect((link as HTMLAnchorElement).href).toContain('comunicacion=123');
    });
  });

  it('goes back to list from detail view', async () => {
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    const readButtons = screen.getAllByRole('button', { name: copy.lineaVerdeReadMore });
    await user.click(readButtons[0]);
    await waitFor(() => {
      expect(document.body.textContent).toContain('Contenido de la noticia municipal.');
    });
    // Click back button in detail
    const backButtons = screen.getAllByRole('button', { name: copy.backButton });
    await user.click(backButtons[0]);
    // Should show list again
    await waitFor(() => {
      expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
    });
  });

  it('shows error state when list fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      expect(screen.getByText(copy.lineaVerdeError)).toBeDefined();
      expect(screen.getByText(copy.lineaVerdeDevHint)).toBeDefined();
    });
  });

  it('shows error state when list fetch returns non-ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502 }));
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      expect(screen.getByText(copy.lineaVerdeError)).toBeDefined();
    });
  });

  it('refresh button triggers a new list fetch', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => MOCK_PAGE_1,
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    const prevCallCount = fetchMock.mock.calls.length;
    await user.click(screen.getByRole('button', { name: copy.lineaVerdeRefresh }));
    await waitFor(() => {
      expect(fetchMock.mock.calls.length).toBeGreaterThan(prevCallCount);
    });
  });

  // ---- New card design tests ----

  it('card has role=button with article title as accessible label', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // The whole article card is role=button with aria-label = titulo
    const cardBtn = screen.getByRole('button', { name: 'Noticia de prueba con imagen' });
    expect(cardBtn.tagName.toLowerCase()).toBe('article');
  });

  it('thumbnail image is in a square rounded container (compact layout)', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    const img = screen.getByAltText('Noticia de prueba con imagen') as HTMLImageElement;
    // Image uses object-cover; parent container is the rounded square wrapper
    expect(img.className).toContain('object-cover');
    const wrapper = img.parentElement as HTMLElement;
    expect(wrapper.className).toContain('rounded-');
    expect(wrapper.className).toContain('shrink-0');
  });

  it('date renders inside the card above the title', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('28/11/2026'));
    const timeEl = screen.getAllByText('28/11/2026')[0];
    expect(timeEl.tagName.toLowerCase()).toBe('time');
  });

  it('"Leer noticia" button is inside a flex justify-end wrapper', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    const readBtns = screen.getAllByRole('button', { name: copy.lineaVerdeReadMore });
    const btn = readBtns[0] as HTMLElement;
    // The parent div should have justify-end in its class
    expect(btn.parentElement?.className).toContain('justify-end');
  });

  it('clicking the whole card (article role=button) opens detail', async () => {
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // Click the article card itself (not the inner button)
    const cardBtn = screen.getByRole('button', { name: 'Noticia de prueba con imagen' });
    await user.click(cardBtn);
    await waitFor(() => {
      expect(document.body.textContent).toContain('Contenido de la noticia municipal.');
    });
  });

  // ---- Client-side sanitization tests ----

  it('sanitizes counter text "1/ 1949" from detail HTML before rendering', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, { ...MOCK_DETAIL, contenidoHtml: '<p>Texto real.</p><div>1/ 1949</div>' });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Texto real.'));
    expect(document.body.textContent).not.toContain('1/ 1949');
  });

  it('sanitizes "Noticias y alertas" heading from start and end of detail HTML', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, {
      ...MOCK_DETAIL,
      contenidoHtml:
        '<h3>Noticias y alertas</h3><p>Texto real.</p><span>Noticias y alertas</span>',
    });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Texto real.'));
    expect(document.body.textContent).not.toContain('Noticias y alertas');
  });

  it('preserves an image inside a table cell with no accompanying text (regression)', async () => {
    // The tr/li cleanup was removing <tr><td><img></td></tr> because img has no text()
    mockFetch({ 1: MOCK_PAGE_1 }, {
      ...MOCK_DETAIL,
      contenidoHtml:
        '<p>Texto del artículo.</p>' +
        '<table><tbody><tr><td><img src="https://example.com/foto-tabla.jpg" alt="Foto tabla" /></td></tr></tbody></table>',
    });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Texto del artículo.'));
    // The image must survive the sanitization
    expect(document.querySelector('img[alt="Foto tabla"]')).toBeTruthy();
  });

  it('sanitizes emoji-date junk rows from detail HTML before rendering', async () => {
    // Use a date not present in MOCK_DETAIL.fecha so the check is unambiguous
    mockFetch({ 1: MOCK_PAGE_1 }, {
      ...MOCK_DETAIL,
      contenidoHtml:
        '<p>Artículo real.</p><table><tbody><tr><td>🌿  01/01/2000</td></tr></tbody></table>',
    });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Artículo real.'));
    expect(document.body.textContent).not.toContain('01/01/2000');
  });

  // ---- Image viewer tests ----

  it('clicking an img in detail content opens image viewer portal', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_IMAGE);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Foto noticia'));
    await user.click(screen.getByAltText('Foto noticia'));
    await waitFor(() => {
      expect(document.body.querySelector('[role="dialog"]')).toBeTruthy();
    });
  });

  it('image viewer closes on Escape key', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_IMAGE);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Foto noticia'));
    await user.click(screen.getByAltText('Foto noticia'));
    await waitFor(() => document.body.querySelector('[role="dialog"]'));
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    });
  });

  it('image viewer closes on backdrop click', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_IMAGE);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Foto noticia'));
    await user.click(screen.getByAltText('Foto noticia'));
    await waitFor(() => document.body.querySelector('[role="dialog"]'));
    const backdrop = document.body.querySelector('[role="dialog"]') as HTMLElement;
    fireEvent.click(backdrop);
    await waitFor(() => {
      expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    });
  });

  // ---- Pagination tests ----

  it('shows "Cargar más noticias" button when hasMore is true', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: copy.lineaVerdeLoadMore })).toBeDefined();
    });
  });

  it('does not show load-more button when hasMore is false', async () => {
    mockFetch({ 1: { ...MOCK_PAGE_1, hasMore: false } });
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    expect(screen.queryByRole('button', { name: copy.lineaVerdeLoadMore })).toBeNull();
  });

  it('loads page 2 when load-more button is clicked', async () => {
    mockFetch({ 1: MOCK_PAGE_1, 2: MOCK_PAGE_2 });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getByRole('button', { name: copy.lineaVerdeLoadMore }));
    await waitFor(() => {
      expect(screen.getByText('Noticia página 2')).toBeDefined();
    });
    // Page 1 items still present
    expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
  });

  it('deduplicates items when page 2 repeats an id from page 1', async () => {
    // Page 2 contains item id '123' which is already in page 1
    const page2WithDupe = {
      ...MOCK_PAGE_2,
      items: [
        { id: '123', titulo: 'Noticia duplicada', fecha: '28/11/2026',
          url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=123',
          imagen: null },
        { id: '789', titulo: 'Noticia página 2', fecha: '26/11/2026',
          url: 'https://www.lineaverdemalpartidadeplasencia.es/lv/comunicaciones.asp?comunicacion=789',
          imagen: null },
      ],
    };
    mockFetch({ 1: MOCK_PAGE_1, 2: page2WithDupe });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getByRole('button', { name: copy.lineaVerdeLoadMore }));
    await waitFor(() => screen.getByText('Noticia página 2'));
    // The duplicate item should appear only once (original title, not "Noticia duplicada")
    expect(screen.queryByText('Noticia duplicada')).toBeNull();
    expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
  });

  it('preserves page 1 items when navigating to detail and back', async () => {
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // Navigate to detail
    const user = userEvent.setup();
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Contenido de la noticia municipal.'));
    // Go back
    await user.click(screen.getAllByRole('button', { name: copy.backButton })[0]);
    // Page 1 items should still be there
    await waitFor(() => {
      expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
      expect(screen.getByText('Noticia sin imagen')).toBeDefined();
    });
  });

  it('IntersectionObserver triggers loading page 2 when sentinel enters viewport', async () => {
    // Capture the IntersectionObserver callback so we can fire it manually
    let observerCallback: IntersectionObserverCallback | null = null;
    const observeMock = vi.fn();
    const disconnectMock = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn().mockImplementation((cb: IntersectionObserverCallback) => {
        observerCallback = cb;
        return { observe: observeMock, disconnect: disconnectMock };
      }),
    );
    mockFetch({ 1: MOCK_PAGE_1, 2: MOCK_PAGE_2 });
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // Sentinel should be observed
    expect(observeMock).toHaveBeenCalled();
    // Simulate sentinel entering viewport
    observerCallback!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    await waitFor(() => {
      expect(screen.getByText('Noticia página 2')).toBeDefined();
    });
  });

  // ---- Robustness / timeout tests ----

  it('shows error state when fetch times out after 12 seconds', async () => {
    vi.useFakeTimers();
    // Mock fetch that respects the AbortSignal (simulates a hung network request)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((_url: string, options?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () =>
            reject(new DOMException('The operation was aborted', 'AbortError')),
          );
        }),
      ),
    );
    render(<LineaVerdeView copy={copy} />);
    expect(screen.getByText(copy.lineaVerdeLoading)).toBeDefined();
    // Advance past the 12-second timeout; wrap in act() so React flushes state updates
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12001);
    });
    expect(screen.getByText(copy.lineaVerdeError)).toBeDefined();
    // afterEach calls vi.useRealTimers()
  }, 10000);

  it('viewer toolbar has a download link pointing to the image src', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_IMAGE);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Foto noticia'));
    await user.click(screen.getByAltText('Foto noticia'));
    await waitFor(() => document.body.querySelector('[role="dialog"]'));
    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    // The toolbar download link is the first <a> in the dialog
    const link = dialog.querySelector('a') as HTMLAnchorElement;
    expect(link).toBeTruthy();
    expect(link.href).toContain('foto.jpg');
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
  });

  it('viewer image is wrapped in an <a> so tapping it opens/downloads on mobile', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_IMAGE);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Foto noticia'));
    await user.click(screen.getByAltText('Foto noticia'));
    await waitFor(() => document.body.querySelector('[role="dialog"]'));
    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    // The image inside the viewer should be inside an <a> for native tap-to-download
    const viewerImg = dialog.querySelector('img') as HTMLImageElement;
    expect(viewerImg).toBeTruthy();
    const imgWrapper = viewerImg.parentElement as HTMLElement;
    expect(imgWrapper.tagName.toLowerCase()).toBe('a');
    expect((imgWrapper as HTMLAnchorElement).href).toContain('foto.jpg');
  });

  it('clicking img wrapped in <a> in detail content opens viewer without following the anchor', async () => {
    // Detail HTML with image inside an anchor — common in scraped content.
    // handleContentClick must call e.preventDefault()/stopPropagation() so the
    // browser does not open/download the image href while the viewer opens.
    mockFetch({ 1: MOCK_PAGE_1 }, {
      ...MOCK_DETAIL,
      contenidoHtml:
        '<p>Texto real.</p>' +
        '<a href="https://example.com/foto.jpg"><img src="https://example.com/foto.jpg" alt="Linked foto" /></a>',
    });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Linked foto'));
    await user.click(screen.getByAltText('Linked foto'));
    // Viewer must open — proves handleContentClick intercepted the click
    await waitFor(() => {
      expect(document.body.querySelector('[role="dialog"]')).toBeTruthy();
    });
    // Detail view is still rendered — no navigation away from the page occurred
    expect(screen.queryByText('Texto real.')).toBeTruthy();
  });

  // ---- load-more-error tests ----

  it('shows load-more-error message when page 2 fetch fails, preserving page 1 items', async () => {
    // Page 2 fetch rejects (network error / timeout)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (url.includes('?id=')) {
          return Promise.resolve({ ok: true, json: async () => MOCK_DETAIL });
        }
        const m = url.match(/[?&]page=(\d+)/);
        const pageNum = m ? parseInt(m[1]) : 1;
        if (pageNum === 1) return Promise.resolve({ ok: true, json: async () => MOCK_PAGE_1 });
        return Promise.reject(new Error('Network error on page 2'));
      }),
    );
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // Trigger load-more
    await user.click(screen.getByRole('button', { name: copy.lineaVerdeLoadMore }));
    // Error message must appear
    await waitFor(() => {
      expect(screen.getByText(copy.lineaVerdeLoadMoreError)).toBeDefined();
    });
    // Page 1 items must still be visible
    expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
    expect(screen.getByText('Noticia sin imagen')).toBeDefined();
  });

  it('retry button in load-more-error state reloads page 2', async () => {
    let page2Attempts = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        const m = url.match(/[?&]page=(\d+)/);
        const pageNum = m ? parseInt(m[1]) : 1;
        if (pageNum === 1) return Promise.resolve({ ok: true, json: async () => MOCK_PAGE_1 });
        page2Attempts++;
        // Fail on first attempt, succeed on second
        if (page2Attempts === 1) return Promise.reject(new Error('Network error'));
        return Promise.resolve({ ok: true, json: async () => MOCK_PAGE_2 });
      }),
    );
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    // Trigger initial load-more (fails)
    await user.click(screen.getByRole('button', { name: copy.lineaVerdeLoadMore }));
    await waitFor(() => screen.getByText(copy.lineaVerdeLoadMoreError));
    // Click the retry button (which also says lineaVerdeLoadMore)
    const retryBtns = screen.getAllByRole('button', { name: copy.lineaVerdeLoadMore });
    await user.click(retryBtns[retryBtns.length - 1]); // the one in the error panel
    // Page 2 items must appear
    await waitFor(() => {
      expect(screen.getByText('Noticia página 2')).toBeDefined();
    });
    expect(screen.queryByText(copy.lineaVerdeLoadMoreError)).toBeNull();
  });

  it('empty page 2 response sets hasMore=false and hides load-more button', async () => {
    // Server returns { items: [], hasMore: false } for page 2
    const emptyPage2 = { items: [], page: 2, hasMore: false, actualizacion: '2026-11-29T10:00:00.000Z' };
    mockFetch({ 1: MOCK_PAGE_1, 2: emptyPage2 });
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getByRole('button', { name: copy.lineaVerdeLoadMore }));
    // After loading an empty page 2, hasMore is false — load-more button disappears
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: copy.lineaVerdeLoadMore })).toBeNull();
    });
    // Page 1 items still visible
    expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
  });

  // ---- Hero image tests ----

  it('shows hero image when detail has imagen field set', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_HERO);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Texto sin imagen inline.'));
    // Hero image must be rendered with the article titulo as alt text
    const heroImg = screen.getByAltText('Noticia de prueba con imagen') as HTMLImageElement;
    expect(heroImg.src).toContain('hero.jpg');
  });

  it('tapping the hero image opens the viewer', async () => {
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_HERO);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Noticia de prueba con imagen'));
    // Click the hero image wrapper button
    const heroBtn = screen.getByAltText('Noticia de prueba con imagen').closest('button') as HTMLElement;
    await user.click(heroBtn);
    await waitFor(() => {
      expect(document.body.querySelector('[role="dialog"]')).toBeTruthy();
    });
  });

  it('does not show hero when imagen is null', async () => {
    // MOCK_DETAIL_WITH_IMAGE has imagen: null — no hero expected regardless of inline images
    mockFetch({ 1: MOCK_PAGE_1 }, MOCK_DETAIL_WITH_IMAGE);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByAltText('Foto noticia'));
    // No hero wrapper button — hero has titulo as alt; inline img has 'Foto noticia'
    const imgs = document.querySelectorAll('img[alt="Noticia de prueba con imagen"]');
    expect(imgs).toHaveLength(0);
  });

  it('shows hero image even when content also has inline images', async () => {
    // imagen is set AND contenidoHtml has inline images — hero must still appear
    const detailWithBoth = {
      ...MOCK_DETAIL_WITH_HERO,
      contenidoHtml:
        '<p>Texto real.</p><img src="https://example.com/inline.jpg" alt="Inline foto" />',
    };
    mockFetch({ 1: MOCK_PAGE_1 }, detailWithBoth);
    const user = userEvent.setup();
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => screen.getByText('Noticia de prueba con imagen'));
    await user.click(screen.getAllByRole('button', { name: copy.lineaVerdeReadMore })[0]);
    await waitFor(() => screen.getByText('Texto real.'));
    const heroImg = screen.getByAltText('Noticia de prueba con imagen') as HTMLImageElement;
    expect(heroImg.src).toContain('hero.jpg');
  });

  it('renders items from a legacy payload missing page/hasMore fields', async () => {
    // Server returns only { items, actualizacion } — no page or hasMore
    const legacyPayload = {
      items: MOCK_PAGE_1.items,
      actualizacion: '2026-11-29T10:00:00.000Z',
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => legacyPayload }),
    );
    render(<LineaVerdeView copy={copy} />);
    await waitFor(() => {
      expect(screen.getByText('Noticia de prueba con imagen')).toBeDefined();
      expect(screen.getByText('Noticia sin imagen')).toBeDefined();
    });
    // hasMore defaults to false → no load-more button
    expect(screen.queryByRole('button', { name: copy.lineaVerdeLoadMore })).toBeNull();
  });
});
