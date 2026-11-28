import * as cheerio from "cheerio";

const BASE = "https://www.lineaverdemalpartidadeplasencia.es";
const LIST_URL = `${BASE}/lv/comunicaciones.asp`;
const CACHE_MS = 10 * 60 * 1000;
const DETAIL_CACHE_MS = 10 * 60 * 1000;

/** @type {{ list: null | object, listExpiresAt: number, details: Map<string,{data:object,expiresAt:number}> }} */
const cache = { list: null, listExpiresAt: 0, details: new Map() };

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

/** Sanitize HTML: strip scripts/styles/iframes and on* attributes. */
function sanitizeHtml(html = "") {
  const $ = cheerio.load(html, { decodeEntities: false });
  $("script, style, iframe, noscript").remove();
  $("*").each((_i, el) => {
    if (el.type !== "tag") return;
    const attribs = el.attribs ?? {};
    for (const attr of Object.keys(attribs)) {
      if (/^on/i.test(attr)) delete el.attribs[attr];
    }
    // resolve relative src/href against BASE
    for (const attr of ["src", "href", "action"]) {
      if (attribs[attr]) {
        try {
          el.attribs[attr] = new URL(attribs[attr], BASE).href;
        } catch {
          // leave as-is
        }
      }
    }
  });
  return $.html("body > *") || $.html();
}

// ---------------------------------------------------------------------------
// Scraping a single listing page
// ---------------------------------------------------------------------------

async function fetchListPage(page) {
  const url = `${LIST_URL}${page > 0 ? `?pag=${page}` : ""}`;
  const res = await fetch(url, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(8000) });
  if (!res.ok) return [];

  const html = await res.text();
  const $ = cheerio.load(html);
  const items = [];

  $('a[href*="comunicacion="]').each((_i, el) => {
    const href = $(el).attr("href");
    const safeUrl = safeArticleUrl(href);
    if (!safeUrl) return;

    const id = safeUrl.searchParams.get("comunicacion");
    if (!id) return;

    const titulo = cleanText($(el).text());
    if (!titulo) return;

    // Date: look for sibling/parent text matching dd/mm/yyyy
    const parentText = cleanText($(el).closest("tr, li, div").text());
    const dateMatch = parentText.match(/(\d{2}\/\d{2}\/\d{4})/);
    const fecha = dateMatch ? dateMatch[1] : null;

    // Image: any <img> within the link's container
    const imgEl = $(el).find("img").first();
    const imgSrc = imgEl.attr("src") ?? null;
    const imagen = resolveImg(imgSrc);

    items.push({ id, titulo, fecha, url: safeUrl.href, imagen });
  });

  return items;
}

// ---------------------------------------------------------------------------
// Fetch first image from detail page (for items missing a list-level image)
// ---------------------------------------------------------------------------

async function fetchDetailImage(articleUrl) {
  try {
    const res = await fetch(articleUrl, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const html = await res.text();
    const $ = cheerio.load(html);
    // Look for the first meaningful image in the main content area
    let found = null;
    $("img").each((_i, el) => {
      if (found) return;
      const src = $(el).attr("src");
      if (!src || /logo|banner|header|footer|spacer|pixel|blank/i.test(src)) return;
      const resolved = resolveImg(src);
      if (resolved) found = resolved;
    });
    return found;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Build the full list (parallel pages, up to 30 items)
// ---------------------------------------------------------------------------

async function extractList() {
  const now = Date.now();
  if (cache.list && now < cache.listExpiresAt) return cache.list;

  // Fetch pages 0..5 in parallel (page=0 is the first page)
  const pageResults = await Promise.allSettled(
    [0, 1, 2, 3, 4, 5].map((p) => fetchListPage(p))
  );

  const seen = new Set();
  const noticias = [];

  for (const r of pageResults) {
    if (r.status !== "fulfilled") continue;
    for (const item of r.value) {
      if (seen.has(item.id) || noticias.length >= 30) continue;
      seen.add(item.id);
      noticias.push(item);
    }
  }

  if (noticias.length === 0) {
    throw new Error("No se encontraron noticias en ninguna página");
  }

  // Resolve detail images in parallel for items without an image (first ~12)
  const withoutImage = noticias.filter((n) => !n.imagen).slice(0, 12);
  if (withoutImage.length > 0) {
    const resolved = await Promise.allSettled(
      withoutImage.map((n) => fetchDetailImage(n.url))
    );
    resolved.forEach((r, i) => {
      if (r.status === "fulfilled" && r.value) {
        withoutImage[i].imagen = r.value;
      }
    });
  }

  const result = {
    origen: LIST_URL,
    actualizacion: new Date().toISOString(),
    noticias,
  };

  cache.list = result;
  cache.listExpiresAt = now + CACHE_MS;
  return result;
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

  // Main content: look for the article body container
  let contentEl = $(".contenido, .noticia, article, main, #contenido").first();
  if (!contentEl.length) contentEl = $("body");

  // Extract and resolve all images
  contentEl.find("img").each((_i, el) => {
    const src = $(el).attr("src");
    if (src) $(el).attr("src", resolveImg(src) ?? src);
  });

  const contenidoHtml = sanitizeHtml(contentEl.html() ?? "");

  const detail = { id, titulo, fecha, url: safeUrl.href, contenidoHtml };
  cache.details.set(id, { data: detail, expiresAt: now + DETAIL_CACHE_MS });
  return detail;
}

// ---------------------------------------------------------------------------
// Netlify Function handler
// ---------------------------------------------------------------------------

export default async function handler(req) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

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

    const data = await extractList();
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
