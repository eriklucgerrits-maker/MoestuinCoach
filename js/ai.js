/* ai.js - Plantendokter: Vision-AI via Appwrite Function (proxy) of direct OpenAI-compatibel endpoint (bv. Ollama), met offline kennisbank als terugval */
window.MV = window.MV || {};
MV.ai = (function () {
  const U = MV.util;
  const CATS = ['nutrient', 'pest', 'disease', 'water', 'light', 'temperature', 'other', 'healthy'];
  function mode() { const c = MV.CONFIG; let m = c.ai.mode || 'auto'; if (m === 'auto') m = MV.store.mode() === 'appwrite' ? 'proxy' : 'demo'; return m; }

  // trefwoorden per probleem uit de bibliotheek (MV.SEED.problems) + een paar algemene klachten
  const KW = { slakken: ['slak', 'gaten', 'aangevreten', 'slug', 'snail', 'holes', 'chewed'], bladluis: ['luis', 'luizen', 'plakkerig', 'aphid', 'sticky', 'honeydew'], spint: ['spint', 'webjes', 'mite', 'web', 'stipp'],
    'witte-vlieg': ['witte vlieg', 'whitefly'], trips: ['trips', 'zilver', 'thrips'], koolwitje: ['rups', 'koolwitje', 'caterpillar'], koolvlieg: ['koolvlieg'], aardvlooien: ['aardvlo', 'kleine gaatjes', 'flea'],
    wortelvlieg: ['wortelvlieg', 'wortel gangen', 'carrot fly'], uienvlieg: ['uienvlieg', 'onion fly'], preimot: ['preimot', 'leek moth'], phytophthora: ['phytophthora', 'bruine vlek', 'tomatenziekte', 'zwarte vlek', 'blight', 'brown spot'],
    meeldauw: ['meeldauw', 'wit poeder', 'witte vlek', 'powder', 'mildew', 'white'], 'valse-meeldauw': ['valse meeldauw', 'downy'], roest: ['roest', 'oranje pustels', 'rust'], 'grauwe-schimmel': ['grauwe', 'botrytis', 'grey mould', 'rot', 'rotte'],
    neusrot: ['neusrot', 'zwarte onderkant', 'blossom', 'bottom'], knolvoet: ['knolvoet', 'clubroot', 'gezwollen wortel'], doorschieten: ['doorgeschoten', 'doorschieten', 'bloemstengel', 'bolt', 'flower stalk'], vogels: ['vogel', 'bird'], wortelrot: ['wortelrot', 'root rot', 'natte voeten'] };
  const EXTRA = [
    { id: 'yellow', cat: 'nutrient', sev: 'low', kw: ['geel', 'gele', 'verkleur', 'yellow', 'pale'], title: { nl: 'Gele bladeren', en: 'Yellow leaves' },
      cause: { nl: 'Meestal stikstoftekort, te veel of te weinig water, of oude onderbladeren die natuurlijk afsterven.', en: 'Usually nitrogen shortage, too much or too little water, or old lower leaves dying off naturally.' },
      steps: { nl: ['Voel de grond: 3 cm diep nat = minder water, kurkdroog = meer water.', 'Geef een lichte gift plantenvoeding (bv. brandnetelgier of wormencompost).', 'Verwijder zwaar gele bladeren en controleer de onderkant op luizen of spint.'], en: ['Feel the soil: wet 3 cm deep = less water, bone dry = more water.', 'Give a light feed (e.g. nettle tea or worm compost).', 'Remove badly yellowed leaves and check leaf undersides for aphids or mites.'] } },
    { id: 'wilting', cat: 'water', sev: 'medium', kw: ['slap', 'hangt', 'hangen', 'verwelkt', 'wilt', 'droop', 'limp'], title: { nl: 'Slap hangende plant', en: 'Wilting plant' },
      cause: { nl: 'Meestal te weinig water; soms juist te nat (wortelrot) of hitte op het heetst van de dag.', en: 'Usually too little water; sometimes too wet (root rot) or heat at midday.' },
      steps: { nl: ['Voel de grond. Droog: geef langzaam een flinke gietbeurt aan de voet.', 'Nat en toch slap? Laat de grond opdrogen en controleer de drainage.', 'Geef schaduw in de middaghitte en kijk de volgende ochtend opnieuw.'], en: ['Feel the soil. Dry: give a slow, generous watering at the base.', 'Wet and still limp? Let the soil dry and check drainage.', 'Give shade at midday and re-check the next morning.'] } },
    { id: 'drop', cat: 'water', sev: 'low', kw: ['vallen af', 'afvallen', 'bloemen vallen', 'drop', 'falling', 'abort'], title: { nl: 'Bloemen of vruchtjes vallen af', en: 'Flowers or fruit dropping' },
      cause: { nl: 'Stress door hitte, koude nachten, droogte of slechte bestuiving.', en: 'Stress from heat, cold nights, drought or poor pollination.' },
      steps: { nl: ['Geef gelijkmatig water en voorkom uitdroging.', 'Schud tomatenplanten zacht tijdens de bloei voor betere bestuiving.', 'Plant bloemen voor bestuivers (afrikaantjes, goudsbloem) in de buurt.'], en: ['Water evenly and avoid drying out.', 'Gently shake tomato plants during flowering to help pollination.', 'Plant pollinator flowers (marigold, calendula) nearby.'] } }
  ];
  const catOf = (p) => (p.kind === 'disease' ? 'disease' : p.kind === 'cultural' ? (p.id === 'neusrot' ? 'nutrient' : p.id === 'doorschieten' ? 'temperature' : 'water') : 'pest');
  const sevOf = (id) => (['phytophthora', 'knolvoet', 'spint', 'grauwe-schimmel', 'valse-meeldauw'].includes(id) ? 'medium' : 'low');
  function demo(o) {
    const lang = o.lang === 'en' ? 'en' : 'nl'; const q = (o.question || '').toLowerCase(); const T = MV.i18n.t; let best = null, score = 0;
    const lib = (MV.SEED && MV.SEED.problems) || {};
    Object.keys(KW).forEach((id) => { const s = KW[id].filter((w) => q.includes(w)).length; if (s > score && lib[id]) { score = s; best = { lib: id }; } });
    EXTRA.forEach((k) => { const s = k.kw.filter((w) => q.includes(w)).length; if (s > score) { score = s; best = { extra: k }; } });
    if (!best) return { demo: true, diagnosis: T('doctor.unknown'), category: 'other', severity: 'low', confidence: 0.2, cause: T('doctor.unknownCause'), steps: [T('doctor.generic1'), T('doctor.generic2'), T('doctor.generic3')], prevention: '' };
    if (best.extra) { const k = best.extra; return { demo: true, diagnosis: k.title[lang], category: k.cat, severity: k.sev, confidence: 0.5, cause: k.cause[lang], steps: k.steps[lang], prevention: '' }; }
    const p = lib[best.lib]; const tx = p[lang] || p.nl;
    return { demo: true, diagnosis: tx.t, category: catOf(Object.assign({ id: best.lib }, p)), severity: sevOf(best.lib), confidence: 0.5, cause: T('doctor.kind.' + p.kind), steps: tx.f.split(/(?<=\.)\s+/).filter(Boolean), prevention: '' };
  }
  function buildContext(o) {
    const t = MV.i18n.t; const L = [];
    if (o.crop) L.push(`${t('ai.crop')}: ${o.crop}`); if (o.phase) L.push(`${t('ai.phase')}: ${o.phase}`); if (o.days != null) L.push(`${t('ai.days')}: ${o.days}`);
    if (o.garden) L.push(`${t('ai.garden')}: ${o.garden}`); if (o.recent && o.recent.length) L.push(`${t('ai.recent')}: ` + o.recent.join('; ')); if (o.weather) L.push(`${t('ai.weather')}: ${o.weather}`);
    return L.join('\n');
  }
  function systemPrompt(lang) {
    const l = lang === 'en' ? 'English' : 'Dutch';
    return `You are an experienced, friendly kitchen-garden plant doctor for the Dutch maritime climate. Analyse the photo together with the plant context and the user's question. Prefer organic, low-risk advice. If the photo is unclear, say so and give a low confidence. Reply ONLY with a JSON object in ${l} with keys: "diagnosis" (short title), "category" (one of nutrient|pest|disease|water|light|temperature|other|healthy), "confidence" (0-1), "severity" (low|medium|high), "cause" (1-2 sentences), "steps" (array of 3-5 concrete actions), "prevention" (1 sentence).`;
  }
  function parse(text) {
    const m = String(text || '').match(/\{[\s\S]*\}/); if (!m) throw new Error('no json'); const j = JSON.parse(m[0]);
    return { diagnosis: j.diagnosis || '', category: CATS.includes(j.category) ? j.category : 'other', severity: ['low', 'medium', 'high'].includes(j.severity) ? j.severity : 'low',
      confidence: Math.max(0, Math.min(1, +j.confidence || 0)), cause: j.cause || '', steps: Array.isArray(j.steps) ? j.steps.map(String) : [], prevention: j.prevention || '' };
  }
  async function analyze(o) {
    const m = mode(); if (m === 'demo') return demo(o);
    const dataUrl = o.blob ? await U.blobToDataURL(o.blob) : null; const context = buildContext(o.ctx || {});
    const userText = (context ? context + '\n\n' : '') + (o.question ? `${MV.i18n.t('ai.question')}: ${o.question}` : MV.i18n.t('ai.noQuestion'));
    if (m === 'proxy') { const r = await MV.store.backend.execFunction(MV.CONFIG.appwrite.doctorFunctionId, { lang: o.lang, image: dataUrl, text: userText }); if (r.error) throw new Error(r.error); return Object.assign(parse(JSON.stringify(r)), { demo: false }); }
    const c = MV.CONFIG.ai; const headers = { 'Content-Type': 'application/json' }; if (c.apiKey) headers.Authorization = 'Bearer ' + c.apiKey;
    const content = [{ type: 'text', text: userText }]; if (dataUrl) content.push({ type: 'image_url', image_url: { url: dataUrl } });
    const res = await fetch(c.baseUrl.replace(/\/+$/, '') + '/chat/completions', { method: 'POST', headers, body: JSON.stringify({ model: c.model, temperature: 0.2, max_tokens: 800, messages: [{ role: 'system', content: systemPrompt(o.lang) }, { role: 'user', content }] }) });
    if (!res.ok) throw new Error('AI ' + res.status); const j = await res.json(); return Object.assign(parse(j.choices[0].message.content), { demo: false });
  }
  return { mode, analyze, demo, systemPrompt, parse, CATS };
})();
