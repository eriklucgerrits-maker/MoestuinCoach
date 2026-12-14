/* views-tools.js - Zaaddoos en Plantendokter */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, S = MV.S, H = MV.helpers, ic = MV.icon;
  const lang = () => MV.i18n.lang;

  // ============================================================ ZAADDOOS (tab binnen Mijn tuin)
  function seedBadge(sd) {
    if (!sd.expiry) return ''; const now = U.today().slice(0, 7); const [y, m] = sd.expiry.split('-').map(Number);
    const soon = (() => { const d = U.fromISO(U.today()); d.setMonth(d.getMonth() + 3); return U.toISO(d).slice(0, 7); })();
    if (sd.expiry < now) return `<span class="chip bad">${ic('alert', 14)}<span>${E(t('seeds.expired'))}</span></span>`;
    if (sd.expiry <= soon) return `<span class="chip warn">${ic('clock', 14)}<span>${E(t('seeds.soon'))}</span></span>`;
    return `<span class="chip"><span>${E(t('seeds.until', { date: U.monthShort(m, lang()) + ' ' + y }))}</span></span>`;
  }
  MV.helpers.seedsBlock = function () {
    const q = (S.seedQ || '').toLowerCase();
    const list = st().seeds.slice().filter((s) => { const c = st().crop(s.cropId); return !q || (c && H.cname(c).toLowerCase().includes(q)) || (s.brand || '').toLowerCase().includes(q) || (s.variety || '').toLowerCase().includes(q); })
      .sort((a, b) => (H.cname(st().crop(a.cropId) || { name: { nl: '' } }) || '').localeCompare(H.cname(st().crop(b.cropId) || { name: { nl: '' } })));
    return `<div class="stack"><div class="sec-head"><p class="muted grow">${E(t('seeds.intro'))}</p><button class="btn sm" data-act="editSeed">${ic('plus', 16)}<span>${E(t('seeds.add'))}</span></button></div>
      ${st().seeds.length > 4 ? `<input type="search" class="search" placeholder="${E(t('common.search'))}" value="${E(S.seedQ || '')}" data-input="seedSearch">` : ''}
      ${list.length ? `<div class="grid">${list.map((s) => { const c = st().crop(s.cropId); return `<div class="card seed"><div class="seed-ic">${E((c && c.emoji) || '🌰')}</div><div class="seed-main"><h3>${c ? E(H.cname(c)) : E(s.cropId)}</h3><small class="muted">${E([s.brand, s.variety].filter(Boolean).join(' – ') || '')}</small>
        <div class="pc-chips"><span class="chip">${ic('jar', 14)}<span>${E(t('seeds.qty', { n: s.qty || 0 }))}</span></span>${seedBadge(s)}</div>${s.note ? `<small class="muted">${E(s.note)}</small>` : ''}
        <div class="btn-row"><a class="btn sm" href="#/start?crop=${s.cropId}&seed=${s.$id}">${ic('sprout', 16)}<span>${E(t('seeds.start'))}</span></a><button class="icon-btn sm" data-act="editSeed" data-id="${s.$id}" aria-label="${E(t('seeds.edit'))}">${ic('pencil', 16)}</button><button class="icon-btn sm" data-act="delSeed" data-id="${s.$id}" aria-label="${E(t('common.delete'))}">${ic('trash', 16)}</button></div></div></div>`; }).join('')}</div>`
      : UI.empty('jar', t('seeds.empty'), '', `<button class="btn" data-act="editSeed">${ic('plus', 18)}<span>${E(t('seeds.add'))}</span></button>`)}</div>`;
  };
  MV.inp.seedSearch = (el) => { S.seedQ = el.value; MV.render({ keepScroll: true, keepFocus: 'seedSearch' }); };
  MV.act.editSeed = (el) => {
    const s = el.dataset.id ? st().seeds.find((x) => x.$id === el.dataset.id) : { qty: 1, cropId: el.dataset.crop || '' };
    const crops = st().crops.filter((c) => c.enabled !== false).slice().sort((a, b) => H.cname(a).localeCompare(H.cname(b)));
    UI.modal({ title: t(s.$id ? 'seeds.edit' : 'seeds.add'), body: `<form data-form="seed" data-id="${s.$id || ''}" class="form">
      <label>${E(t('seeds.crop'))}<select name="cropId" required>${crops.map((c) => `<option value="${c.id}" ${c.id === (s.cropId || '') ? 'selected' : ''}>${E(c.emoji || '')} ${E(H.cname(c))}</option>`).join('')}</select></label>
      <label>${E(t('seeds.brand'))}<input name="brand" value="${E(s.brand || '')}" placeholder="Enza Zaden, Bolster, ..."></label><label>${E(t('seeds.variety'))}<input name="variety" value="${E(s.variety || '')}"></label>
      <div class="two"><label>${E(t('seeds.amount'))}<input type="number" name="qty" min="0" value="${s.qty == null ? 1 : s.qty}"></label><label>${E(t('seeds.expiry'))}<input type="month" name="expiry" value="${E(s.expiry || '')}"></label></div>
      <label>${E(t('checkin.note'))}<input name="note" value="${E(s.note || '')}"></label><button class="btn block lg">${E(t('common.save'))}</button></form>` });
  };
  MV.form.seed = async (f) => {
    const fd = new FormData(f); const s = { cropId: fd.get('cropId'), brand: fd.get('brand').trim(), variety: fd.get('variety').trim(), qty: Math.max(0, parseInt(fd.get('qty'), 10) || 0), expiry: fd.get('expiry') || '', note: fd.get('note').trim() };
    if (f.dataset.id) s.$id = f.dataset.id; await st().saveSeed(s); UI.closeModal(); UI.toast(t('toast.saved')); MV.afterChange();
  };
  MV.act.delSeed = async (el) => { const s = st().seeds.find((x) => x.$id === el.dataset.id); if (await UI.confirmDlg(t('seeds.delConfirm'), { danger: true, ok: t('common.delete') })) { await st().deleteSeed(s); MV.afterChange(); } };

  // ============================================================ PLANTENDOKTER
  S.doc = S.doc || { plantId: '', cropId: '', blob: null, prev: '', question: '', result: null, loading: false };
  const sevChip = (s) => `<span class="chip sev-${s}">${E(t('sev.' + s))}</span>`;
  function resultCard() {
    const d = S.doc; if (d.loading) return `<section class="card result"><div class="loader"><span></span><span></span><span></span></div><p class="center">${E(t('doctor.analysing'))}</p></section>`;
    const r = d.result; if (!r) return '';
    return `<section class="card result sev-border-${r.severity}"><div class="sec-head"><h2>${E(r.diagnosis)}</h2>${sevChip(r.severity)}</div>
      ${r.demo ? `<div class="note low">${ic('info', 18)}<p>${E(t('doctor.demoNote'))}</p></div>` : `<small class="muted">${E(t('doctor.confidence', { n: Math.round(r.confidence * 100) }))}</small>`}
      <h3>${E(t('doctor.cause'))}</h3><p>${E(r.cause)}</p><h3>${E(t('doctor.steps'))}</h3><ol class="steps">${r.steps.map((x) => `<li>${E(x)}</li>`).join('')}</ol>
      ${r.prevention ? `<h3>${E(t('doctor.prevent'))}</h3><p>${E(r.prevention)}</p>` : ''}${d.plantId ? `<p class="muted">${ic('book', 14)} ${E(t('doctor.saved'))}</p>` : ''}<button class="btn tonal" data-act="docReset">${ic('refresh', 16)}<span>${E(t('doctor.again'))}</span></button></section>`;
  }
  MV.views.doctor = function () {
    const d = S.doc; const pl = H.active(); const m = MV.ai.mode(); const syms = ['yellow', 'spots', 'holes', 'aphids', 'wilt', 'white'];
    return `<div class="page doctor">${H.titleRow(t('doctor.title'))}<p class="sub">${E(t('doctor.intro'))}</p>
      ${m === 'demo' ? `<div class="note low">${ic('info', 18)}<p>${E(t('doctor.modeDemo'))}</p></div>` : ''}
      <section class="card"><form data-form="docScan" class="form">
        <div><b class="lbl">${E(t('doctor.which'))}</b><div class="picker"><button type="button" class="pick ${!d.plantId ? 'on' : ''}" data-act="docPlant" data-id=""><span class="pick-ic">${ic('leaf', 22)}</span><small>${E(t('doctor.general'))}</small></button>
          ${pl.map((p) => { const c = st().crop(p.cropId); const r = H.calc(p); return `<button type="button" class="pick ${d.plantId === p.$id ? 'on' : ''}" data-act="docPlant" data-id="${p.$id}"><span class="pick-ic">${UI.avatar(r.stage, r.mood, c && c.group, 44)}</span><small>${E(p.name)}</small></button>`; }).join('')}</div></div>
        ${!d.plantId ? `<label>${E(t('doctor.cropOpt'))}<select name="crop" data-change="docCrop"><option value="">–</option>${st().crops.map((c) => `<option value="${c.id}" ${d.cropId === c.id ? 'selected' : ''}>${E(c.emoji || '')} ${E(H.cname(c))}</option>`).join('')}</select></label>` : ''}
        <div><b class="lbl">${E(t('doctor.photo'))}</b><div class="drop">${d.prev ? '' : `<span class="drop-ic">${ic('camera', 30)}</span>`}<div id="doc-prev">${d.prev ? `<img class="doc-img" src="${d.prev}" alt="">` : ''}</div>
          <div class="btn-row"><label class="btn tonal">${ic('camera', 18)}<span>${E(t('checkin.takePhoto'))}</span><input type="file" accept="image/*" capture="environment" hidden data-change="docPhoto"></label><label class="btn tonal">${ic('image', 18)}<span>${E(t('checkin.choosePhoto'))}</span><input type="file" accept="image/*" hidden data-change="docPhoto"></label></div></div></div>
        <div><b class="lbl">${E(t('doctor.question'))}</b><div class="chips scroll">${syms.map((s) => `<button type="button" class="chip" data-act="docSym" data-sym="${s}">${E(t('doctor.sym.' + s))}</button>`).join('')}</div>
          <textarea name="question" id="doc-q" rows="3" placeholder="${E(t('doctor.questionPh'))}" data-input="docQ">${E(d.question)}</textarea></div>
        <button class="btn block lg sos-btn" type="submit" ${d.loading ? 'disabled' : ''}>${ic('scan', 20)}<span>${E(t('doctor.scan'))}</span></button></form></section>
      <div id="doc-result">${resultCard()}</div></div>`;
  };
  MV.act.docPlant = (el) => { S.doc.plantId = el.dataset.id; MV.render({ keepScroll: true }); };
  MV.chg.docCrop = (el) => { S.doc.cropId = el.value; };
  MV.inp.docQ = (el) => { S.doc.question = el.value; };
  MV.act.docSym = (el) => { const q = document.getElementById('doc-q'); const txt = t('doctor.sym.' + el.dataset.sym); q.value = (q.value ? q.value + '. ' : '') + txt; S.doc.question = q.value; };
  MV.chg.docPhoto = async (el) => { const f = el.files[0]; if (!f) return; S.doc.blob = await U.compressImage(f, 1024, 0.8); S.doc.prev = URL.createObjectURL(S.doc.blob); document.getElementById('doc-prev').innerHTML = `<img class="doc-img" src="${S.doc.prev}" alt="">`; const di = document.querySelector('.drop-ic'); if (di) di.remove(); };
  MV.act.docReset = () => { Object.assign(S.doc, { blob: null, prev: '', question: '', result: null }); MV.render(); };
  MV.form.docScan = async () => {
    const d = S.doc; if (!d.blob && !d.question.trim()) return UI.toast(t('doctor.needInput'), 'warn');
    const p = d.plantId ? st().plants.find((x) => x.$id === d.plantId) : null; const c = p ? st().crop(p.cropId) : st().crop(d.cropId); const ctx = { garden: t('garden.' + H.garden()) };
    if (c) ctx.crop = H.cname(c);
    if (p) { const r = H.calc(p); ctx.phase = t('phase.' + r.phase); ctx.days = Math.max(0, U.diffDays(U.today(), p.startDate));
      ctx.recent = st().logsFor(p.$id).filter((l) => ['water', 'feed', 'prune', 'transplant', 'prick', 'harden'].includes(l.type)).slice(-6).map((l) => t('task.' + l.type) + ' ' + U.fmtDate(l.date, lang())); }
    if (S.weather && S.weather.daily) ctx.weather = `${Math.round(S.weather.daily.temperature_2m_min[0])}–${Math.round(S.weather.daily.temperature_2m_max[0])} °C`;
    d.loading = true; d.result = null; document.getElementById('doc-result').innerHTML = resultCard(); let res;
    try { res = await MV.ai.analyze({ blob: d.blob, question: d.question, lang: lang(), ctx, crop: ctx.crop, phase: ctx.phase, days: ctx.days }); }
    catch (e) { console.warn(e); UI.toast(t('doctor.error'), 'warn'); res = MV.ai.demo({ question: d.question, lang: lang() }); }
    d.loading = false; d.result = res;
    st().logQuery({ plantId: p ? p.$id : '', cropId: c ? c.id : '', phase: ctx.phase || '', question: d.question.slice(0, 500), category: res.category, severity: res.severity, diagnosis: res.diagnosis.slice(0, 200), result: res });
    if (p) { const photoId = d.blob ? await st().savePhoto(d.blob) : ''; await st().addLog({ plantId: p.$id, type: 'doctor', date: U.today(), note: res.diagnosis, photoId });
      if (res.severity !== 'low' && res.category !== 'healthy') await st().savePlant(p, { state: Object.assign({}, p.state, { alert: { date: U.today(), diagnosis: res.diagnosis } }) }); }
    MV.afterChange({ noRender: true }); document.getElementById('doc-result').innerHTML = resultCard(); document.getElementById('doc-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
})();
