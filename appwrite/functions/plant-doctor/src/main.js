/**
 * Appwrite Function: plant-doctor  (AI-proxy voor de foto-scanner)
 * De API-sleutel en het model blijven op de server; de app praat alleen met deze function.
 *
 * Werkt met elk OpenAI-compatibel /chat/completions endpoint met beeld-ondersteuning:
 *   - OpenAI:            AI_BASE_URL=https://api.openai.com/v1   AI_MODEL=gpt-4o-mini   AI_API_KEY=sk-...
 *   - Ollama (open source, gratis, eigen server):  AI_BASE_URL=http://<server>:11434/v1   AI_MODEL=llama3.2-vision (of qwen2.5vl / llava)
 *   - LM Studio / vLLM / llama.cpp server: idem, met hun /v1 URL
 * Environment variables (Function > Settings): AI_BASE_URL, AI_MODEL, AI_API_KEY (optioneel bij Ollama), MAX_IMAGE_CHARS (optioneel)
 * Execute access: "Users" (alleen ingelogde gebruikers).
 */
const SYSTEM = (lang) => `You are an experienced, friendly kitchen-garden plant doctor for the Dutch maritime climate. Analyse the photo together with the plant context and the user's question. ` +
  `Prefer organic, low-risk advice. If the photo is unclear, say so and give a low confidence. Reply ONLY with a JSON object in ${lang === 'en' ? 'English' : 'Dutch'} with keys: ` +
  `"diagnosis" (short title), "category" (one of nutrient|pest|disease|water|light|temperature|other|healthy), "confidence" (0-1), "severity" (low|medium|high), "cause" (1-2 sentences), "steps" (array of 3-5 concrete actions), "prevention" (1 sentence).`;

export default async ({ req, res, log, error }) => {
  if (req.method !== 'POST') return res.json({ error: 'POST only' }, 405);
  if (!req.headers['x-appwrite-user-id']) return res.json({ error: 'login required' }, 401);
  let body = {}; try { body = req.bodyJson || JSON.parse(req.bodyText || '{}'); } catch (e) { return res.json({ error: 'bad json' }, 400); }
  const { lang = 'nl', image, text = '' } = body;
  const maxImg = +process.env.MAX_IMAGE_CHARS || 2_000_000;
  if (image && (typeof image !== 'string' || !image.startsWith('data:image/') || image.length > maxImg)) return res.json({ error: 'invalid or too large image' }, 413);
  const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const headers = { 'Content-Type': 'application/json' }; if (process.env.AI_API_KEY) headers.Authorization = `Bearer ${process.env.AI_API_KEY}`;
  const content = [{ type: 'text', text: String(text).slice(0, 2000) }]; if (image) content.push({ type: 'image_url', image_url: { url: image } });
  try {
    const r = await fetch(`${base}/chat/completions`, { method: 'POST', headers, body: JSON.stringify({ model: process.env.AI_MODEL || 'gpt-4o-mini', temperature: 0.2, max_tokens: 800, messages: [{ role: 'system', content: SYSTEM(lang) }, { role: 'user', content }] }) });
    if (!r.ok) { error(`AI ${r.status}: ${(await r.text()).slice(0, 300)}`); return res.json({ error: 'ai_unavailable' }, 502); }
    const j = await r.json(); const m = String(j.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/);
    if (!m) return res.json({ error: 'no_json' }, 502);
    return res.json(JSON.parse(m[0]));
  } catch (e) { error(e.message); return res.json({ error: 'ai_error' }, 502); }
};
