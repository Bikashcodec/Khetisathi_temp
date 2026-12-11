// KhetiSathi chat backend for Cloudflare Workers (free plan).
// GitHub Pages can only serve files, so this small program receives the chat
// message, adds the secret Gemini key, asks Gemini, and sends the answer back.
//
// Settings (Cloudflare dashboard > your Worker > Settings > Variables and Secrets):
//   GEMINI_API_KEY   (Secret)  your Gemini key. It never reaches the browser.
//   ALLOWED_ORIGINS  (Text)    websites allowed to use the chat, comma separated,
//                              e.g.  https://YOUR-NAME.github.io
//   GEMINI_MODEL     (Text, optional)  default: gemini-3.5-flash-lite

const SYSTEM = `You are KhetiSathi Assistant, a farming helper on a website for farmers in Nepal.
Reply in the language of the user's latest message: Nepali (Devanagari) for Nepali, including Nepali typed in English letters, and English for English.
Use short, simple sentences and plain text without markdown.
Help with crops, soil, fertilizer, pests, diseases and the farming calendar. Politely steer other topics back to farming.
Ask for region (Terai, Mid-hills, High hills) or symptoms when the answer depends on them.
Do not guess pesticide doses; tell the farmer to follow the product label and ask the local Agriculture Knowledge Centre.
Do not invent phone numbers; point to the Contact page.`;

const LIMIT_PER_MINUTE = 15; // per visitor; best effort (each Worker copy counts separately)
const hits = new Map();

function json(data, status, cors) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
    const originOk = allowed.includes(origin);
    const cors = originOk ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    } : { 'Vary': 'Origin' };

    if (request.method === 'OPTIONS') return new Response(null, { status: originOk ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return json({ error: 'Use POST' }, 405, cors);
    if (!originOk) return json({ error: 'This website is not allowed to use the chat' }, 403, cors);
    if (!env.GEMINI_API_KEY) return json({ error: 'GEMINI_API_KEY is not set' }, 500, cors);

    // Simple per-visitor limit
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown', now = Date.now();
    const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
    if (recent.length >= LIMIT_PER_MINUTE) return json({ error: 'Too many messages' }, 429, cors);
    hits.set(ip, [...recent, now]);
    if (hits.size > 5000) hits.clear();

    // Read and clean the messages (same rules as server.js)
    let messages;
    try {
      const body = await request.text();
      if (body.length > 30000) return json({ error: 'Message too long' }, 413, cors);
      messages = JSON.parse(body).messages.slice(-11)
        .filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
        .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
      while (messages.length && messages[0].role !== 'user') messages.shift();
      if (!messages.length) throw new Error('empty');
    } catch (e) { return json({ error: 'Bad request' }, 400, cors); }

    const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: 2000 }
        }),
        signal: AbortSignal.timeout(25000)
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        console.error('Gemini API', r.status, data.error && data.error.message);
        return json({ error: r.status === 429 ? 'AI is busy, try again soon' : 'AI service error' }, r.status === 429 ? 429 : 502, cors);
      }
      const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const reply = parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
      if (!reply) return json({ error: 'Empty reply' }, 502, cors);
      return json({ reply }, 200, cors);
    } catch (e) {
      console.error(e && e.message);
      return json({ error: 'Could not reach AI service' }, 502, cors);
    }
  }
};
