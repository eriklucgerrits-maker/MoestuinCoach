// Test van de Appwrite-function plant-doctor v2.1 met nagebootste fetch (geen echte diensten).
import fn from '../appwrite/functions/plant-doctor/src/main.js';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const JPG = 'data:image/jpeg;base64,' + Buffer.from('fakejpegbytes').toString('base64');
const res = { json: (o, c) => ({ o, c: c || 200 }) }; const errs = [];
const call = (body, hdr = { 'x-appwrite-user-id': 'u1' }, method = 'POST') => fn({ req: { method, headers: hdr, bodyJson: body }, res, log() {}, error: (m) => errs.push(m) });
const ENVK = ['PLANTNET_API_KEY', 'AI_BASE_URL', 'AI_API_KEY', 'AI_MODEL', 'AI_REASONING_EFFORT', 'MAX_PER_HOUR', 'PLANTNET_PROJECT', 'AI_MAX_TOKENS'];
const reset = () => ENVK.forEach((k) => delete process.env[k]);
let calls = []; const mockFetch = (handler) => { globalThis.fetch = async (url, opt) => { calls.push({ url: String(url), opt }); return handler(String(url), opt); }; calls = []; };
const jres = (obj, status = 200) => ({ ok: status < 400, status, json: async () => obj, text: async () => JSON.stringify(obj) });

reset();
let r = await call({ mode: 'ping' }, {}); ok(r.c === 401 && r.o.error === 'login_required', 'zonder login: 401');
r = await call({ mode: 'ping' }, { 'x-appwrite-user-id': 'u1' }, 'GET'); ok(r.c === 405, 'GET: 405');
r = await call({ mode: 'ping' }); ok(r.c === 200 && r.o.ok && r.o.version === '2.1.0' && r.o.plantnet === false && r.o.llm === false, 'ping: niets ingesteld');
process.env.PLANTNET_API_KEY = 'pn'; process.env.AI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai'; process.env.AI_MODEL = 'gem-x'; process.env.AI_API_KEY = 'secret-ai-key';
r = await call({ mode: 'ping' }); ok(r.o.plantnet && r.o.llm && r.o.model === 'gem-x' && r.o.host === 'generativelanguage.googleapis.com', 'ping: beide ingesteld, host zichtbaar');
ok(!JSON.stringify(r.o).includes('secret-ai-key') && !JSON.stringify(r.o).includes('"pn"'), 'ping lekt geen sleutels');

// identify via Pl@ntNet
mockFetch(() => jres({ remainingIdentificationRequests: 487, results: [
  { score: 0.87, species: { scientificNameWithoutAuthor: 'Solanum lycopersicum', scientificName: 'Solanum lycopersicum L.', commonNames: ['Tomaat', 'Tomato'], family: { scientificNameWithoutAuthor: 'Solanaceae' } } },
  { score: 0.06, species: { scientificNameWithoutAuthor: 'Solanum pimpinellifolium', commonNames: [], family: { scientificNameWithoutAuthor: 'Solanaceae' } } }] }));
