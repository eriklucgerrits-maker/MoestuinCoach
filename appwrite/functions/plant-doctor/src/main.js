/**
 * Appwrite Function: plant-doctor  v2.1.0
 * Plantendokter voor Moestuinvriendje, met drie standen:
 *   mode "ping"      -> controleert welke diensten zijn ingesteld (zonder iets te verbruiken)
 *   mode "identify"  -> welke plant is dit? Pl@ntNet (aanbevolen) of, als terugval, een vision-AI
 *   mode "diagnose"  -> wat is er mis met de plant? Vision-AI (OpenAI-compatibel endpoint)
 * API-sleutels blijven hier op de server; de app krijgt ze nooit te zien.
 *
 * Environment variables (Functions > jouw function > Settings > Environment variables):
 *   PLANTNET_API_KEY     sleutel van my.plantnet.org (gratis plan: 500 herkenningen per dag)
 *   PLANTNET_PROJECT     optioneel, standaard "all"
 *   AI_BASE_URL          bv. https://generativelanguage.googleapis.com/v1beta/openai  (Gemini)
 *                            of https://api.openai.com/v1                              (OpenAI)
 *                            of http://<jouw-server>:11434/v1                          (Ollama, open source)
 *   AI_MODEL             exacte model-ID van de provider (moet foto's kunnen lezen)
 *   AI_API_KEY           sleutel van die provider (bij Ollama leeg laten)
 *   AI_REASONING_EFFORT  optioneel, bv. "low" (Gemini 2.5/3: houdt het snel en laat tokens over voor het antwoord)
 *   AI_MAX_TOKENS        optioneel, standaard 2000
 *   MAX_PER_HOUR         optioneel, maximaal aantal verzoeken per gebruiker per uur (standaard 60, per actieve instantie)
 * Execute access: "Users" (alleen ingelogde gebruikers). Synchrone uitvoeringen kennen bij Appwrite een harde limiet van 30 s,
 * daarom breken verzoeken naar externe diensten na 22 s af.
 */
const VERSION = '2.1.0';
const ORGANS = ['auto', 'leaf', 'flower', 'fruit', 'bark'];
const CATEGORIES = ['nutrient', 'pest', 'disease', 'water', 'light', 'temperature', 'other', 'healthy'];
const MAX_IMAGES = 4;
const TIMEOUT_MS = 22000;
const rate = new Map();

class HttpErr extends Error {
  constructor(status, code, detail) { super(code); this.status = status; this.code = code; this.detail = detail; }
}
const env = (k, d = '') => String(process.env[k] || d).trim();
const llmConfigured = () => !!(env('AI_API_KEY') || env('AI_BASE_URL'));
const plantnetConfigured = () => !!env('PLANTNET_API_KEY');

async function fetchT(url, opt, ms = TIMEOUT_MS) {
  const ac = new AbortController(); const timer = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, Object.assign({}, opt, { signal: ac.signal })); }
  catch (e) { if (e && e.name === 'AbortError') throw new HttpErr(504, 'timeout'); throw new HttpErr(502, 'upstream', String(e && e.message).slice(0, 200)); }
  finally { clearTimeout(timer); }
}
function checkRate(userId) {
  const limit = +env('MAX_PER_HOUR') || 60; const now = Date.now(); const list = (rate.get(userId) || []).filter((x) => now - x < 3600e3);
  if (list.length >= limit) throw new HttpErr(429, 'rate_limited'); list.push(now); rate.set(userId, list);
  if (rate.size > 5000) rate.clear();
}
function parseImage(dataUrl, maxChars) {
  const s = String(dataUrl || '');
  if (s.length > maxChars) throw new HttpErr(413, 'too_large');
  const m = /^data:(image\/(?:jpeg|png|webp));base64,/.exec(s);
  if (!m) throw new HttpErr(400, 'unsupported_image');
  return { mime: m[1], dataUrl: s, buf: Buffer.from(s.slice(m[0].length), 'base64') };
}
function readImages(body) {
  const maxChars = +env('MAX_IMAGE_CHARS') || 2_000_000;
  let raw = Array.isArray(body.images) ? body.images : (body.image ? [{ image: body.image, organ: body.organ }] : []);
  raw = raw.slice(0, MAX_IMAGES);
  return raw.map((x) => Object.assign(parseImage(x && x.image, maxChars), { organ: ORGANS.includes(x && x.organ) ? x.organ : 'auto' }));
}
function extractJson(text) {
  const s = String(text || ''); const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new HttpErr(502, 'bad_json');
  try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { throw new HttpErr(502, 'bad_json'); }
}

