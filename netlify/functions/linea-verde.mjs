import * as cheerio from "cheerio";

const BASE = "https://www.lineaverdemalpartidadeplasencia.es";
const LIST_URL = `${BASE}/lv/comunicaciones.asp`;
const CACHE_MS = 10 * 60 * 1000;
const DETAIL_CACHE_MS = 10 * 60 * 1000;

/** @type {{ pages: Map<number,{data:object,expiresAt:number}>, details: Map<string,{data:object,expiresAt:number}>, images: Map<string,{data:string|null,expiresAt:number}> }} */
const cache = { pages: new Map(), details: new Map(), images: new Map() };

const FETCH_HEADERS = {
  "User-Agent": "Mozilla/5.0 (compatible; GuiaHORECAChinata/1.2)",
  Accept: "text/html,application/xhtml+xml",
};

const RESPONSE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "public, max-age=120, s-maxage=600",
  "Access-Control-Allow-Origin": "*",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const cleanText = (text = "") =>
  text.replace(/ /g, " ").replace(/\s+/g, " ").trim();

function safeArticleUrl(raw) {
  try {
    const url = new URL(raw, LIST_URL);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "www.lineaverdemalpartidadeplasencia.es" ||
      url.pathname !== "/lv/comunicaciones.asp" ||
      !url.searchParams.has("comunicacion")
    )
      return null;
    return url;
  } catch {
    return null;
  }
}

