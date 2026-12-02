// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest';
import handler, { extractArticleContent, extractMainImage, clearCacheForTesting } from '../linea-verde.mjs';

const BASE = 'https://www.lineaverdemalpartidadeplasencia.es';

// ---------------------------------------------------------------------------
// extractArticleContent
// ---------------------------------------------------------------------------

describe('extractArticleContent', () => {
  it('extracts text from .contenido and removes <nav>', () => {
    const html = `<html><body>
      <nav>Inicio &gt; Comunicaciones</nav>
      <div class="contenido"><p>Texto real de la noticia.</p></div>
    </body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Texto real de la noticia.');
    expect(result).not.toContain('Inicio');
  });

  it('removes elements with share/compartir class', () => {
    const html = `<html><body><div class="contenido">
      <p>Artículo publicado.</p>
      <div class="compartir-redes">Compartir en redes</div>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Artículo publicado.');
    expect(result).not.toContain('Compartir en redes');
  });

  it('removes breadcrumb navigation', () => {
    const html = `<html><body><div class="contenido">
      <ul class="breadcrumb"><li>Inicio</li><li>Noticias</li></ul>
      <p>Contenido del artículo.</p>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).not.toContain('Inicio');
    expect(result).toContain('Contenido del artículo.');
  });

  it('removes sidebar and widget blocks', () => {
    const html = `<html><body><div class="contenido">
      <div class="sidebar-links"><a href="#">Más noticias</a></div>
      <p>Noticia principal.</p>
      <aside class="widget">Publicidad</aside>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Noticia principal.');
    expect(result).not.toContain('Más noticias');
    expect(result).not.toContain('Publicidad');
  });

  it('removes script and style tags', () => {
    const html = `<html><body><div class="contenido">
      <script>alert('xss')</script>
      <style>.x { color: red }</style>
      <p>Contenido seguro.</p>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('<style>');
    expect(result).toContain('Contenido seguro.');
  });

  it('strips on* event attributes', () => {
    const html = `<html><body><div class="contenido">
      <p onclick="malicious()">Texto.</p>
      <img src="/img/foto.jpg" onload="evil()" />
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).not.toContain('onclick');
    expect(result).not.toContain('onload');
    expect(result).toContain('Texto.');
  });

  it('preserves paragraph and list structure', () => {
    const html = `<html><body><div class="contenido">
      <p>Párrafo uno.</p>
      <p>Párrafo dos.</p>
      <ul><li>Elemento A</li><li>Elemento B</li></ul>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('<p>Párrafo uno.</p>');
    expect(result).toContain('<p>Párrafo dos.</p>');
    expect(result).toContain('<li>Elemento A</li>');
  });

  it('resolves relative image URLs against base', () => {
    const html = `<html><body><div class="contenido">
      <img src="/images/foto.jpg" />
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain(`${BASE}/images/foto.jpg`);
  });

  it('falls back to body when no content container found', () => {
    const html = `<html><body><p>Sin contenedor especial.</p></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Sin contenedor especial.');
  });

  it('removes header element inside content area', () => {
    const html = `<html><body><div class="contenido">
      <header><h1>Cabecera del sitio</h1></header>
      <p>Artículo.</p>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).not.toContain('Cabecera del sitio');
    expect(result).toContain('Artículo.');
  });

  it('removes "Siguiente >" and "Anterior" navigation text nodes', () => {
    const html = `<html><body><div class="contenido">
      <p>Artículo real.</p>
      <span>Siguiente ></span>
      <span>Anterior</span>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Artículo real.');
    expect(result).not.toContain('Siguiente');
    expect(result).not.toContain('Anterior');
  });

  it('removes page counter elements like "1/ 1949"', () => {
    const html = `<html><body><div class="contenido">
      <p>Artículo real.</p>
      <span>1/ 1949</span>
      <span>23 / 100</span>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Artículo real.');
    expect(result).not.toContain('1/ 1949');
    expect(result).not.toContain('23 / 100');
  });

  it('removes links to other comunicaciones and cleans up empty containers', () => {
    const html = `<html><body><div class="contenido">
      <p>Artículo principal.</p>
      <ul>
        <li><a href="?comunicacion=123">Noticia relacionada</a></li>
        <li><a href="?comunicacion=456">Otra noticia</a></li>
      </ul>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Artículo principal.');
    expect(result).not.toContain('Noticia relacionada');
    expect(result).not.toContain('Otra noticia');
  });

  it('removes emoji/symbol wall elements', () => {
    const html = `<html><body><div class="contenido">
      <p>Texto real.</p>
      <p>🌿🌿🌿🌿🌿</p>
      <span>⭐⭐⭐⭐⭐</span>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Texto real.');
    expect(result).not.toContain('🌿🌿🌿');
    expect(result).not.toContain('⭐⭐⭐⭐');
  });

  it('removes counter "1/ 1949" inside a non-leaf element (e.g. <div><span>1</span>/ 1949</div>)', () => {
    const html = `<html><body><div class="contenido">
      <p>Artículo principal.</p>
      <div><span>1</span>/ 1949</div>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Artículo principal.');
    expect(result).not.toContain('1/ 1949');
    expect(result).not.toContain('1949');
  });

  it('removes orphaned emoji-date rows left after cross-article link removal', () => {
    const html = `<html><body><div class="contenido">
      <p>Noticia actual.</p>
      <table><tbody>
        <tr><td>🌿  28/11/2026</td></tr>
        <tr><td>⭐  27/11/2026</td></tr>
      </tbody></table>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Noticia actual.');
    expect(result).not.toContain('28/11/2026');
    expect(result).not.toContain('27/11/2026');
  });

  it('removes "Noticias y alertas" heading text that bleeds into article content', () => {
    const html = `<html><body><div class="contenido">
      <h3>Noticias y alertas</h3>
      <p>Texto real del artículo.</p>
      <span>Noticias  y  alertas</span>
    </div></body></html>`;
    const result = extractArticleContent(html);
    expect(result).toContain('Texto real del artículo.');
    expect(result).not.toContain('Noticias y alertas');
    expect(result).not.toContain('Noticias  y  alertas');
  });

  it('removes realistic "Noticias" listing block at the end of an article', () => {
    const html = `<html><body><div class="contenido">
      <h2>Obras en la calle Mayor</h2>
      <p>El ayuntamiento ha aprobado el proyecto de remodelación.</p>
      <p>Los trabajos comenzarán en enero de 2027.</p>
      <div>1/ 1949</div>
      <table><tbody>
        <tr><td>🌿 <a href="/lv/comunicaciones.asp?comunicacion=100">Otra noticia A</a> 25/11/2026</td></tr>
        <tr><td>🌿 <a href="/lv/comunicaciones.asp?comunicacion=101">Otra noticia B</a> 24/11/2026</td></tr>
      </tbody></table>
      <span>Siguiente &gt;</span>
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain('El ayuntamiento ha aprobado el proyecto de remodelación.');
    expect(result).toContain('Los trabajos comenzarán en enero de 2027.');
    expect(result).not.toContain('1/ 1949');
    expect(result).not.toContain('Otra noticia A');
    expect(result).not.toContain('Otra noticia B');
    expect(result).not.toContain('25/11/2026');
    expect(result).not.toContain('24/11/2026');
    expect(result).not.toContain('Siguiente');
  });
});

// ---------------------------------------------------------------------------
// extractMainImage
// ---------------------------------------------------------------------------

describe('extractMainImage', () => {
  it('extracts first meaningful image URL', () => {
    const html = `<html><body><div class="contenido">
      <img src="/images/foto-noticia.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toBe(`${BASE}/images/foto-noticia.jpg`);
  });

  it('skips images with logo in filename', () => {
    const html = `<html><body><div class="contenido">
      <img src="/images/logo.png" />
      <img src="/images/foto.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('foto.jpg');
    expect(result).not.toContain('logo.png');
  });

  it('returns images with "banner" in filename as valid content (event posters are named banner-X)', () => {
    // Physical promotional banners/posters ("carteles") uploaded by municipalities
    // are often named banner-evento.jpg — they are real content images, not UI chrome.
    const html = `<html><body><div class="contenido">
      <img src="/images/banner-cartel-feria.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('banner-cartel-feria.jpg');
  });

  it('finds image outside content area via two-pass body fallback', () => {
    // Image placed in a non-standard wrapper outside .contenido; must still be found.
    // The .lateral sidebar image must NOT be returned.
    const html = `<html><body>
      <div class="contenido"><p>Texto del artículo sin imagen inline.</p></div>
      <div class="main-wrapper">
        <img src="/images/foto-evento.jpg" />
      </div>
      <div class="lateral">
        <img src="/images/lateral-foto.jpg" />
      </div>
    </body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('foto-evento.jpg');
    expect(result).not.toContain('lateral-foto.jpg');
  });

  it('skips tiny images (width < 80px)', () => {
    const html = `<html><body><div class="contenido">
      <img src="/images/pixel.gif" width="1" height="1" />
      <img src="/images/real.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('real.jpg');
    expect(result).not.toContain('pixel.gif');
  });

  it('skips small height images (height < 80px)', () => {
    const html = `<html><body><div class="contenido">
      <img src="/images/small.gif" width="400" height="10" />
      <img src="/images/real.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('real.jpg');
  });

  it('skips images in nav elements', () => {
    const html = `<html><body><div class="contenido">
      <nav><img src="/images/nav-icon.jpg" /></nav>
      <img src="/images/article-photo.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('article-photo.jpg');
  });

  it('returns null when no meaningful image found', () => {
    const html = `<html><body><div class="contenido"><p>Solo texto.</p></div></body></html>`;
    expect(extractMainImage(html, BASE)).toBeNull();
  });

  it('preserves an image inside a table cell with no accompanying text', () => {
    // Regression: tr/li cleanup was removing image-only rows as "junk cells"
    const html = `<html><body><div class="contenido">
      <p>Texto del artículo.</p>
      <table><tbody><tr><td><img src="/images/foto-tabla.jpg" /></td></tr></tbody></table>
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain('foto-tabla.jpg');
  });

  it('preserves an image inside a list item with no accompanying text', () => {
    const html = `<html><body><div class="contenido">
      <p>Texto del artículo.</p>
      <ul><li><img src="/images/foto-lista.jpg" /></li></ul>
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain('foto-lista.jpg');
  });

  it('still removes orphaned icon+date rows that have no image', () => {
    const html = `<html><body><div class="contenido">
      <p>Artículo real.</p>
      <table><tbody><tr><td>🌿  01/01/2000</td></tr></tbody></table>
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain('Artículo real.');
    expect(result).not.toContain('01/01/2000');
  });

  it('extracts lazy-loaded image URL from data-src when src is empty', () => {
    const html = `<html><body><div class="contenido">
      <img src="" data-src="/images/lazy-foto.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('lazy-foto.jpg');
  });

  it('extracts lazy-loaded image URL from data-lazy when src is a data-URI placeholder', () => {
    const html = `<html><body><div class="contenido">
      <img src="data:image/gif;base64,R0l..." data-lazy="/images/data-lazy-foto.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('data-lazy-foto.jpg');
  });

  it('extracts lazy-loaded image URL from data-original', () => {
    const html = `<html><body><div class="contenido">
      <img src="" data-original="/images/original-foto.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('original-foto.jpg');
  });
});