// ---------------------------------------------------------------- vision-AI (OpenAI-compatibel)
async function chat({ system, text, images }) {
  if (!llmConfigured()) throw new HttpErr(503, 'not_configured', 'ai');
  const base = env('AI_BASE_URL', 'https://api.openai.com/v1').replace(/\/+$/, '');
  const headers = { 'Content-Type': 'application/json' }; if (env('AI_API_KEY')) headers.Authorization = 'Bearer ' + env('AI_API_KEY');
  const content = [{ type: 'text', text }]; (images || []).forEach((im) => content.push({ type: 'image_url', image_url: { url: im.dataUrl } }));
  const body = { model: env('AI_MODEL', 'gpt-4o-mini'), temperature: 0.2, max_tokens: +env('AI_MAX_TOKENS') || 2000, messages: [{ role: 'system', content: system }, { role: 'user', content }] };
  if (env('AI_REASONING_EFFORT')) body.reasoning_effort = env('AI_REASONING_EFFORT');
  const r = await fetchT(base + '/chat/completions', { method: 'POST', headers, body: JSON.stringify(body) });
  if (r.status === 429) throw new HttpErr(429, 'quota');
  if (r.status === 401 || r.status === 403) throw new HttpErr(502, 'llm_unauthorized');
  if (!r.ok) throw new HttpErr(502, 'upstream', `AI ${r.status}: ${(await r.text()).slice(0, 300)}`);
  let j; try { j = await r.json(); } catch (e) { throw new HttpErr(502, 'bad_json'); }
  const out = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  return extractJson(Array.isArray(out) ? out.map((p) => p.text || '').join('') : out);
}
const langName = (l) => ({ nl: 'Dutch', en: 'English', de: 'German', fr: 'French' }[l] || 'English');
const SYS_DIAG = (lang) => `You are an experienced, friendly kitchen-garden plant doctor for the Dutch maritime climate. Analyse the photo together with the plant context and the user's question. ` +
  `Prefer organic, low-risk advice. If the photo is unclear, say so and give a low confidence. Reply ONLY with a JSON object in ${langName(lang)} with keys: ` +
  `"diagnosis" (short title), "category" (one of ${CATEGORIES.join('|')}), "confidence" (0-1), "severity" (low|medium|high), "cause" (1-2 sentences), "steps" (array of 3-5 concrete actions), "prevention" (1 sentence).`;
const SYS_ID = (lang) => `You are a botanist. Identify the plant in the photo(s), which show one plant individual. Reply ONLY with a JSON object: {"candidates":[{"scientific":"Genus species","common":"common name in ${langName(lang)}","confidence":0.0}]} ` +
  `with at most 3 candidates, best first. Use the accepted Latin binomial without author. If the photo does not show a plant, return {"candidates":[]}. Do not guess wildly: use low confidence when unsure.`;

async function diagnose(body, images) {
  if (!images.length && !String(body.text || '').trim()) throw new HttpErr(400, 'bad_request');
  const j = await chat({ system: SYS_DIAG(body.lang), text: String(body.text || '').slice(0, 2000), images });
  const n = (x) => Math.max(0, Math.min(1, +x || 0));
  return {
    diagnosis: String(j.diagnosis || '').slice(0, 200), category: CATEGORIES.includes(j.category) ? j.category : 'other', confidence: n(j.confidence),
    severity: ['low', 'medium', 'high'].includes(j.severity) ? j.severity : 'low', cause: String(j.cause || '').slice(0, 800),
    steps: Array.isArray(j.steps) ? j.steps.map((s) => String(s).slice(0, 400)).slice(0, 8) : [], prevention: String(j.prevention || '').slice(0, 400)
  };
}