function resolveImg(src) {
  if (!src) return null;
  try {
    return new URL(src, BASE).href;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Content extraction helpers (exported for unit testing)
// ---------------------------------------------------------------------------

/** CSS class patterns considered page chrome (nav, menus, share widgets…). */
const NOISE_CLASS_RE = /\b(nav|menu|breadcrumb|share|compartir|sidebar|widget|banner|anuncio|publicidad|footer|header)\b/;

/**
 * Extract clean article content from a full page HTML string.
 * Strips navigation, breadcrumbs, share buttons and other page chrome.
 * Exported for unit testing.
 */
export function extractArticleContent(rawHtml, baseUrl = BASE) {
  const $ = cheerio.load(rawHtml, { decodeEntities: false });

  // Find main content container; fall back to <body>
  let contentEl = $(".contenido, .noticia, article, main, #contenido, #main").first();
  if (!contentEl.length) contentEl = $("body");

  // Remove structural chrome tags inside the content area
  contentEl.find("nav, header, footer, aside, script, style, iframe, noscript").remove();

  // Remove elements whose class name suggests they are navigation/widget chrome
  contentEl.find("[class]").each((_i, el) => {
    const cls = (el.attribs?.class ?? "").toLowerCase();
    if (NOISE_CLASS_RE.test(cls)) $(el).remove();
  });

  // Remove any element whose full text content is exactly "Noticias y alertas"
  // (the sidebar heading that sometimes bleeds into the article content area)
  contentEl.find("h1, h2, h3, h4, h5, h6, p, td, th, li, span, div").each((_i, el) => {
    if (el.type !== "tag") return;
    const t = $(el).text().trim().toLowerCase().replace(/\s+/g, " ");
    if (t === "noticias y alertas") $(el).remove();
  });

  // Remove entire rows/items that contain cross-article or pagination links,
  // so orphaned "🌿  28/11/2026" cells don't survive after the <a> is stripped
  contentEl.find("a[href*='comunicacion='], a[href*='pag=']").each((_i, el) => {
    const $closest = $(el).closest("tr, li");
    if ($closest.length) $closest.remove();
    else $(el).remove();
  });

  // Remove any element whose COMPLETE text is a page counter ("1/ 1949").
  // Works on both leaf and non-leaf nodes (e.g. <td><span>1</span>/ 1949</td>).
  contentEl.find("td, th, p, span, div").each((_i, el) => {
    if (el.type !== "tag") return;
    const t = $(el).text().trim();
    if (/^\d+\s*\/\s*\d+$/.test(t)) $(el).remove();
  });

  // Remove leaf nav-word nodes ("Siguiente", "Anterior")
  contentEl.find("*").each((_i, el) => {
    if (el.type !== "tag") return;
    const $el = $(el);
    if ($el.children("*").length > 0) return;
    const t = $el.text().trim();
    if (/^(siguiente|anterior)\s*[>→»]?\s*$/i.test(t)) $el.remove();
  });

  // Remove table rows / list items with no real word content (≥3 consecutive letters).
  // These are orphaned icon+date cells left after link removal: "🌿  28/11/2026".
  // Skip rows/items that contain images — an image-only cell is valid article content.
  contentEl.find("tr, li").each((_i, el) => {
    if (el.type !== "tag") return;
    const $el = $(el);
    if ($el.find("p, h1, h2, h3, h4, h5, h6").length > 0) return;
    if ($el.find("img").length > 0) return;
    if (/\p{L}{3,}/u.test($el.text())) return;
    $el.remove();
  });

  // Remove tables / lists emptied by the above cleanup.
  // Skip containers that still hold images.
  contentEl.find("table, ul, ol").each((_i, el) => {
    if ($(el).find("img").length > 0) return;
    if (!$(el).text().trim()) $(el).remove();
  });

  // Remove leaf elements that are symbol/emoji walls (no Unicode letters or digits)
  contentEl.find("*").each((_i, el) => {
    if (el.type !== "tag") return;
    const $el = $(el);
    if ($el.children("*").length > 0) return;
    const t = $el.text().trim();
    if (t.length >= 3 && !/[\p{L}\p{N}]/u.test(t)) $el.remove();
  });

  // Fix lazy-loaded images: when src is empty or a data-URI placeholder, use data-src/data-lazy
  // as the real source; also remove display:none so the image is visible when rendered.
  contentEl.find("img").each((_i, el) => {
    if (el.type !== "tag") return;
    const dataSrc = el.attribs?.["data-src"] ?? el.attribs?.["data-lazy"] ?? el.attribs?.["data-original"];
    if (dataSrc) {
      const currentSrc = el.attribs?.src ?? "";
      if (!currentSrc || currentSrc.startsWith("data:") || /spacer|blank|placeholder/i.test(currentSrc)) {
        el.attribs.src = dataSrc;
      }
    }
    if (el.attribs?.style) {
      el.attribs.style = el.attribs.style.replace(/display\s*:\s*none\s*;?/gi, "").trim();
      if (!el.attribs.style) delete el.attribs.style;
    }
  });

  // Strip on* event attributes and resolve relative URLs
  contentEl.find("*").each((_i, el) => {
    if (el.type !== "tag") return;
    const attribs = el.attribs ?? {};
    for (const attr of Object.keys(attribs)) {
      if (/^on/i.test(attr)) delete el.attribs[attr];
    }
    for (const attr of ["src", "href", "action"]) {
      if (attribs[attr]) {
        try {
          el.attribs[attr] = new URL(attribs[attr], baseUrl).href;
        } catch { /* leave as-is */ }
      }
    }
  });

  return contentEl.html() ?? "";
}

/**
 * Find the first meaningful article image in a full page HTML string.
 * Skips logos, banners, navigation icons and tiny tracking pixels.
 * Exported for unit testing.
 */
export function extractMainImage(rawHtml, baseUrl = BASE) {
  const $ = cheerio.load(rawHtml);

  // Filename patterns that indicate UI chrome rather than content images.
  // "banner" is intentionally excluded: physical event banners/posters ("carteles")
  // uploaded to municipal sites are often named banner-evento.jpg and are real content.
  const CHROME_SRC_RE = /logo|header|footer|spacer|pixel|blank|icon|button/i;

  function firstImg(rootEl) {
    let result = null;
    rootEl.find("img").each((_i, el) => {
      if (result) return;
      // Prefer data-src / data-lazy (lazy-loaded images) over src when src is empty or a placeholder
      const rawSrc = el.attribs?.src ?? "";
      const dataSrc = el.attribs?.["data-src"] ?? el.attribs?.["data-lazy"] ?? el.attribs?.["data-original"] ?? "";
      const isPlaceholder = !rawSrc || rawSrc.startsWith("data:") || /spacer|blank|placeholder/i.test(rawSrc);
      const src = (isPlaceholder && dataSrc) ? dataSrc : rawSrc;
      if (!src || CHROME_SRC_RE.test(src)) return;
      // Skip tiny images (tracking pixels, decorative spacers)
      const w = parseInt(el.attribs?.width ?? "0", 10);
      const h = parseInt(el.attribs?.height ?? "0", 10);
      if ((w > 0 && w < 80) || (h > 0 && h < 80)) return;
      try { result = new URL(src, baseUrl).href; } catch { /* skip */ }
    });
    return result;
  }

  // Pass 1: content area only (strips nav/menu within it)
  const contentEl = $(".contenido, .noticia, article, main, #contenido").first();
  if (contentEl.length) {
    contentEl.find("nav, header, .nav, .menu, [class*='nav'], [class*='menu']").remove();
    const img = firstImg(contentEl);
    if (img) return img;
  }

  // Pass 2: full body minus structural chrome (catches images placed outside the content div,
  // e.g. a wrapper figure or a non-standard layout; also removes the lateral/sidebar block)
  const body = $("body");
  body.find("nav, header, footer, aside, script, style").remove();
  body
    .find(".nav, .menu, .lateral, .sidebar, .header, .footer, [class*='nav'], [class*='menu']")
    .remove();
  return firstImg(body);
}

// ---------------------------------------------------------------------------
// Scraping a single listing page from the site (pageNum = 1-indexed page= param)
// ---------------------------------------------------------------------------

async function fetchOnePage(pageNum) {
  // Site paginates as: appPage=1 → no params (counter "1/ 1949"),
  //                    appPage=N → ?comunicacion=&page=${N-1} (counter "N/ 1949")
  const url = pageNum === 1 ? LIST_URL : `${LIST_URL}?comunicacion=&page=${pageNum - 1}`;
  const res = await fetch(url, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(6000) });
  if (!res.ok) return { items: [], hasMore: false };

  const html = await res.text();
  const $ = cheerio.load(html);

  // Scan the full page: the chronological listing lives in the "Noticias y alertas"
  // block (bottom-right), while extractArticleContent handles cleanup in detail view.
  const items = [];
  const seenIds = new Set();

  $('a[href*="comunicacion="]').each((_i, el) => {
    const href = $(el).attr("href");
    const safeUrl = safeArticleUrl(href);
    if (!safeUrl) return;

    const id = safeUrl.searchParams.get("comunicacion");
    if (!id || seenIds.has(id)) return; // Skip pagination links (empty id) and duplicates
    seenIds.add(id);

    // Strip leading emoji/icon characters that may appear inside the link text (e.g. "🌿 Título")
    const rawTitle = cleanText($(el).text());
    const titulo = rawTitle.replace(/^[^\p{L}\p{N}]+/u, "").trim();
    if (!titulo) return;

    const parentText = cleanText($(el).closest("tr, li, div, td").text());
    const dateMatch = parentText.match(/(\d{2}\/\d{2}\/\d{4})/);
    const fecha = dateMatch ? dateMatch[1] : null;

    const imgEl = $(el).find("img").first();
    const imgSrc = imgEl.attr("src") ?? null;
    const imagen = resolveImg(imgSrc);

    items.push({ id, titulo, fecha, url: safeUrl.href, imagen });
  });

  // hasMore: prefer page counter "N/ total" (total > 100 distinguishes it from dates like "29/11"),
  // fall back to "Siguiente" text link
  const bodyText = $("body").text();
  const counterRe = /\b(\d+)\s*\/\s*(\d+)\b/g;
  let hasMore = false;
  let usedCounter = false;
  let m;
  while ((m = counterRe.exec(bodyText)) !== null) {
    const total = parseInt(m[2]);
    if (total > 100) {
      hasMore = items.length > 0 && parseInt(m[1]) < total;
      usedCounter = true;
      break;
    }
  }

  if (!usedCounter) {
    const hasSiguienteText = $("a").toArray().some(
      (el) => /siguiente/i.test(cleanText($(el).text()))
    );
    hasMore = items.length > 0 && hasSiguienteText;
  }

  return { items, hasMore };
}

// ---------------------------------------------------------------------------
// Fetch first image from detail page (for items missing a list-level image)
// ---------------------------------------------------------------------------

async function fetchDetailImage(articleUrl, id) {
  const now = Date.now();
  const cached = cache.images.get(id);
  if (cached && now < cached.expiresAt) return cached.data;

  try {
    const res = await fetch(articleUrl, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(4000) });
    if (!res.ok) {
      cache.images.set(id, { data: null, expiresAt: now + DETAIL_CACHE_MS });
      return null;
    }
    const html = await res.text();
    const imgUrl = extractMainImage(html);
    cache.images.set(id, { data: imgUrl, expiresAt: now + DETAIL_CACHE_MS });
    return imgUrl;
  } catch {
    return null; // Network/timeout errors are not cached (allow retry next page load)
  }
}

