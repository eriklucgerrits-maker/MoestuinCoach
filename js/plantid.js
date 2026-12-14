/* plantid.js - Plantendokter v2: "Welke plant?" (herkenning via Pl@ntNet/AI) + "Wat is er mis?" (diagnose), verbindingstest, "Herken via foto".
   Vervangt de bestaande Plantendokter-pagina (MV.views.doctor) en haakt zich verder alleen via MV.onRender aan de app. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, UI = MV.ui, H = MV.helpers, S = MV.S, st = () => MV.store;
  const lang = () => MV.i18n.lang; const MAX_IMG = 4; const ORGANS = ['auto', 'leaf', 'flower', 'fruit'];
  S.doc = Object.assign({ plantId: '', cropId: '', blob: null, prev: '', question: '', result: null, loading: false, tab: 'diagnose' }, S.doc || {});
  S.ident = S.ident || { images: [], organ: 'auto', loading: false, result: null, error: '' };

  // ============================================================ wetenschappelijke namen -> gewassen in de app
  const SCI = {
    tomaat: ['solanum lycopersicum', 'lycopersicon esculentum'], komkommer: ['cucumis sativus'], paprika: ['capsicum annuum', 'capsicum chinense', 'capsicum frutescens', 'capsicum baccatum'],
    courgette: ['cucurbita pepo'], pompoen: ['cucurbita maxima', 'cucurbita moschata', 'cucurbita pepo', 'cucurbita argyrosperma'], aubergine: ['solanum melongena'], meloen: ['cucumis melo'],
    sla: ['lactuca sativa'], radijs: ['raphanus sativus', 'raphanus raphanistrum'], rucola: ['eruca vesicaria', 'eruca sativa', 'diplotaxis tenuifolia'], spinazie: ['spinacia oleracea'], veldsla: ['valerianella locusta'],
    andijvie: ['cichorium endivia'], broccoli: ['brassica oleracea'], bloemkool: ['brassica oleracea'], koolrabi: ['brassica oleracea'], 'witte-kool': ['brassica oleracea'], boerenkool: ['brassica oleracea'],
    knolvenkel: ['foeniculum vulgare'], prei: ['allium ampeloprasum', 'allium porrum'], wortel: ['daucus carota'], biet: ['beta vulgaris'], boon: ['phaseolus vulgaris', 'phaseolus coccineus'], erwt: ['pisum sativum'],
    ui: ['allium cepa'], knoflook: ['allium sativum'], aardbei: ['fragaria ananassa', 'fragaria vesca'], basilicum: ['ocimum basilicum'], bieslook: ['allium schoenoprasum'], dille: ['anethum graveolens'],
    tijm: ['thymus vulgaris'], peterselie: ['petroselinum crispum']
  };
  const norm = (s) => String(s || '').toLowerCase().replace(/×/g, ' ').replace(/\s[x]\s/g, ' ').replace(/[^a-z\s-]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 2).join(' ');
  function matchCrops(cand) {
    const b = norm(cand && cand.scientific); if (!b || b.indexOf(' ') < 0) return [];
    const spec = Object.keys(SCI).filter((k) => SCI[k].includes(b));
    return (st().crops || []).filter((c) => c.enabled !== false && (spec.includes(c.species) || (Array.isArray(c.sci) && c.sci.some((x) => norm(x) === b)))).sort((a, c) => (a.sort || 0) - (c.sort || 0));
  }

  // ============================================================ aanroepen van de Appwrite-functie
  const mk = (code, detail) => { const e = new Error(code); e.mvcode = code; e.detail = detail; return e; };
  const SERVER = ['not_configured', 'quota', 'rate_limited', 'plantnet_unauthorized', 'llm_unauthorized', 'too_large', 'unsupported_image', 'bad_json', 'upstream', 'timeout'];
  const CLIENT = ['fn_missing', 'fn_denied', 'network', 'local', 'old'];
  const errMsg = (e) => { const c = e && e.mvcode; return t('aierr.' + (SERVER.includes(c) || CLIENT.includes(c) ? c : c === 'login_required' ? 'fn_denied' : 'generic')); };
  async function callFn(payload) {
    const b = st().backend; if (!b || b.kind !== 'appwrite') throw mk('local');
    try { return await b.execFunction(MV.CONFIG.appwrite.doctorFunctionId, payload); }
    catch (e) {
      let code = 'generic'; const msg = String((e && e.message) || '');
      try { const j = JSON.parse(msg); if (j && j.error) code = j.error; } catch (x) {
        if (e && (e.code === 404 || /function_not_found|deployment/i.test(e.type || ''))) code = 'fn_missing';
        else if (e && (e.code === 401 || e.code === 403)) code = 'fn_denied';
        else if (e && (e.code === 408 || /timed out|timeout/i.test(msg + (e.type || '')))) code = 'timeout';
        else if (e instanceof TypeError) code = 'network';
      }
      throw mk(code, msg);
    }
  }
  const ai = MV.ai = MV.ai || {};
  ai.SCI = SCI; ai.matchCrops = matchCrops; ai.errMsg = errMsg;
  ai.ping = async function () { if (st().mode() !== 'appwrite') return { local: true }; const r = await callFn({ mode: 'ping' }); if (!r || r.ok !== true) throw mk('old'); return r; };
  ai.identify = async function (o) {
    const images = []; for (const im of o.images) images.push({ image: await U.blobToDataURL(im.blob), organ: im.organ || 'auto' });
    const r = await callFn({ mode: 'identify', lang: o.lang, images });
    if (!r || !Array.isArray(r.candidates)) throw mk('old'); return r;
  };
  async function diagnoseCall(o) {
    const L = []; const c = o.ctx || {};
    if (c.crop) L.push(`${t('ai.crop')}: ${c.crop}`); if (c.phase) L.push(`${t('ai.phase')}: ${c.phase}`); if (c.days != null) L.push(`${t('ai.days')}: ${c.days}`); if (c.garden) L.push(`${t('ai.garden')}: ${c.garden}`);
    if (c.recent && c.recent.length) L.push(`${t('ai.recent')}: ` + c.recent.join('; ')); if (c.weather) L.push(`${t('ai.weather')}: ${c.weather}`);
    const text = (L.length ? L.join('\n') + '\n\n' : '') + (o.question ? `${t('ai.question')}: ${o.question}` : t('ai.noQuestion'));
    const r = await callFn({ mode: 'diagnose', lang: o.lang, image: o.blob ? await U.blobToDataURL(o.blob) : null, text });
    try { return Object.assign(ai.parse(JSON.stringify(r)), { demo: false }); } catch (e) { throw mk('bad_json'); }
  }

  // ============================================================ pagina: tabs
  const tabsBar = (tab) => `<div class="seg doc-tabs"><button class="${tab === 'identify' ? 'on' : ''}" data-act="docTab" data-tab="identify">${ic('search', 16)}<span>${E(t('doc.tab.identify'))}</span></button><button class="${tab === 'diagnose' ? 'on' : ''}" data-act="docTab" data-tab="diagnose">${ic('scan', 16)}<span>${E(t('doc.tab.diagnose'))}</span></button></div>`;
  MV.act.docTab = (el) => { S.doc.tab = el.dataset.tab === 'identify' ? 'identify' : 'diagnose'; MV.render({ keepScroll: true }); };
  MV.views.doctor = function (arg) {
    if (arg === 'identify') { S.doc.tab = 'identify'; try { history.replaceState(null, '', '#/doctor'); } catch (e) { /* ignore */ } }
    return `<div class="page doctor">${H.titleRow(t('doctor.title'))}${tabsBar(S.doc.tab)}${S.doc.tab === 'identify' ? identifyBody() : diagnoseBody()}</div>`;
  };

  // ============================================================ DIAGNOSE (zelfde functionaliteit als eerst, nu met duidelijke foutmeldingen)
  const sevChip = (s) => `<span class="chip sev-${s}">${E(t('sev.' + s))}</span>`;
  function diagResult() {
    const d = S.doc; if (d.loading) return `<section class="card result"><div class="loader"><span></span><span></span><span></span></div><p class="center">${E(t('doctor.analysing'))}</p></section>`;
    const r = d.result; if (!r) return '';
    return `<section class="card result sev-border-${r.severity}"><div class="sec-head"><h2>${E(r.diagnosis)}</h2>${sevChip(r.severity)}</div>
      ${r.demo ? `<div class="note low">${ic('info', 18)}<p>${E(t('doctor.demoNote'))}</p></div>` : `<small class="muted">${E(t('doctor.confidence', { n: Math.round(r.confidence * 100) }))}</small>`}
      <h3>${E(t('doctor.cause'))}</h3><p>${E(r.cause)}</p><h3>${E(t('doctor.steps'))}</h3><ol class="steps">${r.steps.map((x) => `<li>${E(x)}</li>`).join('')}</ol>
      ${r.prevention ? `<h3>${E(t('doctor.prevent'))}</h3><p>${E(r.prevention)}</p>` : ''}${d.plantId ? `<p class="muted">${ic('book', 14)} ${E(t('doctor.saved'))}</p>` : ''}<button class="btn tonal" data-act="docReset">${ic('refresh', 16)}<span>${E(t('doctor.again'))}</span></button></section>`;
  }
  function diagnoseBody() {
    const d = S.doc; const pl = H.active(); const m = ai.mode ? ai.mode() : 'demo'; const syms = ['yellow', 'spots', 'holes', 'aphids', 'wilt', 'white'];
    return `<p class="sub">${E(t('doctor.intro'))}</p>${m === 'demo' ? `<div class="note low">${ic('info', 18)}<p>${E(t('doctor.modeDemo'))}</p></div>` : ''}
      <section class="card"><form data-form="docScan" class="form">
        <div><b class="lbl">${E(t('doctor.which'))}</b><div class="picker"><button type="button" class="pick ${!d.plantId ? 'on' : ''}" data-act="docPlant" data-id=""><span class="pick-ic">${ic('leaf', 22)}</span><small>${E(t('doctor.general'))}</small></button>
          ${pl.map((p) => { const c = st().crop(p.cropId); const r = H.calc(p); return `<button type="button" class="pick ${d.plantId === p.$id ? 'on' : ''}" data-act="docPlant" data-id="${p.$id}"><span class="pick-ic">${UI.avatar(r.stage, r.mood, c && c.group, 44)}</span><small>${E(p.name)}</small></button>`; }).join('')}</div></div>
        ${!d.plantId ? `<label>${E(t('doctor.cropOpt'))}<select name="crop" data-change="docCrop"><option value="">–</option>${(st().crops || []).map((c) => `<option value="${c.id}" ${d.cropId === c.id ? 'selected' : ''}>${E(c.emoji || '')} ${E(H.cname(c))}</option>`).join('')}</select></label>` : ''}
        <div><b class="lbl">${E(t('doctor.photo'))}</b><div class="drop">${d.prev ? '' : `<span class="drop-ic">${ic('camera', 30)}</span>`}<div id="doc-prev">${d.prev ? `<img class="doc-img" src="${d.prev}" alt="">` : ''}</div>
          <div class="btn-row"><label class="btn tonal">${ic('camera', 18)}<span>${E(t('checkin.takePhoto'))}</span><input type="file" accept="image/*" capture="environment" hidden data-change="docPhoto"></label><label class="btn tonal">${ic('image', 18)}<span>${E(t('checkin.choosePhoto'))}</span><input type="file" accept="image/*" hidden data-change="docPhoto"></label></div></div></div>
        <div><b class="lbl">${E(t('doctor.question'))}</b><div class="chips scroll">${syms.map((s) => `<button type="button" class="chip" data-act="docSym" data-sym="${s}">${E(t('doctor.sym.' + s))}</button>`).join('')}</div>
          <textarea name="question" id="doc-q" rows="3" placeholder="${E(t('doctor.questionPh'))}" data-input="docQ">${E(d.question)}</textarea></div>
        <button class="btn block lg sos-btn" type="submit" ${d.loading ? 'disabled' : ''}>${ic('scan', 20)}<span>${E(t('doctor.scan'))}</span></button></form></section><div id="doc-result">${diagResult()}</div>`;
  }
  MV.act.docPlant = (el) => { S.doc.plantId = el.dataset.id; MV.render({ keepScroll: true }); };
  MV.chg.docCrop = (el) => { S.doc.cropId = el.value; };
  MV.inp.docQ = (el) => { S.doc.question = el.value; };
  MV.act.docSym = (el) => { const q = document.getElementById('doc-q'); const txt = t('doctor.sym.' + el.dataset.sym); q.value = (q.value ? q.value + '. ' : '') + txt; S.doc.question = q.value; };
  MV.chg.docPhoto = async (el) => { const f = el.files[0]; if (!f) return; S.doc.blob = await U.compressImage(f, 1024, 0.8); S.doc.prev = URL.createObjectURL(S.doc.blob); const pv = document.getElementById('doc-prev'); if (pv) pv.innerHTML = `<img class="doc-img" src="${S.doc.prev}" alt="">`; const di = document.querySelector('.drop-ic'); if (di) di.remove(); };
  MV.act.docReset = () => { Object.assign(S.doc, { blob: null, prev: '', question: '', result: null }); MV.render(); };
  MV.form.docScan = async () => {
    const d = S.doc; if (!d.blob && !d.question.trim()) return UI.toast(t('doctor.needInput'), 'warn');
    const p = d.plantId ? st().plants.find((x) => x.$id === d.plantId) : null; const c = p ? st().crop(p.cropId) : st().crop(d.cropId); const ctx = { garden: t('garden.' + H.garden()) };
    if (c) ctx.crop = H.cname(c);
    if (p) { const r = H.calc(p); ctx.phase = t('phase.' + r.phase); ctx.days = Math.max(0, U.diffDays(U.today(), p.startDate));
      ctx.recent = st().logsFor(p.$id).filter((l) => ['water', 'feed', 'prune', 'transplant', 'prick', 'harden'].includes(l.type)).slice(-6).map((l) => t('task.' + l.type) + ' ' + U.fmtDate(l.date, lang())); }
    if (S.weather && S.weather.daily) ctx.weather = `${Math.round(S.weather.daily.temperature_2m_min[0])}–${Math.round(S.weather.daily.temperature_2m_max[0])} °C`;
    d.loading = true; d.result = null; const box = () => document.getElementById('doc-result'); if (box()) box().innerHTML = diagResult(); let res;
    try {
      const o = { blob: d.blob, question: d.question, lang: lang(), ctx, crop: ctx.crop, phase: ctx.phase, days: ctx.days };
      res = ai.mode() === 'proxy' ? await diagnoseCall(o) : await ai.analyze(o);
    } catch (e) { console.warn(e); UI.toast(e && e.mvcode ? errMsg(e) : t('doctor.error'), 'warn'); res = ai.demo({ question: d.question, lang: lang() }); }
    d.loading = false; d.result = res;
    st().logQuery({ plantId: p ? p.$id : '', cropId: c ? c.id : '', phase: ctx.phase || '', question: d.question.slice(0, 500), category: res.category, severity: res.severity, diagnosis: res.diagnosis.slice(0, 200), result: res });
    if (p) { const photoId = d.blob ? await st().savePhoto(d.blob) : ''; await st().addLog({ plantId: p.$id, type: 'doctor', date: U.today(), note: res.diagnosis, photoId });
      if (res.severity !== 'low' && res.category !== 'healthy') await st().savePlant(p, { state: Object.assign({}, p.state, { alert: { date: U.today(), diagnosis: res.diagnosis } }) }); }
    MV.afterChange({ noRender: true }); if (box()) { box().innerHTML = diagResult(); box().scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };

  // ============================================================ HERKENNEN
  const cname = (c) => H.cname(c);
  function thumbs() {
    const I = S.ident; if (!I.images.length) return '';
    return `<div class="id-thumbs">${I.images.map((im, i) => `<figure class="id-thumb"><img src="${im.prev}" alt=""><figcaption>${E(t('id.organ.' + im.organ))}</figcaption><button type="button" class="icon-btn sm" data-act="idRemove" data-i="${i}" aria-label="${E(t('id.remove'))}">${ic('x', 14)}</button></figure>`).join('')}</div>`;
  }
  function candHtml(c, i) {
    const pct = Math.round(c.score * 100); const crops = matchCrops(c); const first = crops[0];
    const names = (c.common || []).slice(0, 3).join(', ');
    return `<div class="cand ${i === 0 ? 'best' : ''}"><div class="cand-head"><div class="cand-main">${i === 0 ? `<span class="chip tint">${ic('star', 13)}<span>${E(t('id.best'))}</span></span>` : ''}<b class="sci">${E(c.scientific)}</b>${names ? `<small class="muted">${E(names)}</small>` : ''}${c.family ? `<small class="muted">${E(t('id.family', { name: c.family }))}</small>` : ''}</div>
      <div class="cand-score" aria-label="${E(t('id.scoreAria', { n: pct }))}">${pct}%</div></div>${UI.bar(c.score)}
      ${crops.length ? `<div class="cand-match"><span class="chip ok">${ic('check', 13)}<span>${E(t('id.match'))}</span></span><b class="lbl">${E(t('id.startHere'))}</b><div class="chips">${crops.map((x) => `<a class="chip crop" href="#/start?crop=${x.id}"><span class="em">${E(x.emoji || '🌱')}</span>${E(cname(x))}</a>`).join('')}</div>${first ? `<a class="link" href="#/crop/${first.id}">${E(t('id.about', { name: cname(first) }))}</a>` : ''}</div>`
        : `<small class="muted">${E(t('id.noMatch'))}</small>`}</div>`;
  }
  function identResult() {
    const I = S.ident; if (I.loading) return `<section class="card result"><div class="loader"><span></span><span></span><span></span></div><p class="center">${E(t('id.working'))}</p></section>`;
    if (I.error) return `<div class="note high">${ic('alert', 18)}<p>${E(I.error)}</p></div>`;
    const r = I.result; if (!r) return '';
    const list = r.candidates || []; if (!list.length) return `<section class="card result"><div class="note mid">${ic('info', 18)}<p>${E(t('id.none'))}</p></div><button class="btn tonal" data-act="idReset">${ic('refresh', 16)}<span>${E(t('id.again'))}</span></button></section>`;
    const top = list[0]; const topCrops = matchCrops(top);
    return `<section class="card result"><div class="sec-head"><h2>${E(t('id.title'))}</h2><span class="chip">${E(t('id.provider.' + (r.provider === 'plantnet' ? 'plantnet' : 'llm')))}</span></div>
      ${top.score < 0.25 ? `<div class="note mid">${ic('alert', 18)}<p>${E(t('id.lowConf'))}</p></div>` : ''}
      <div class="cands">${list.map(candHtml).join('')}</div>${typeof r.remaining === 'number' ? `<small class="muted">${E(t('id.remaining', { n: r.remaining }))}</small>` : ''}
      <div class="btn-row"><button class="btn" data-act="idDiagnose" data-crop="${topCrops[0] ? topCrops[0].id : ''}">${ic('scan', 16)}<span>${E(t('id.diagnoseThis'))}</span></button><button class="btn tonal" data-act="idReset">${ic('refresh', 16)}<span>${E(t('id.again'))}</span></button></div></section>`;
  }
  function identifyBody() {
    const I = S.ident; const local = st().mode() !== 'appwrite';
    return `<p class="sub">${E(t('id.intro'))}</p>${local ? `<div class="note low">${ic('info', 18)}<p>${E(t('aierr.local'))}</p></div>` : ''}
      <section class="card"><form data-form="idScan" class="form"><div><b class="lbl">${E(t('id.organ'))}</b><div class="chips" role="radiogroup">${ORGANS.map((o) => `<button type="button" class="chip ${I.organ === o ? 'on' : ''}" role="radio" aria-checked="${I.organ === o}" data-act="idOrgan" data-o="${o}">${E(t('id.organ.' + o))}</button>`).join('')}</div></div>
        <div><b class="lbl">${E(t('id.photos', { n: I.images.length, max: MAX_IMG }))}</b><div class="drop">${I.images.length ? '' : `<span class="drop-ic">${ic('camera', 30)}</span>`}${thumbs()}
          ${I.images.length < MAX_IMG ? `<div class="btn-row"><label class="btn tonal">${ic('camera', 18)}<span>${E(t('checkin.takePhoto'))}</span><input type="file" accept="image/*" capture="environment" hidden data-change="idPhoto"></label><label class="btn tonal">${ic('image', 18)}<span>${E(t('checkin.choosePhoto'))}</span><input type="file" accept="image/*" multiple hidden data-change="idPhoto"></label></div>` : ''}</div></div>
        <button class="btn block lg sos-btn" type="submit" ${I.loading ? 'disabled' : ''}>${ic('search', 20)}<span>${E(t('id.scan'))}</span></button></form></section><div id="id-result">${identResult()}</div>`;
  }
  MV.act.idOrgan = (el) => { S.ident.organ = ORGANS.includes(el.dataset.o) ? el.dataset.o : 'auto'; MV.render({ keepScroll: true }); };
  MV.chg.idPhoto = async (el) => {
    const I = S.ident; const files = Array.from(el.files || []).slice(0, MAX_IMG - I.images.length); el.value = '';
    for (const f of files) { const blob = await U.compressImage(f, 1024, 0.85); I.images.push({ blob, prev: URL.createObjectURL(blob), organ: I.organ }); }
    I.result = null; I.error = ''; MV.render({ keepScroll: true });
  };
  MV.act.idRemove = (el) => { const I = S.ident; const im = I.images.splice(+el.dataset.i, 1)[0]; if (im) { try { URL.revokeObjectURL(im.prev); } catch (e) { /* ignore */ } } I.result = null; MV.render({ keepScroll: true }); };
  MV.act.idReset = () => { const I = S.ident; I.images.forEach((im) => { try { URL.revokeObjectURL(im.prev); } catch (e) { /* ignore */ } }); Object.assign(I, { images: [], result: null, error: '', loading: false }); MV.render(); };
  MV.act.idDiagnose = (el) => { if (el.dataset.crop) { S.doc.cropId = el.dataset.crop; S.doc.plantId = ''; } S.doc.tab = 'diagnose'; MV.render(); };
  MV.form.idScan = async () => {
    const I = S.ident; if (!I.images.length) return UI.toast(t('id.needPhoto'), 'warn');
    I.loading = true; I.result = null; I.error = ''; const box = () => document.getElementById('id-result'); if (box()) box().innerHTML = identResult();
    try { I.result = await ai.identify({ images: I.images, lang: lang() }); }
    catch (e) { console.warn(e); I.error = errMsg(e); }
    I.loading = false;
    if (I.result && st().user) { const top = (I.result.candidates || [])[0]; const m = top ? matchCrops(top)[0] : null;
      st().logQuery({ plantId: '', cropId: m ? m.id : '', phase: '', question: 'identify:' + I.images.map((x) => x.organ).join(','), category: 'identify', severity: 'low', diagnosis: top ? top.scientific.slice(0, 200) : '-', result: I.result }); }
    if (box()) { box().innerHTML = identResult(); box().scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };

  // ============================================================ verbindingstest (Beheer -> Instellingen en Testlab)
  function aiCard() { return `<section class="card" data-ext="ai"><div class="sec-head"><h2>${ic('scan', 18)} ${E(t('ai.status'))}</h2><button class="btn sm" data-act="aiPing">${ic('refresh', 14)}<span>${E(t('ai.test'))}</span></button></div><div id="ai-status" class="ai-status muted">${E(t('ai.notTested'))}</div></section>`; }
  const statusRow = (label, on) => `<div class="row"><span class="row-ic">${ic(on ? 'check-circle' : 'alert', 18)}</span><div class="row-main"><b>${E(label)}</b></div><span class="chip ${on ? '' : 'warn'}">${E(t(on ? 'ai.set' : 'ai.unset'))}</span></div>`;
  MV.act.aiPing = async (el) => {
    const box = document.getElementById('ai-status'); if (!box) return; box.className = 'ai-status muted'; box.textContent = t('ai.testing'); if (el) el.disabled = true;
    try {
      const r = await ai.ping();
      if (r.local) box.innerHTML = `<div class="note low">${ic('info', 18)}<p>${E(t('ai.demoMode'))}</p></div>`;
      else box.innerHTML = `<div class="note low">${ic('check-circle', 18)}<p><b>${E(t('ai.ok'))}</b> · ${E(t('ai.version', { v: r.version }))}${r.model ? ' · ' + E(t('ai.model', { m: r.model })) : ''}</p></div><div class="group flat">${statusRow(t('ai.plantnet'), !!r.plantnet)}${statusRow(t('ai.llm'), !!r.llm)}</div>`;
    } catch (e) { box.innerHTML = `<div class="note high">${ic('alert', 18)}<p><b>${E(t('ai.fail'))}</b> · ${E(errMsg(e))}</p></div>`; }
    if (el) el.disabled = false;
  };

  // ============================================================ aanhaken op de rest van de app
  MV.onRender(function () {
    const page = document.querySelector('#view .page'); if (!page) return; const r = document.body.dataset.route || '';
    if ((r === 'testlab' || (r === 'admin' && /#\/admin\/settings/.test(location.hash))) && !page.querySelector('[data-ext=ai]')) page.insertAdjacentHTML('beforeend', aiCard());
    if (r === 'start' && !page.querySelector('[data-ext=idlink]')) { const row = page.querySelector('.title-row'); if (row) row.insertAdjacentHTML('afterend', `<a class="btn tonal sm id-link" data-ext="idlink" href="#/doctor/identify">${ic('search', 16)}<span>${E(t('id.viaPhoto'))}</span></a>`); }
  });
})();