// ---------------------------------------------------------------------------
// Handler — pagination
// ---------------------------------------------------------------------------

afterEach(() => {
  vi.unstubAllGlobals();
  clearCacheForTesting();
});

// Simulates the real site structure:
// - central area: featured article (no comunicacion= link, so not picked up by the scraper)
// - "Noticias y alertas" block: the actual paginated chronological listing (5 per page)
// - counter "N/ 1949" and optional Siguiente link
function makeListHtml(id, { hasNext = true, totalPages = 1949, pagePos = hasNext ? 1 : totalPages } = {}) {
  const counter = `${pagePos}/ ${totalPages}`;
  const nextLink = hasNext ? `<a href="?comunicacion=&page=${pagePos}">Siguiente &gt;</a>` : '';
  return `<html><body>
    <div class="contenido">
      <h2>Última noticia destacada</h2>
      <p>Texto del artículo central.</p>
    </div>
    <div class="lateral">
      <h3>Noticias y alertas</h3>
      <ul>
        <li>🌿 <a href="${BASE}/lv/comunicaciones.asp?comunicacion=${id}">Noticia ${id}</a> 29/11/2026</li>
      </ul>
      <span>${counter}</span>${nextLink}
    </div>
  </body></html>`;
}

describe('handler (paged list)', () => {
  it('returns items/page/hasMore/actualizacion structure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9001),
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=20` };
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('items');
    expect(body).toHaveProperty('page', 20);
    expect(body).toHaveProperty('hasMore');
    expect(body).toHaveProperty('actualizacion');
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeGreaterThan(0);
  });

  it('requests comunicacion=&page=N-1 on the origin site for API page=N (N>1)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9002, { pagePos: 21 }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=21` };
    await handler(req);
    // For API page=21, site URL must contain comunicacion=&page=20 (N-1 mapping)
    const calledUrl = String(fetchMock.mock.calls[0][0]);
    expect(calledUrl).toContain('comunicacion=&page=20');
  });

  it('page=2 requests comunicacion=&page=1 on the origin site', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9007, { pagePos: 2 }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=2` };
    await handler(req);
    const calledUrl = String(fetchMock.mock.calls[0][0]);
    expect(calledUrl).toContain('comunicacion=&page=1');
  });

  it('detects hasMore=true from "Siguiente" link in list HTML', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9003, { hasNext: true }),
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=22` };
    const res = await handler(req);
    const body = await res.json();
    expect(body.hasMore).toBe(true);
  });

  it('detects hasMore=false when no next-page link in list HTML', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9004, { hasNext: false }),
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=23` };
    const res = await handler(req);
    const body = await res.json();
    expect(body.hasMore).toBe(false);
  });

  it('normalizes page=0 to page=1', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9005),
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=0` };
    const res = await handler(req);
    const body = await res.json();
    expect(body.page).toBe(1);
  });

  it('failed thumbnail sub-fetch does not block or fail page=1 listing', async () => {
    // Main listing call uses comunicacion=&page=1 (empty comunicacion).
    // Detail-image sub-fetches use comunicacion=ID (non-empty). Distinguish by &page= presence.
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url) => {
      const urlStr = String(url);
      if (urlStr.includes('comunicacion=') && !urlStr.includes('comunicacion=&')) {
        // Simulate a failed detail-image fetch (would happen on timeout or network error)
        throw new Error('Network error on thumbnail sub-fetch');
      }
      return { ok: true, text: async () => makeListHtml(7001, { hasNext: false }) };
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=1` };
    const res = await handler(req);
    // Listing must succeed even though the thumbnail sub-fetch threw
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeGreaterThan(0);
    // imagen is null because the sub-fetch failed — that is the expected graceful result
    expect(body.items[0].imagen).toBeNull();
  });

  it('page=2 with no results returns empty items and hasMore=false instead of 502', async () => {
    // Site returns valid HTML but with no article links (e.g. past the last page)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '<html><body><p>No hay más resultados.</p></body></html>',
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=2` };
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items).toHaveLength(0);
    expect(body.hasMore).toBe(false);
    expect(body.page).toBe(2);
    expect(typeof body.actualizacion).toBe('string');
  });

  it('page=1 fetches the base listing URL without any page param', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9006),
    });
    vi.stubGlobal('fetch', fetchMock);
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=1` };
    await handler(req);
    const calledUrl = String(fetchMock.mock.calls[0][0]);
    // For page=1, no page param — just the base URL
    expect(calledUrl).not.toContain('comunicacion=&page=');
    expect(calledUrl).toContain('/lv/comunicaciones.asp');
  });

  it('enriches images for page >= 2 (not only page 1)', async () => {
    const imageUrl = `${BASE}/images/foto-pag2.jpg`;
    // Mock: listing returns one item with no inline image; detail-image fetch returns an image
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url) => {
      const urlStr = String(url);
      if (urlStr.includes('comunicacion=') && !urlStr.includes('comunicacion=&')) {
        // Detail-image sub-fetch: return HTML with an image
        return {
          ok: true,
          text: async () => `<html><body><div class="contenido"><img src="${imageUrl}" /></div></body></html>`,
        };
      }
      return { ok: true, text: async () => makeListHtml(8001, { pagePos: 2 }) };
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=2` };
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.items[0].imagen).toBe(imageUrl);
  });

  it('image cache avoids duplicate detail fetches for the same article id', async () => {
    const imageUrl = `${BASE}/images/cached.jpg`;
    let detailFetchCount = 0;
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url) => {
      const urlStr = String(url);
      if (urlStr.includes('comunicacion=') && !urlStr.includes('comunicacion=&')) {
        detailFetchCount++;
        return {
          ok: true,
          text: async () => `<html><body><div class="contenido"><img src="${imageUrl}" /></div></body></html>`,
        };
      }
      return { ok: true, text: async () => makeListHtml(8002) };
    }));
    // Request the same page twice — second time hits the page cache (no extra fetch)
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=1` };
    await handler(req);
    const firstFetchCount = detailFetchCount;
    await handler(req);
    // Page cache serves the second request without calling fetchDetailImage again
    expect(detailFetchCount).toBe(firstFetchCount);
  });

  it('extracts articles from "Noticias y alertas" block (the real listing source)', async () => {
    // Real page structure: central featured article (no comunicacion= link) +
    // "Noticias y alertas" lateral block with 5 entries per page
    const html = `<html><body>
      <div class="contenido">
        <h2>Última noticia</h2>
        <p>Texto del artículo central.</p>
      </div>
      <div class="lateral">
        <h3>Noticias y alertas</h3>
        <ul>
          <li>🌿 <a href="${BASE}/lv/comunicaciones.asp?comunicacion=100">Noticia A</a> 29/11/2026</li>
          <li>🌿 <a href="${BASE}/lv/comunicaciones.asp?comunicacion=101">Noticia B</a> 28/11/2026</li>
          <li>🌿 <a href="${BASE}/lv/comunicaciones.asp?comunicacion=102">Noticia C</a> 27/11/2026</li>
        </ul>
        <span>1/ 1949</span>
        <a href="?comunicacion=&page=1">Siguiente &gt;</a>
      </div>
    </body></html>`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => html,
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=1` };
    const res = await handler(req);
    const body = await res.json();
    const ids = body.items.map((it) => it.id);
    expect(ids).toContain('100');
    expect(ids).toContain('101');
    expect(ids).toContain('102');
    expect(body.items).toHaveLength(3);
    expect(body.hasMore).toBe(true); // counter 1/ 1949
  });

  it('strips leading emoji/icon characters from article titles', async () => {
    const html = `<html><body>
      <ul>
        <li><a href="${BASE}/lv/comunicaciones.asp?comunicacion=200">🌿 Título con emoji</a> 29/11/2026</li>
        <li><a href="${BASE}/lv/comunicaciones.asp?comunicacion=201">⭐ Título con estrella</a> 28/11/2026</li>
        <li><a href="${BASE}/lv/comunicaciones.asp?comunicacion=202">Título sin icono</a> 27/11/2026</li>
      </ul>
      <span>1/ 1949</span>
    </body></html>`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => html,
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=1` };
    const res = await handler(req);
    const body = await res.json();
    const titles = body.items.map((it) => it.titulo);
    expect(titles).toContain('Título con emoji');
    expect(titles).toContain('Título con estrella');
    expect(titles).toContain('Título sin icono');
    expect(titles.some((t) => /^[\p{Emoji}\p{So}]/u.test(t))).toBe(false);
  });

  it('deduplicates article links appearing multiple times on the same listing page', async () => {
    const html = `<html><body>
      <ul>
        <li><a href="${BASE}/lv/comunicaciones.asp?comunicacion=DUP1">Primera mención</a></li>
        <li><a href="${BASE}/lv/comunicaciones.asp?comunicacion=DUP1">Segunda mención</a></li>
      </ul>
      <span>1/ 1949</span>
    </body></html>`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => html,
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=2` };
    const res = await handler(req);
    const body = await res.json();
    const count = body.items.filter((it) => it.id === 'DUP1').length;
    expect(count).toBe(1);
  });

  it('handler returns imagen field in detail response from extractMainImage', async () => {
    const imageUrl = `${BASE}/images/foto-articulo.jpg`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `<html><body>
        <div class="contenido">
          <h2>Título artículo</h2>
          <img src="${imageUrl}" />
          <p>Texto del artículo.</p>
        </div>
      </body></html>`,
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?id=999` };
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.imagen).toBe(imageUrl);
  });

  it('handler returns imagen: null in detail response when no image found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `<html><body>
        <div class="contenido">
          <h2>Título sin imagen</h2>
          <p>Solo texto, sin imágenes.</p>
        </div>
      </body></html>`,
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?id=998` };
    const res = await handler(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.imagen).toBeNull();
  });

  it('extractArticleContent normalizes data-src to src for lazy-loaded images', () => {
    const html = `<html><body><div class="contenido">
      <p>Texto real.</p>
      <img src="" data-src="/images/lazy.jpg" />
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain(`${BASE}/images/lazy.jpg`);
    // The output src attribute must be the real URL, not empty
    expect(result).not.toMatch(/src=""/);
  });

  it('extractArticleContent normalizes data-lazy to src', () => {
    const html = `<html><body><div class="contenido">
      <p>Texto.</p>
      <img src="data:image/gif;base64,R0l..." data-lazy="/images/data-lazy.jpg" />
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    expect(result).toContain(`${BASE}/images/data-lazy.jpg`);
  });

  it('extractArticleContent removes display:none from lazy-loaded images', () => {
    const html = `<html><body><div class="contenido">
      <p>Texto.</p>
      <img src="/images/foto.jpg" style="display:none;" />
    </div></body></html>`;
    const result = extractArticleContent(html, BASE);
    // display:none must be stripped so the image becomes visible
    expect(result).not.toContain('display:none');
    expect(result).not.toContain('display: none');
    expect(result).toContain('foto.jpg');
  });

  it('extractArticleContent strips "Noticias y alertas" block from detail view', () => {
    // The lateral block that provides the listing must NOT appear when rendering a detail
    const detailHtml = `<html><body>
      <div class="contenido">
        <h2>Obras en la calle Mayor</h2>
        <p>El ayuntamiento aprueba el proyecto.</p>
      </div>
      <div class="lateral">
        <h3>Noticias y alertas</h3>
        <ul>
          <li><a href="${BASE}/lv/comunicaciones.asp?comunicacion=300">Otra noticia</a></li>
        </ul>
        <span>5/ 1949</span>
        <a href="?comunicacion=&page=5">Siguiente &gt;</a>
      </div>
    </body></html>`;
    const result = extractArticleContent(detailHtml, BASE);
    expect(result).toContain('El ayuntamiento aprueba el proyecto.');
    expect(result).not.toContain('Noticias y alertas');
    expect(result).not.toContain('Otra noticia');
    expect(result).not.toContain('5/ 1949');
    expect(result).not.toContain('Siguiente');
  });
});
