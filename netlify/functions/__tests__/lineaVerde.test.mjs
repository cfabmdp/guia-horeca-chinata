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

  it('skips banner images', () => {
    const html = `<html><body><div class="contenido">
      <img src="/images/banner-top.jpg" />
      <img src="/images/real-photo.jpg" />
    </div></body></html>`;
    const result = extractMainImage(html, BASE);
    expect(result).toContain('real-photo.jpg');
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
});

// ---------------------------------------------------------------------------
// Handler — pagination
// ---------------------------------------------------------------------------

afterEach(() => {
  vi.unstubAllGlobals();
  clearCacheForTesting();
});

function makeListHtml(id, { hasNext = true, totalPages = 1949 } = {}) {
  const counter = hasNext ? `1/ ${totalPages}` : `${totalPages}/ ${totalPages}`;
  const nextLink = hasNext ? `<a href="?comunicacion=&page=2">Siguiente &gt;</a>` : '';
  return `<html><body>
    <table><tr><td>
      <a href="${BASE}/lv/comunicaciones.asp?comunicacion=${id}">Noticia ${id}</a>
      29/11/2026
    </td></tr></table>
    <span>${counter}</span>${nextLink}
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

  it('requests comunicacion=&page=N on the origin site for API page=N', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9002),
    });
    vi.stubGlobal('fetch', fetchMock);
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=21` };
    await handler(req);
    // For API page=21, site URL must contain comunicacion=&page=21 (1-based, direct mapping)
    const calledUrl = String(fetchMock.mock.calls[0][0]);
    expect(calledUrl).toContain('comunicacion=&page=21');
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

  it('page=1 requests comunicacion=&page=1 on the origin site', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => makeListHtml(9006),
    });
    vi.stubGlobal('fetch', fetchMock);
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=1` };
    await handler(req);
    const calledUrl = String(fetchMock.mock.calls[0][0]);
    expect(calledUrl).toContain('comunicacion=&page=1');
    expect(calledUrl).toContain('/lv/comunicaciones.asp');
  });

  it('excludes sidebar "Noticias y alertas" links from listing results', async () => {
    const html = `<html><body>
      <div class="contenido">
        <table><tr><td>
          <a href="${BASE}/lv/comunicaciones.asp?comunicacion=MAIN1">Noticia principal</a>
          29/11/2026
        </td></tr></table>
        <span>1/ 1949</span>
        <a href="?comunicacion=&page=2">Siguiente &gt;</a>
      </div>
      <div class="sidebar">
        <h3>Noticias y alertas</h3>
        <a href="${BASE}/lv/comunicaciones.asp?comunicacion=SIDE1">Noticia lateral 1</a>
        <a href="${BASE}/lv/comunicaciones.asp?comunicacion=SIDE2">Noticia lateral 2</a>
      </div>
    </body></html>`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      text: async () => html,
    }));
    const req = { url: `${BASE}/.netlify/functions/linea-verde?page=2` };
    const res = await handler(req);
    const body = await res.json();
    const ids = body.items.map((it) => it.id);
    expect(ids).toContain('MAIN1');
    expect(ids).not.toContain('SIDE1');
    expect(ids).not.toContain('SIDE2');
  });

  it('deduplicates article links appearing multiple times on the same listing page', async () => {
    const html = `<html><body>
      <div class="contenido">
        <a href="${BASE}/lv/comunicaciones.asp?comunicacion=DUP1">Primera mención</a>
        <a href="${BASE}/lv/comunicaciones.asp?comunicacion=DUP1">Segunda mención</a>
        <span>1/ 1949</span>
      </div>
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
});
