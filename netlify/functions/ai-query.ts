// Netlify serverless function — Anthropic API proxy.
// The API key is read from process.env on the server and never exposed in the client bundle.
// If ANTHROPIC_API_KEY is not set, responds with { error: "not_configured" } so the
// frontend can activate its deterministic fallback without a noisy error.

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-haiku-4-5';
const MAX_TOKENS = 1024;

interface RequestBody {
  query: string;
  language: string;
  catalog: string;
}

interface NetlifyEvent {
  httpMethod: string;
  body: string | null;
}

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) };
  }

  const apiKey = process.env['ANTHROPIC_API_KEY'];
  if (!apiKey) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'not_configured' }),
    };
  }

  let body: RequestBody;
  try {
    body = JSON.parse(event.body ?? '{}') as RequestBody;
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_json' }) };
  }

  const { query, language, catalog } = body;
  if (!query || !catalog) {
    return { statusCode: 400, body: JSON.stringify({ error: 'missing_fields' }) };
  }

  const systemPrompt =
    `Eres un asistente turístico para Malpartida de Plasencia (Extremadura, España). ` +
    `SOLO puedes referenciar lugares cuyo "id" aparezca en el catálogo que se adjunta. ` +
    `Nunca inventes teléfonos, direcciones, horarios ni precios que no figuren en el catálogo. ` +
    `Responde SIEMPRE con JSON válido y nada más: {"items":[{"id":"...","reason":"..."}],"summary":"..."}. ` +
    `Incluye entre 1 y 5 items. Responde en el idioma: ${language}.`;

  const userMessage = `Catálogo:\n${catalog}\n\nPregunta del visitante: ${query}`;

  const anthropicResponse = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!anthropicResponse.ok) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_error', status: anthropicResponse.status }),
    };
  }

  const anthropicData = (await anthropicResponse.json()) as {
    content?: Array<{ type: string; text: string }>;
  };

  const textBlock = anthropicData.content?.find((b) => b.type === 'text');
  if (!textBlock) {
    return { statusCode: 502, body: JSON.stringify({ error: 'no_text_in_response' }) };
  }

  // Strip possible markdown code fences
  const rawText = textBlock.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { statusCode: 502, body: JSON.stringify({ error: 'unparseable_response', raw: rawText }) };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parsed),
  };
};
