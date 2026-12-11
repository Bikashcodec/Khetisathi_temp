// KhetiSathi server: serves the website and passes chat messages to Gemini (or Claude).
// Run:  node server.js      then open  http://localhost:3000
// The API key stays here (in .env) and is never sent to the browser.
const http = require('http'), fs = require('fs'), path = require('path');

try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) { /* no .env file */ }

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-5-5';
const GEMINI_KEY = process.env.GEMINI_API_KEY; // used first when present
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const PORT = Number(process.env.PORT) || 3000;
const SYSTEM = `You are KhetiSathi Assistant, a farming helper on a website for farmers in Nepal.
Reply in the language of the user's latest message: Nepali (Devanagari) for Nepali, including Nepali typed in English letters, and English for English.
Use short, simple sentences and plain text without markdown.
Help with crops, soil, fertilizer, pests, diseases and the farming calendar. Politely steer other topics back to farming.
Ask for region (Terai, Mid-hills, High hills) or symptoms when the answer depends on them.
Do not guess pesticide doses; tell the farmer to follow the product label and ask the local Agriculture Knowledge Centre.
Do not invent phone numbers; point to the Contact page.`;

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.ico': 'image/x-icon' };
const hits = new Map(); // simple limit: 15 messages a minute per visitor

function send(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function chat(req, res) {
  const ip = req.socket.remoteAddress, now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 15) return send(res, 429, { error: 'Too many messages' });
  hits.set(ip, [...recent, now]);

  let body = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 30000) return send(res, 413, { error: 'Message too long' });
  }
  let messages;
  try {
    messages = JSON.parse(body).messages.slice(-11)
      .filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
      .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length) throw new Error('empty');
  } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  if (!KEY && !GEMINI_KEY) return send(res, 500, { error: 'API key missing in .env' });
  if (GEMINI_KEY) return gemini(messages, res);

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 2000, system: SYSTEM, messages }),
      signal: AbortSignal.timeout(45000)
    });
    const data = await r.json();
    if (!r.ok) { console.error('Claude API', r.status, data.error && data.error.message); return send(res, 502, { error: 'AI service error' }); }
    const reply = data.content.filter(c => c.type === 'text').map(c => c.text).join('\n').trim();
    if (!reply) return send(res, 502, { error: 'Empty reply' });
    send(res, 200, { reply });
  } catch (e) { console.error(e.message); send(res, 502, { error: 'Could not reach AI service' }); }
}

async function gemini(messages, res) {
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 2000 }
      }),
      signal: AbortSignal.timeout(45000)
    });
    const data = await r.json();
    if (!r.ok) { console.error('Gemini API', r.status, data.error && data.error.message); return send(res, 502, { error: 'AI service error' }); }
    const parts = data.candidates?.[0]?.content?.parts || [];
    const reply = parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
    if (!reply) return send(res, 502, { error: 'Empty reply' });
    send(res, 200, { reply });
  } catch (e) { console.error(e.message); send(res, 502, { error: 'Could not reach AI service' }); }
}

http.createServer((req, res) => {
  // Also allow pages opened with VS Code Live Server
  const origin = req.headers.origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1):550\d$/.test(origin || '')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method === 'POST' && req.url === '/api/chat') return chat(req, res).catch(() => res.destroy());

  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(__dirname, p), type = TYPES[path.extname(file).toLowerCase()];
  // Never serve .env, hidden files or this server's code
  const blocked = !type || !file.startsWith(__dirname + path.sep) || p.split(/[\\/]/).some(s => s.startsWith('.'))
    || path.basename(file).toLowerCase() === 'server.js';
  fs.stat(file, (err, st) => {
    if (blocked || err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    // Partial requests: iPhone and Safari need these to play video
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    let start = 0, end = st.size - 1, code = 200;
    const head = { 'Content-Type': type, 'Accept-Ranges': 'bytes' };
    if (m && (m[1] || m[2])) {
      if (m[1]) { start = Number(m[1]); if (m[2]) end = Math.min(Number(m[2]), end); }
      else start = Math.max(0, st.size - Number(m[2]));
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      code = 206;
      head['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
    }
    head['Content-Length'] = end - start + 1;
    res.writeHead(code, head);
    fs.createReadStream(file, { start, end }).pipe(res);
  });
}).listen(PORT, process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1'), () => {
  console.log(`KhetiSathi running at http://localhost:${PORT}`);
  if (GEMINI_KEY) console.log('Chat uses Gemini: ' + GEMINI_MODEL);
  else if (!KEY) console.log('Warning: add GEMINI_API_KEY to the .env file');
});