r = await call({ mode: 'identify', lang: 'nl', images: [{ image: JPG, organ: 'leaf' }, { image: JPG, organ: 'fruit' }] });
ok(r.c === 200 && r.o.provider === 'plantnet' && r.o.candidates.length === 2 && r.o.candidates[0].scientific === 'Solanum lycopersicum' && r.o.candidates[0].family === 'Solanaceae' && r.o.remaining === 487, 'identify: Pl@ntNet-antwoord genormaliseerd');
const c0 = calls[0]; const fd = c0.opt.body;
ok(c0.url.startsWith('https://my-api.plantnet.org/v2/identify/all?') && c0.url.includes('api-key=pn') && c0.url.includes('lang=nl') && c0.url.includes('nb-results=5'), 'identify: juiste Pl@ntNet-URL met sleutel en taal');
ok(fd instanceof FormData && fd.getAll('images').length === 2 && fd.getAll('organs').join() === 'leaf,fruit', 'identify: 2 beelden + organen als multipart');
ok(fd.getAll('images')[0].type === 'image/jpeg' && fd.getAll('images')[0].size === Buffer.from('fakejpegbytes').length, 'identify: beeldbytes correct doorgegeven');
ok(calls.length === 1 && !calls[0].url.includes('generativelanguage'), 'identify: AI-model niet gebruikt als Pl@ntNet werkt');
mockFetch(() => jres({}, 404)); r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 200 && r.o.candidates.length === 0, 'identify: 404 van Pl@ntNet = geen kandidaten (geen fout)');
mockFetch(() => jres({}, 429)); r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 429 && r.o.error === 'quota', 'identify: quota -> 429 quota');
mockFetch(() => jres({}, 401)); r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 502 && r.o.error === 'plantnet_unauthorized', 'identify: foute sleutel -> plantnet_unauthorized');
mockFetch(() => jres({}, 500)); r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 502 && r.o.error === 'upstream', 'identify: 500 -> upstream');
mockFetch(() => { const e = new Error('x'); e.name = 'AbortError'; throw e; }); r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 504 && r.o.error === 'timeout', 'identify: time-out -> 504');
mockFetch(() => { throw new Error('ENOTFOUND'); }); r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 502 && r.o.error === 'upstream', 'identify: netwerkfout -> upstream');
r = await call({ mode: 'identify', images: [] }); ok(r.c === 400, 'identify: zonder foto -> 400');
r = await call({ mode: 'identify', images: [{ image: 'http://evil/x.jpg' }] }); ok(r.c === 400 && r.o.error === 'unsupported_image', 'identify: geen data-URL -> unsupported_image');
mockFetch(() => jres({ results: [] })); r = await call({ mode: 'identify', images: [{ image: JPG, organ: 'bogus' }, { image: JPG }, { image: JPG }, { image: JPG }, { image: JPG }, { image: JPG }] });
ok(r.c === 200 && calls[0].opt.body.getAll('images').length === 4 && calls[0].opt.body.getAll('organs').every((x) => x === 'auto'), 'identify: max 4 beelden, onbekend orgaan -> auto');
process.env.MAX_IMAGE_CHARS = '50'; r = await call({ mode: 'identify', images: [{ image: JPG + 'A'.repeat(100) }] }); ok(r.c === 413, 'identify: te grote foto -> 413'); delete process.env.MAX_IMAGE_CHARS;
// identify via LLM-terugval
delete process.env.PLANTNET_API_KEY;
mockFetch(() => jres({ choices: [{ message: { content: 'Hier: {"candidates":[{"scientific":"Ocimum basilicum","common":"Basilicum","confidence":0.7}]} ok' } }] }));
r = await call({ mode: 'identify', lang: 'nl', images: [{ image: JPG }] }); ok(r.c === 200 && r.o.provider === 'llm' && r.o.candidates[0].scientific === 'Ocimum basilicum' && r.o.candidates[0].score === 0.7, 'identify: terugval op vision-AI zonder Pl@ntNet-sleutel');
ok(calls[0].url === 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', 'LLM-URL: base + /chat/completions (geen dubbele slash)');
const b0 = JSON.parse(calls[0].opt.body); ok(b0.model === 'gem-x' && b0.max_tokens === 2000 && b0.reasoning_effort === undefined && b0.messages[1].content[1].image_url.url === JPG, 'LLM-body: model, max_tokens 2000, foto als image_url, geen reasoning_effort');
ok(calls[0].opt.headers.Authorization === 'Bearer secret-ai-key', 'LLM: Bearer-sleutel meegestuurd');
process.env.AI_REASONING_EFFORT = 'low'; process.env.AI_MAX_TOKENS = '3000'; mockFetch(() => jres({ choices: [{ message: { content: '{"candidates":[]}' } }] })); await call({ mode: 'identify', images: [{ image: JPG }] });
const b1 = JSON.parse(calls[0].opt.body); ok(b1.reasoning_effort === 'low' && b1.max_tokens === 3000, 'LLM: AI_REASONING_EFFORT en AI_MAX_TOKENS worden gebruikt'); delete process.env.AI_REASONING_EFFORT; delete process.env.AI_MAX_TOKENS;
// niet ingesteld
delete process.env.AI_API_KEY; delete process.env.AI_BASE_URL; mockFetch(() => jres({}));
r = await call({ mode: 'identify', images: [{ image: JPG }] }); ok(r.c === 503 && r.o.error === 'not_configured' && calls.length === 0, 'identify: niets ingesteld -> not_configured (geen externe aanroep)');
r = await call({ mode: 'diagnose', text: 'gele bladeren', images: [] }); ok(r.c === 503 && r.o.error === 'not_configured', 'diagnose: niet ingesteld -> not_configured');
// diagnose
process.env.AI_API_KEY = 'k'; process.env.AI_BASE_URL = 'http://localhost:11434/v1';
mockFetch(() => jres({ choices: [{ message: { content: '```json\n{"diagnosis":"Meeldauw","category":"disease","confidence":1.4,"severity":"medium","cause":"Schimmel","steps":["a","b","c"],"prevention":"p"}\n```' } }] }));
r = await call({ mode: 'diagnose', lang: 'nl', image: JPG, text: 'Gewas: Courgette' });
ok(r.c === 200 && r.o.diagnosis === 'Meeldauw' && r.o.category === 'disease' && r.o.confidence === 1 && r.o.steps.length === 3, 'diagnose: antwoord uit codeblok gehaald en genormaliseerd (confidence begrensd)');
r = await call({ image: JPG, text: 'oude client zonder mode' }); ok(r.c === 200 && r.o.diagnosis === 'Meeldauw', 'diagnose: oude app zonder "mode" werkt nog');
mockFetch(() => jres({ choices: [{ message: { content: '{"diagnosis":"X","category":"alien","severity":"extreme","steps":"geen lijst"}' } }] })); r = await call({ mode: 'diagnose', text: 'x' });
ok(r.o.category === 'other' && r.o.severity === 'low' && Array.isArray(r.o.steps) && r.o.steps.length === 0, 'diagnose: ongeldige velden worden veilig gemaakt');
mockFetch(() => jres({ choices: [{ message: { content: 'sorry geen json' } }] })); r = await call({ mode: 'diagnose', text: 'x' }); ok(r.c === 502 && r.o.error === 'bad_json', 'diagnose: geen JSON -> bad_json');
mockFetch(() => jres({}, 429)); r = await call({ mode: 'diagnose', text: 'x' }); ok(r.c === 429 && r.o.error === 'quota', 'diagnose: provider-limiet -> quota');
mockFetch(() => jres({}, 401)); r = await call({ mode: 'diagnose', text: 'x' }); ok(r.o.error === 'llm_unauthorized', 'diagnose: foute AI-sleutel -> llm_unauthorized');
r = await call({ mode: 'diagnose', text: '', images: [] }); ok(r.c === 400, 'diagnose: zonder foto en tekst -> 400');
r = await call({ mode: 'bogus' }); ok(r.c === 400, 'onbekende mode -> 400');
// rate limit
process.env.MAX_PER_HOUR = '3'; mockFetch(() => jres({ choices: [{ message: { content: '{"diagnosis":"d"}' } }] }));
const codes = []; for (let i = 0; i < 5; i++) codes.push((await call({ mode: 'diagnose', text: 'x' }, { 'x-appwrite-user-id': 'rl-user' })).c);
ok(codes.join() === '200,200,200,429,429', 'rate limit: 3 per uur per gebruiker (' + codes.join() + ')');
ok((await call({ mode: 'diagnose', text: 'x' }, { 'x-appwrite-user-id': 'other' })).c === 200, 'rate limit: andere gebruiker niet geraakt');
ok(!errs.some((e) => /secret-ai-key/.test(e)), 'foutlogs bevatten geen sleutels');
console.log(fails ? `\n${fails} mislukt` : '\nALLES OK'); process.exit(fails ? 1 : 0);