// ---------------------------------------------------------------- Pl@ntNet
async function plantnet(images, lang) {
  const fd = new FormData();
  images.forEach((im, i) => { fd.append('images', new Blob([im.buf], { type: im.mime }), `photo${i + 1}.${im.mime === 'image/png' ? 'png' : 'jpg'}`); fd.append('organs', im.organ); });
  const qs = new URLSearchParams({ 'api-key': env('PLANTNET_API_KEY'), lang: /^[a-z]{2}$/.test(lang || '') ? lang : 'en', 'nb-results': '5', 'include-related-images': 'false' });
  const r = await fetchT(`https://my-api.plantnet.org/v2/identify/${encodeURIComponent(env('PLANTNET_PROJECT', 'all'))}?${qs}`, { method: 'POST', body: fd });
  if (r.status === 404) return { provider: 'plantnet', candidates: [], remaining: null };           // geen soort gevonden
  if (r.status === 401 || r.status === 403) throw new HttpErr(502, 'plantnet_unauthorized');
  if (r.status === 429) throw new HttpErr(429, 'quota');
  if (r.status === 400 || r.status === 413 || r.status === 414) throw new HttpErr(400, 'bad_request', (await r.text()).slice(0, 200));
  if (!r.ok) throw new HttpErr(502, 'upstream', `PlantNet ${r.status}`);
  const j = await r.json();
  const candidates = (j.results || []).slice(0, 5).map((x) => {
    const sp = x.species || {};
    return { scientific: String(sp.scientificNameWithoutAuthor || sp.scientificName || '').trim(), common: (sp.commonNames || []).slice(0, 4).map(String),
      family: String((sp.family && (sp.family.scientificNameWithoutAuthor || sp.family.scientificName)) || ''), score: Math.max(0, Math.min(1, +x.score || 0)) };
  }).filter((c) => c.scientific);
  return { provider: 'plantnet', candidates, remaining: typeof j.remainingIdentificationRequests === 'number' ? j.remainingIdentificationRequests : null };
}
async function identify(body, images) {
  if (!images.length) throw new HttpErr(400, 'bad_request');
  if (plantnetConfigured()) return plantnet(images, body.lang);
  if (!llmConfigured()) throw new HttpErr(503, 'not_configured', 'plantnet');
  if (images.some((i) => !['image/jpeg', 'image/png', 'image/webp'].includes(i.mime))) throw new HttpErr(400, 'unsupported_image');
  const j = await chat({ system: SYS_ID(body.lang), text: 'Identify this plant.', images });
  const candidates = (Array.isArray(j.candidates) ? j.candidates : []).slice(0, 3).map((c) => ({ scientific: String(c.scientific || '').trim(), common: c.common ? [String(c.common)] : [], family: '', score: Math.max(0, Math.min(1, +c.confidence || 0)) })).filter((c) => c.scientific);
  return { provider: 'llm', candidates, remaining: null };
}

export default async ({ req, res, log, error }) => {
  try {
    if (req.method !== 'POST') throw new HttpErr(405, 'post_only');
    const userId = req.headers['x-appwrite-user-id']; if (!userId) throw new HttpErr(401, 'login_required');
    let body = {}; try { body = req.bodyJson || JSON.parse(req.bodyText || '{}'); } catch (e) { throw new HttpErr(400, 'bad_request'); }
    const mode = body.mode || 'diagnose';
    if (mode === 'ping') {
      let host = ''; try { host = env('AI_BASE_URL') ? new URL(env('AI_BASE_URL')).host : ''; } catch (e) { /* ignore */ }
      return res.json({ ok: true, version: VERSION, plantnet: plantnetConfigured(), llm: llmConfigured(), model: llmConfigured() ? env('AI_MODEL', 'gpt-4o-mini') : '', host });
    }
    checkRate(userId);
    const images = readImages(body);
    if (mode === 'identify') return res.json(await identify(body, images));
    if (mode === 'diagnose') return res.json(await diagnose(body, images));
    throw new HttpErr(400, 'bad_request');
  } catch (e) {
    if (e instanceof HttpErr) { if (e.status >= 500) error(`${e.code} ${e.detail || ''}`); return res.json({ error: e.code, detail: e.detail || '' }, e.status); }
    error(String(e && e.message)); return res.json({ error: 'server_error' }, 500);
  }
};
