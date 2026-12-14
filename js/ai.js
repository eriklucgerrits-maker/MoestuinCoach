/* ai.js - Plantendokter: Vision-AI via Appwrite Function (proxy) of direct OpenAI-compatibel endpoint (bv. Ollama), met offline kennisbank als fallback */
window.MV = window.MV || {};
MV.ai = (function () {
  const U = MV.util;
  const CATS = ['nutrient', 'pest', 'disease', 'water', 'light', 'temperature', 'other', 'healthy'];

  function mode() {
    const c = MV.CONFIG; let m = c.ai.mode || 'auto';
    if (m === 'auto') m = MV.store.mode() === 'appwrite' ? 'proxy' : 'demo';
    return m;
  }

  // ---- offline kennisbank (gebaseerd op veelvoorkomende problemen uit de Makkelijke Moestuin kennisbank)
  const KB = [
    { id: 'yellow', cat: 'nutrient', sev: 'low', kw: ['geel', 'gele', 'verkleur', 'yellow', 'pale'],
      title: { nl: 'Gele bladeren', en: 'Yellow leaves' },
      cause: { nl: 'Meestal stikstoftekort, te veel of te weinig water, of oude onderbladeren die natuurlijk afsterven.', en: 'Usually nitrogen shortage, too much or too little water, or old lower leaves dying off naturally.' },
      steps: { nl: ['Voel de grond: 3 cm diep nat = minder water, kurkdroog = meer water.', 'Geef een lichte gift plantenvoeding (bv. brandnetelgier of wormencompost).', 'Verwijder zwaar gele bladeren en controleer de onderkant op luizen of spint.'], en: ['Feel the soil: wet 3 cm deep = less water, bone dry = more water.', 'Give a light feed (e.g. nettle tea or worm compost).', 'Remove badly yellowed leaves and check leaf undersides for aphids or mites.'] } },
    { id: 'mildew', cat: 'disease', sev: 'medium', kw: ['meeldauw', 'wit poeder', 'witte', 'mildew', 'powder', 'white'],
      title: { nl: 'Meeldauw', en: 'Powdery mildew' },
      cause: { nl: 'Schimmel bij droge grond en vochtige lucht, vooral bij courgette, komkommer en pompoen.', en: 'Fungus in dry soil with humid air, common on courgette, cucumber and pumpkin.' },
      steps: { nl: ['Knip zwaar aangetaste bladeren weg (niet op de composthoop).', 'Water aan de voet, in de ochtend, nooit over het blad.', 'Spuit eventueel een mengsel van 1 deel melk op 9 delen water, wekelijks.'], en: ['Cut off badly affected leaves (not onto the compost heap).', 'Water at the base in the morning, never over the leaves.', 'Optionally spray 1 part milk to 9 parts water weekly.'] } },
    { id: 'slugs', cat: 'pest', sev: 'medium', kw: ['slak', 'slakken', 'gaten', 'aangevreten', 'slug', 'snail', 'holes', 'chewed'],
      title: { nl: 'Slakkenvraat', en: 'Slug damage' },
      cause: { nl: 'Slakken eten jonge plantjes en zacht blad, vooral na regen en in de avond.', en: 'Slugs eat seedlings and soft leaves, especially after rain and in the evening.' },
      steps: { nl: ['Zoek in de avond of vroege ochtend en verwijder slakken met de hand.', 'Water in de ochtend, niet in de avond.', 'Plant groter voorgezaaide plantjes uit en gebruik een slakkenrand of koperband.'], en: ['Search in the evening or early morning and remove slugs by hand.', 'Water in the morning, not the evening.', 'Plant out larger pre-sown seedlings and use a slug barrier or copper tape.'] } },
    { id: 'aphids', cat: 'pest', sev: 'low', kw: ['luis', 'luizen', 'bladluis', 'plakkerig', 'aphid', 'sticky', 'honeydew'],
      title: { nl: 'Bladluis', en: 'Aphids' },
      cause: { nl: 'Kleine zuigende insecten op jonge scheuten; ze laten plakkerig suikerwater (honingdauw) achter.', en: 'Small sap-sucking insects on young shoots, leaving sticky honeydew.' },
      steps: { nl: ['Spuit de luizen af met een straal water of veeg ze weg.', 'Spuit zachte zeep (1 eetlepel groene zeep op 1 liter water) op de aangetaste plek.', 'Trek lieveheersbeestjes en zweefvliegen aan met bloemen (goudsbloem, dille).'], en: ['Blast the aphids off with water or wipe them away.', 'Spray soft soap (1 tbsp per litre of water) on affected spots.', 'Attract ladybirds and hoverflies with flowers (marigold, dill).'] } },
    { id: 'mites', cat: 'pest', sev: 'medium', kw: ['spint', 'spin', 'webjes', 'mite', 'web', 'stipp'],
      title: { nl: 'Spintmijt', en: 'Spider mites' },
      cause: { nl: 'Kleine mijten bij warm, droog weer (vaak in kas of op balkon): fijne webjes en gelige stipjes.', en: 'Tiny mites in warm, dry weather (often in greenhouse or on balcony): fine webs and yellow speckles.' },
      steps: { nl: ['Verhoog de luchtvochtigheid: sproei de plant regelmatig fijn.', 'Spoel de onderkant van de bladeren af en verwijder zwaar aangetaste bladeren.', 'Zet de plant minder warm en droog; overweeg roofmijten in de kas.'], en: ['Raise humidity: mist the plant regularly.', 'Rinse leaf undersides and remove badly affected leaves.', 'Keep the plant cooler and less dry; consider predatory mites in a greenhouse.'] } },
    { id: 'blight', cat: 'disease', sev: 'high', kw: ['bruine vlek', 'phytophthora', 'tomatenziekte', 'zwarte vlek', 'rot', 'blight', 'brown spot', 'black spot'],
      title: { nl: 'Tomatenziekte (Phytophthora)', en: 'Blight (Phytophthora)' },
      cause: { nl: 'Schimmelziekte bij natte, koele periodes: bruine vlekken op blad en stengel, later op de vruchten.', en: 'Fungal disease in wet, cool spells: brown patches on leaves and stems, later on fruit.' },
      steps: { nl: ['Verwijder aangetaste bladeren en vruchten direct en gooi ze bij het restafval.', 'Zorg dat het blad droog blijft: overkapping, water aan de voet, ruimte tussen planten.', 'Bij een zwaar aangetaste plant: ruim hem op om verspreiding naar buurplanten te voorkomen.'], en: ['Remove affected leaves and fruit at once and bin them (not compost).', 'Keep foliage dry: cover, water at the base, space plants.', 'If badly infected, remove the whole plant to protect neighbours.'] } },
    { id: 'blossomend', cat: 'nutrient', sev: 'medium', kw: ['neusrot', 'zwarte onderkant', 'onderkant vrucht', 'blossom', 'bottom'],
      title: { nl: 'Neusrot', en: 'Blossom-end rot' },
      cause: { nl: 'Door wisselend vochtgehalte kan de plant geen calcium opnemen; de onderkant van de vrucht wordt zwart.', en: 'Uneven moisture stops calcium uptake; the bottom of the fruit turns black.' },
      steps: { nl: ['Houd de grond gelijkmatig vochtig (liever dagelijks wat dan af en toe veel).', 'Mulch de grond om verdamping te beperken.', 'Verwijder aangetaste vruchten; nieuwe vruchten worden meestal weer gezond.'], en: ['Keep soil evenly moist (a little daily beats a lot occasionally).', 'Mulch to reduce evaporation.', 'Remove affected fruit; new fruit is usually healthy again.'] } },
    { id: 'drop', cat: 'water', sev: 'low', kw: ['vallen af', 'afvallen', 'bloemen vallen', 'drop', 'falling', 'abort'],
      title: { nl: 'Bloemen of vruchtjes vallen af', en: 'Flowers or fruit dropping' },
      cause: { nl: 'Stress door hitte, koude nachten, droogte of gebrek aan bestuiving.', en: 'Stress from heat, cold nights, drought or poor pollination.' },
      steps: { nl: ['Geef gelijkmatig water en voorkom uitdroging.', 'Schud tomatenplanten zacht tijdens de bloei voor betere bestuiving.', 'Plant bloemen voor bestuivers (afrikaantjes, goudsbloem) in de buurt.'], en: ['Water evenly and avoid drying out.', 'Gently shake tomato plants during flowering to help pollination.', 'Plant flowers for pollinators (marigold, calendula) nearby.'] } },
    { id: 'caterpillar', cat: 'pest', sev: 'medium', kw: ['rups', 'rupsen', 'koolwitje', 'caterpillar', 'cabbage white'],
      title: { nl: 'Koolwitjesrupsen', en: 'Cabbage-white caterpillars' },
      cause: { nl: 'Rupsen van het koolwitje vreten gaten in koolbladeren.', en: 'Cabbage-white caterpillars eat holes in brassica leaves.' },
      steps: { nl: ['Pluk rupsen en gele eitjes aan de onderkant van het blad.', 'Dek kool af met fijn insectengaas.', 'Zet schermbloemigen (koriander, dille) in de buurt voor sluipwespen.'], en: ['Pick off caterpillars and yellow eggs from leaf undersides.', 'Cover brassicas with fine insect netting.', 'Plant umbellifers (coriander, dill) nearby for parasitic wasps.'] } },
    { id: 'wilting', cat: 'water', sev: 'medium', kw: ['slap', 'hangt', 'hangen', 'verwelkt', 'wilt', 'droop', 'limp'],
      title: { nl: 'Slap hangende plant', en: 'Wilting plant' },
      cause: { nl: 'Meestal te weinig water; soms juist te nat (wortelrot) of hitte op het heetst van de dag.', en: 'Usually too little water; sometimes too wet (root rot) or heat at midday.' },
      steps: { nl: ['Voel de grond. Droog: geef langzaam een flinke gietbeurt aan de voet.', 'Nat en toch slap? Laat de grond opdrogen en controleer drainage.', 'Geef schaduw in de hitte van de middag en kijk de volgende ochtend opnieuw.'], en: ['Feel the soil. Dry: give a slow, generous watering at the base.', 'Wet and still limp? Let it dry out and check drainage.', 'Give shade at midday heat and re-check the next morning.'] } },
    { id: 'bolting', cat: 'temperature', sev: 'low', kw: ['doorgeschoten', 'doorschieten', 'bloeit', 'bloemstengel', 'bolt', 'flower stalk'],
      title: { nl: 'Doorschieten', en: 'Bolting' },
      cause: { nl: 'Hitte, lange dagen of droogte zetten de plant aan tot bloei, waardoor het blad bitter wordt.', en: 'Heat, long days or drought push the plant to flower, making leaves bitter.' },
      steps: { nl: ['Oogst wat er nog goed is direct.', 'Zaai in de volgende ronde in koelere periodes (voorjaar/najaar) of geef schaduw.', 'Kies doorschietvaste rassen en geef gelijkmatig water.'], en: ['Harvest whatever is still good right away.', 'Re-sow in cooler periods (spring/autumn) or give shade.', 'Pick bolt-resistant varieties and water evenly.'] } },
    { id: 'gnats', cat: 'pest', sev: 'low', kw: ['rouwvlieg', 'vliegjes', 'muggen', 'gnat', 'flies', 'midges'],
      title: { nl: 'Rouwvliegjes', en: 'Fungus gnats' },
      cause: { nl: 'Kleine zwarte vliegjes in te natte potgrond; de larven eten fijne wortels van zaailingen.', en: 'Small black flies in overly wet potting soil; larvae eat fine seedling roots.' },
      steps: { nl: ['Laat de bovenlaag van de grond tussen gietbeurten opdrogen.', 'Leg gele plakstrips neer en bedek de grond met een laagje zand.', 'Geef minder water en zorg voor goede doorluchting.'], en: ['Let the top layer dry out between waterings.', 'Use yellow sticky traps and top the soil with a thin layer of sand.', 'Water less and ensure good airflow.'] } }
  ];

  function demo(o) {
    const lang = o.lang === 'en' ? 'en' : 'nl'; const q = (o.question || '').toLowerCase();
    let best = null, score = 0;
    KB.forEach((k) => { const s = k.kw.filter((w) => q.includes(w)).length; if (s > score) { score = s; best = k; } });
    if (!best) return { demo: true, diagnosis: MV.i18n.t('doctor.unknown'), category: 'other', severity: 'low', confidence: 0.2, cause: MV.i18n.t('doctor.unknownCause'), steps: [MV.i18n.t('doctor.generic1'), MV.i18n.t('doctor.generic2'), MV.i18n.t('doctor.generic3')], prevention: '' };
    return { demo: true, diagnosis: best.title[lang], category: best.cat, severity: best.sev, confidence: 0.5, cause: best.cause[lang], steps: best.steps[lang], prevention: '' };
  }

  function buildContext(o) {
    const t = MV.i18n.t; const L = [];
    if (o.crop) L.push(`${t('ai.crop')}: ${o.crop}`);
    if (o.phase) L.push(`${t('ai.phase')}: ${o.phase}`);
    if (o.days != null) L.push(`${t('ai.days')}: ${o.days}`);
    if (o.garden) L.push(`${t('ai.garden')}: ${o.garden}`);
    if (o.recent && o.recent.length) L.push(`${t('ai.recent')}: ` + o.recent.join('; '));
    if (o.weather) L.push(`${t('ai.weather')}: ${o.weather}`);
    return L.join('\n');
  }
  function systemPrompt(lang) {
    const l = lang === 'en' ? 'English' : 'Dutch';
    return `You are an experienced, friendly kitchen-garden plant doctor for the Dutch maritime climate. Analyse the photo together with the plant context and the user's question. ` +
      `Prefer organic, low-risk advice. If the photo is unclear, say so and give a low confidence. Reply ONLY with a JSON object in ${l} with keys: ` +
      `"diagnosis" (short title), "category" (one of nutrient|pest|disease|water|light|temperature|other|healthy), "confidence" (0-1), "severity" (low|medium|high), "cause" (1-2 sentences), "steps" (array of 3-5 concrete actions), "prevention" (1 sentence).`;
  }
  function parse(text) {
    const m = String(text || '').match(/\{[\s\S]*\}/); if (!m) throw new Error('no json');
    const j = JSON.parse(m[0]);
    return { diagnosis: j.diagnosis || '', category: CATS.includes(j.category) ? j.category : 'other', severity: ['low', 'medium', 'high'].includes(j.severity) ? j.severity : 'low',
      confidence: Math.max(0, Math.min(1, +j.confidence || 0)), cause: j.cause || '', steps: Array.isArray(j.steps) ? j.steps.map(String) : [], prevention: j.prevention || '' };
  }

  async function analyze(o) { // o: {blob, question, lang, ctx:{crop,phase,days,garden,recent,weather}}
    const m = mode();
    if (m === 'demo') return demo(o);
    const dataUrl = o.blob ? await U.blobToDataURL(o.blob) : null;
    const context = buildContext(o.ctx || {});
    const userText = (context ? context + '\n\n' : '') + (o.question ? `${MV.i18n.t('ai.question')}: ${o.question}` : MV.i18n.t('ai.noQuestion'));
    if (m === 'proxy') {
      const r = await MV.store.backend.execFunction(MV.CONFIG.appwrite.doctorFunctionId, { lang: o.lang, image: dataUrl, text: userText });
      if (r.error) throw new Error(r.error);
      return Object.assign(parse(JSON.stringify(r)), { demo: false });
    }
    const c = MV.CONFIG.ai; const headers = { 'Content-Type': 'application/json' }; if (c.apiKey) headers.Authorization = 'Bearer ' + c.apiKey;
    const content = [{ type: 'text', text: userText }]; if (dataUrl) content.push({ type: 'image_url', image_url: { url: dataUrl } });
    const res = await fetch(c.baseUrl.replace(/\/+$/, '') + '/chat/completions', { method: 'POST', headers, body: JSON.stringify({ model: c.model, temperature: 0.2, max_tokens: 800, messages: [{ role: 'system', content: systemPrompt(o.lang) }, { role: 'user', content }] }) });
    if (!res.ok) throw new Error('AI ' + res.status);
    const j = await res.json(); return Object.assign(parse(j.choices[0].message.content), { demo: false });
  }
  return { mode, analyze, demo, systemPrompt, parse, CATS, KB };
})();