// ---------------------------------------------------------------------------
// Return one API page (1-based), with per-page cache
// ---------------------------------------------------------------------------

async function extractPage(pageNum) {
  const now = Date.now();
  const cached = cache.pages.get(pageNum);
  if (cached && now < cached.expiresAt) return cached.data;

  // pageNum is 1-based; site uses comunicacion=&page=N (also 1-based, direct mapping)
  const { items, hasMore } = await fetchOnePage(pageNum);

  if (items.length === 0 && pageNum > 1) {
    // Past the end of content — return a valid empty page, not an error
    return { items: [], page: pageNum, hasMore: false, actualizacion: new Date().toISOString() };
  }
  if (items.length === 0) {
    throw new Error("No se encontraron noticias en la página de origen");
  }

  // Enrich images for all pages via per-id image cache (avoids redundant fetches across pages)
  const withoutImage = items.filter((n) => !n.imagen).slice(0, 12);
  if (withoutImage.length > 0) {
    const resolved = await Promise.allSettled(
      withoutImage.map((n) => fetchDetailImage(n.url, n.id))
    );
    resolved.forEach((r, i) => {
      if (r.status === "fulfilled" && r.value) {
        withoutImage[i].imagen = r.value;
      }
    });
  }

  const data = {
    items,
    page: pageNum,
    hasMore,
    actualizacion: new Date().toISOString(),
  };

  cache.pages.set(pageNum, { data, expiresAt: now + CACHE_MS });
  return data;
}

