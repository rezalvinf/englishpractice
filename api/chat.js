// Vercel serverless function: forwards the page's prompt to Gemini.
// The API key stays here on the server, never in the browser.
const BASE = 'https://generativelanguage.googleapis.com/v1beta';
let cachedModel = null; // remembers an auto-detected model between calls

async function callGemini(model, key, prompt) {
  return fetch(`${BASE}/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.9 }
    })
  });
}

// If the configured model name doesn't exist, pick the newest Flash-Lite model
// the key can use, so a renamed model doesn't break the app.
async function findFlashLite(key) {
  const r = await fetch(`${BASE}/models?pageSize=200`, { headers: { 'x-goog-api-key': key } });
  if (!r.ok) return null;
  const d = await r.json();
  const names = (d.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => m.name.replace(/^models\//, ''))
    .filter(n => /flash-lite/.test(n) && !/preview|exp|tts|image|audio|live/.test(n))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  return names[0] || null;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const pass = process.env.APP_PASSWORD;
  if (pass && req.headers['x-app-password'] !== pass) return res.status(401).json({ error: 'wrong password' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY belum di-set' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const prompt = String(body.prompt || '').slice(0, 30000);
  if (!prompt) return res.status(400).json({ error: 'prompt kosong' });

  let model = cachedModel || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  try {
    let r = await callGemini(model, key, prompt);
    if (r.status === 404) {
      const found = await findFlashLite(key);
      if (found && found !== model) { model = found; r = await callGemini(model, key, prompt); }
    }
    if (r.status === 429) return res.status(429).json({ error: 'quota' });
    const d = await r.json();
    if (!r.ok) return res.status(502).json({ error: (d.error && d.error.message) || 'Gemini error', model });
    cachedModel = model;
    const text = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    return res.status(200).json({ text, model });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