// ---------------------------------------------------------------------------
// Detail page for a single article
// ---------------------------------------------------------------------------

async function extractDetails(id) {
  const now = Date.now();
  const cached = cache.details.get(id);
  if (cached && now < cached.expiresAt) return cached.data;

  const articleUrl = `${LIST_URL}?comunicacion=${encodeURIComponent(id)}`;
  const safeUrl = safeArticleUrl(articleUrl);
  if (!safeUrl) throw new Error("ID de comunicación inválido");

  const res = await fetch(safeUrl.href, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} al obtener detalle`);

  const html = await res.text();
  const $ = cheerio.load(html);

  const titulo = cleanText($("h1, h2").first().text()) || cleanText($("title").text());

  // Date
  const bodyText = $("body").text();
  const dateMatch = bodyText.match(/(\d{2}\/\d{2}\/\d{4})/);
  const fecha = dateMatch ? dateMatch[1] : null;

  // Extract clean content (noise stripped, relative URLs resolved, on* removed)
  const contenidoHtml = extractArticleContent(html);
  const imagen = extractMainImage(html);

  const detail = { id, titulo, fecha, url: safeUrl.href, contenidoHtml, imagen };
  cache.details.set(id, { data: detail, expiresAt: now + DETAIL_CACHE_MS });
  return detail;
}

// ---------------------------------------------------------------------------
// Netlify Function handler
// ---------------------------------------------------------------------------

/** Exported only for unit tests — clears both caches so each test starts fresh. */
export function clearCacheForTesting() {
  cache.pages.clear();
  cache.details.clear();
  cache.images.clear();
}

export default async function handler(req) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const pageParam = url.searchParams.get("page");

  try {
    if (id) {
      // Validate id: only digits
      if (!/^\d+$/.test(id)) {
        return new Response(JSON.stringify({ error: "ID inválido" }), {
          status: 400,
          headers: RESPONSE_HEADERS,
        });
      }
      const data = await extractDetails(id);
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: RESPONSE_HEADERS,
      });
    }

    const pageNum = Math.max(1, parseInt(pageParam ?? "1") || 1);
    const data = await extractPage(pageNum);
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: RESPONSE_HEADERS,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: RESPONSE_HEADERS,
    });
  }
}
