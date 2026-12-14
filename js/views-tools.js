/* views-tools.js - Kalender, Zaaddoos, Plantendokter */
(function () {
  const U = MV.util, E = U.esc, st = () => MV.store, t = (k, p) => MV.i18n.t(k, p), UI = MV.ui, EN = MV.engine, S = MV.S, H = MV.helpers;
  const lang = () => MV.i18n.lang;

  // ------------------------------------------------------------ KALENDER
  MV.views.calendar = function () {
    const m = S.calMonth || (S.calMonth = new Date().getMonth() + 1);
    const mc = EN.monthCrops(st().crops, m);
    const secs = [['sow_indoor', '🏠', 'indoor'], ['sow_outdoor', '🌱', 'direct'], ['transplant', '🧑‍🌾', ''], ['harvest', '🧺', '']];
    const frostNote = (m === 5 || m === 4) && mc.transplant.length ? `<div class="alert mid"><p>🧊 ${E(t('cal.frostNote', { date: U.fmtDate(EN.frostLimit(new Date().getFullYear(), H.garden(), st().settings), lang(), { day: 'numeric', month: 'long' }) }))}</p></div>` : '';
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const mat = S.calMatrix ? `<div class="matrix-wrap"><table class="matrix"><thead><tr><th>${E(t('cal.crop'))}</th>${months.map((x) => `<th class="${x === m ? 'cur' : ''}">${E(U.monthShort(x, lang()))}</th>`).join('')}</tr></thead><tbody>${st().crops.filter((c) => c.enabled !== false).map((c) => `<tr><th><a href="#/start?crop=${c.id}">${H.cropLabel(c)}</a></th>${months.map((x) => `<td class="${x === m ? 'cur' : ''}">${EN.cellCode(c, x).map((k) => `<i class="mx-${k}" title="${E(t('cal.' + { V: 'sow_indoor', Z: 'sow_outdoor', U: 'transplant', O: 'harvest' }[k]))}">${k}</i>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="legend"><i class="mx-V">V</i> ${E(t('cal.sow_indoor'))} <i class="mx-Z">Z</i> ${E(t('cal.sow_outdoor'))} <i class="mx-U">U</i> ${E(t('cal.transplant'))} <i class="mx-O">O</i> ${E(t('cal.harvest'))}</p>` : '';
    return `<div class="stack"><h1>${E(t('nav.calendar'))}</h1><p class="muted">${E(t('cal.question'))}</p>
      <div class="month-nav"><button class="icon-btn" data-act="calMonth" data-d="-1" aria-label="‹">‹</button>
        <select data-change="calMonthSel" aria-label="${E(t('cal.month'))}">${months.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${E(U.monthName(x, lang()))}</option>`).join('')}</select>
        <button class="icon-btn" data-act="calMonth" data-d="1" aria-label="›">›</button></div>
      ${frostNote}
      ${secs.map(([k, ic, meth]) => `<section class="card"><div class="sec-head"><h2>${ic} ${E(t('cal.' + k))}</h2><span class="muted">${mc[k].length}</span></div>
        ${mc[k].length ? `<div class="chips">${mc[k].map((c) => `<a class="chip crop" href="#/start?crop=${c.id}${meth ? '&method=' + meth : ''}">${H.cropLabel(c)}</a>`).join('')}</div>` : `<p class="muted">${E(t('cal.none'))}</p>`}</section>`).join('')}
      <button class="btn ghost" data-act="calMatrix">${E(t(S.calMatrix ? 'cal.hideYear' : 'cal.showYear'))}</button>${mat}</div>`;
  };
  MV.act.calMonth = (el) => { S.calMonth = ((S.calMonth - 1 + +el.dataset.d + 12) % 12) + 1; MV.render({ keepScroll: true }); };
  MV.chg.calMonthSel = (el) => { S.calMonth = +el.value; MV.render({ keepScroll: true }); };
  MV.act.calMatrix = () => { S.calMatrix = !S.calMatrix; MV.render({ keepScroll: true }); };

  // ------------------------------------------------------------ ZAADDOOS
  function seedBadge(sd) {
    if (!sd.expiry) return '';
    const now = U.today().slice(0, 7); const [y, m] = sd.expiry.split('-').map(Number); const soon = (() => { const d = new Date(); d.setMonth(d.getMonth() + 3); return U.toISO(d).slice(0, 7); })();
    if (sd.expiry < now) return `<span class="chip bad">${E(t('seeds.expired'))}</span>`;
    if (sd.expiry <= soon) return `<span class="chip warn">${E(t('seeds.soon'))}</span>`;
    return `<span class="chip">${E(t('seeds.until', { date: U.monthShort(m, lang()) + ' ' + y }))}</span>`;
  }
  MV.views.seeds = function () {
    const q = (S.seedQ || '').toLowerCase();
    const list = st().seeds.slice().filter((s) => { const c = st().crop(s.cropId); return !q || (c && H.cname(c).toLowerCase().includes(q)) || (s.brand || '').toLowerCase().includes(q) || (s.variety || '').toLowerCase().includes(q); })
      .sort((a, b) => (H.cname(st().crop(a.cropId) || { name: { nl: '' } }) || '').localeCompare(H.cname(st().crop(b.cropId) || { name: { nl: '' } })));
    return `<div class="stack"><div class="sec-head"><h1>${E(t('nav.seeds'))}</h1><button class="btn" data-act="editSeed">＋ ${E(t('seeds.add'))}</button></div>
      <p class="muted">${E(t('seeds.intro'))}</p>
      ${st().seeds.length > 4 ? `<input type="search" class="search" placeholder="${E(t('common.search'))}" value="${E(S.seedQ || '')}" data-input="seedSearch">` : ''}
      ${list.length ? `<div class="grid">${list.map((s) => { const c = st().crop(s.cropId); return `<div class="card seed"><div class="seed-ic">${E((c && c.emoji) || '🌰')}</div><div class="seed-main"><h3>${c ? E(H.cname(c)) : E(s.cropId)}</h3><small>${E([s.brand, s.variety].filter(Boolean).join(' – ') || '')}</small>
        <div class="pc-chips"><span class="chip">🌰 ${E(t('seeds.qty', { n: s.qty || 0 }))}</span> ${seedBadge(s)}</div>${s.note ? `<small class="muted">${E(s.note)}</small>` : ''}
        <div class="seed-btns"><a class="btn sm" href="#/start?crop=${s.cropId}&seed=${s.$id}">🌱 ${E(t('seeds.start'))}</a><button class="btn sm ghost" data-act="editSeed" data-id="${s.$id}">✎</button><button class="icon-btn sm" data-act="delSeed" data-id="${s.$id}" aria-label="${E(t('common.delete'))}">🗑</button></div></div></div>`; }).join('')}</div>`
      : `<div class="empty-card"><div class="big">🌰</div><p>${E(t('seeds.empty'))}</p><button class="btn" data-act="editSeed">＋ ${E(t('seeds.add'))}</button></div>`}</div>`;
  };
  MV.inp.seedSearch = (el) => { S.seedQ = el.value; MV.render({ keepScroll: true, keepFocus: 'seedSearch' }); };
  MV.act.editSeed = (el) => {
    const s = el.dataset.id ? st().seeds.find((x) => x.$id === el.dataset.id) : { qty: 1 };
    const crops = st().crops.filter((c) => c.enabled !== false).slice().sort((a, b) => H.cname(a).localeCompare(H.cname(b)));
    UI.modal({ title: t(s.$id ? 'seeds.edit' : 'seeds.add'), body: `<form data-form="seed" data-id="${s.$id || ''}" class="form">
      <label>${E(t('seeds.crop'))}<select name="cropId" required>${crops.map((c) => `<option value="${c.id}" ${c.id === (s.cropId || '') ? 'selected' : ''}>${E(c.emoji || '')} ${E(H.cname(c))}</option>`).join('')}</select></label>
      <label>${E(t('seeds.brand'))}<input name="brand" value="${E(s.brand || '')}" placeholder="Enza Zaden, Bolster, ..."></label>
      <label>${E(t('seeds.variety'))}<input name="variety" value="${E(s.variety || '')}"></label>
      <div class="two"><label>${E(t('seeds.amount'))}<input type="number" name="qty" min="0" value="${s.qty == null ? 1 : s.qty}"></label>
      <label>${E(t('seeds.expiry'))}<input type="month" name="expiry" value="${E(s.expiry || '')}"></label></div>
      <label>${E(t('checkin.note'))}<input name="note" value="${E(s.note || '')}"></label>
      <button class="btn block">${E(t('common.save'))}</button></form>` });
  };
  MV.form.seed = async (f) => {
    const fd = new FormData(f); const s = { cropId: fd.get('cropId'), brand: fd.get('brand').trim(), variety: fd.get('variety').trim(), qty: Math.max(0, parseInt(fd.get('qty'), 10) || 0), expiry: fd.get('expiry') || '', note: fd.get('note').trim() };
    if (f.dataset.id) s.$id = f.dataset.id;
    await st().saveSeed(s); UI.closeModal(); UI.toast('✓ ' + t('toast.saved')); MV.afterChange();
  };
  MV.act.delSeed = async (el) => { const s = st().seeds.find((x) => x.$id === el.dataset.id); if (await UI.confirmDlg(t('seeds.delConfirm'), { danger: true, ok: t('common.delete') })) { await st().deleteSeed(s); MV.afterChange(); } };

  // ------------------------------------------------------------ PLANTENDOKTER
  S.doc = S.doc || { plantId: '', cropId: '', blob: null, prev: '', question: '', result: null, loading: false };
  const sevChip = (s) => `<span class="chip sev-${s}">${E(t('sev.' + s))}</span>`;
  function resultCard() {
    const d = S.doc;
    if (d.loading) return `<section class="card result"><div class="loader"><span></span><span></span><span></span></div><p class="center">${E(t('doctor.analysing'))}</p></section>`;
    const r = d.result; if (!r) return '';
    return `<section class="card result sev-border-${r.severity}"><div class="sec-head"><h2>${E(r.diagnosis)}</h2>${sevChip(r.severity)}</div>
      ${r.demo ? `<div class="alert low"><p>ℹ️ ${E(t('doctor.demoNote'))}</p></div>` : `<small class="muted">${E(t('doctor.confidence', { n: Math.round(r.confidence * 100) }))}</small>`}
      <h3>${E(t('doctor.cause'))}</h3><p>${E(r.cause)}</p>
      <h3>${E(t('doctor.steps'))}</h3><ol class="steps">${r.steps.map((x) => `<li>${E(x)}</li>`).join('')}</ol>
      ${r.prevention ? `<h3>${E(t('doctor.prevent'))}</h3><p>${E(r.prevention)}</p>` : ''}
      ${d.plantId ? `<p class="muted">📖 ${E(t('doctor.saved'))}</p>` : ''}
      <button class="btn ghost" data-act="docReset">${E(t('doctor.again'))}</button></section>`;
  }
  MV.views.doctor = function () {
    const d = S.doc; const pl = H.active(); const m = MV.ai.mode();
    const syms = ['yellow', 'spots', 'holes', 'aphids', 'wilt', 'white'];
    return `<div class="stack doctor"><h1>🩺 ${E(t('doctor.title'))}</h1><p class="muted">${E(t('doctor.intro'))}</p>
      ${m === 'demo' ? `<div class="alert low"><p>ℹ️ ${E(t('doctor.modeDemo'))}</p></div>` : ''}
      <section class="card"><form data-form="docScan" class="form">
        <label>${E(t('doctor.which'))}<select name="plant" data-change="docPlant"><option value="">${E(t('doctor.general'))}</option>${pl.map((p) => `<option value="${p.$id}" ${d.plantId === p.$id ? 'selected' : ''}>${E(p.name)}</option>`).join('')}</select></label>
        ${!d.plantId ? `<label>${E(t('doctor.cropOpt'))}<select name="crop" data-change="docCrop"><option value="">–</option>${st().crops.map((c) => `<option value="${c.id}" ${d.cropId === c.id ? 'selected' : ''}>${E(c.emoji || '')} ${E(H.cname(c))}</option>`).join('')}</select></label>` : ''}
        <div><b class="lbl">${E(t('doctor.photo'))}</b><div class="photo-pick"><label class="btn ghost">📷 ${E(t('checkin.takePhoto'))}<input type="file" accept="image/*" capture="environment" hidden data-change="docPhoto"></label>
          <label class="btn ghost">🖼️ ${E(t('checkin.choosePhoto'))}<input type="file" accept="image/*" hidden data-change="docPhoto"></label></div>
          <div id="doc-prev">${d.prev ? `<img class="doc-img" src="${d.prev}" alt="">` : ''}</div></div>
        <div><b class="lbl">${E(t('doctor.question'))}</b><div class="chips scroll">${syms.map((s) => `<button type="button" class="chip" data-act="docSym" data-sym="${s}">${E(t('doctor.sym.' + s))}</button>`).join('')}</div>
          <textarea name="question" id="doc-q" rows="3" placeholder="${E(t('doctor.questionPh'))}" data-input="docQ">${E(d.question)}</textarea></div>
        <button class="btn block lg sos-btn" type="submit" ${d.loading ? 'disabled' : ''}>🔎 ${E(t('doctor.scan'))}</button></form></section>
      <div id="doc-result">${resultCard()}</div></div>`;
  };
  MV.chg.docPlant = (el) => { S.doc.plantId = el.value; MV.render({ keepScroll: true }); };
  MV.chg.docCrop = (el) => { S.doc.cropId = el.value; };
  MV.inp.docQ = (el) => { S.doc.question = el.value; };
  MV.act.docSym = (el) => { const q = document.getElementById('doc-q'); const txt = t('doctor.sym.' + el.dataset.sym); q.value = (q.value ? q.value + '. ' : '') + txt; S.doc.question = q.value; };
  MV.chg.docPhoto = async (el) => {
    const f = el.files[0]; if (!f) return;
    S.doc.blob = await U.compressImage(f, 1024, 0.8); S.doc.prev = URL.createObjectURL(S.doc.blob);
    document.getElementById('doc-prev').innerHTML = `<img class="doc-img" src="${S.doc.prev}" alt="">`;
  };
  MV.act.docReset = () => { Object.assign(S.doc, { blob: null, prev: '', question: '', result: null }); MV.render(); };
  MV.form.docScan = async () => {
    const d = S.doc;
    if (!d.blob && !d.question.trim()) return UI.toast(t('doctor.needInput'), 'warn');
    const p = d.plantId ? st().plants.find((x) => x.$id === d.plantId) : null; const c = p ? st().crop(p.cropId) : st().crop(d.cropId);
    const ctx = { garden: t('garden.' + H.garden()) };
    if (c) ctx.crop = H.cname(c);
    if (p) {
      const r = H.calc(p); ctx.phase = t('phase.' + r.phase); ctx.days = Math.max(0, U.diffDays(U.today(), p.startDate));
      ctx.recent = st().logsFor(p.$id).filter((l) => ['water', 'feed', 'prune', 'transplant', 'prick', 'harden'].includes(l.type)).slice(-6).map((l) => t('task.' + l.type) + ' ' + U.fmtDate(l.date, lang()));
    }
    if (S.weather && S.weather.daily) ctx.weather = `${Math.round(S.weather.daily.temperature_2m_min[0])}–${Math.round(S.weather.daily.temperature_2m_max[0])} °C`;
    d.loading = true; d.result = null; document.getElementById('doc-result').innerHTML = resultCard();
    let res;
    try { res = await MV.ai.analyze({ blob: d.blob, question: d.question, lang: lang(), ctx, crop: ctx.crop, phase: ctx.phase, days: ctx.days }); }
    catch (e) { console.warn(e); UI.toast(t('doctor.error'), 'warn'); res = MV.ai.demo({ question: d.question, lang: lang() }); }
    d.loading = false; d.result = res;
    // opslaan: statistiek (admin) + logboek bij de plant
    st().logQuery({ plantId: p ? p.$id : '', cropId: c ? c.id : '', phase: ctx.phase || '', question: d.question.slice(0, 500), category: res.category, severity: res.severity, diagnosis: res.diagnosis.slice(0, 200), result: res });
    if (p) {
      const photoId = d.blob ? await st().savePhoto(d.blob) : '';
      await st().addLog({ plantId: p.$id, type: 'doctor', date: U.today(), note: res.diagnosis, photoId });
      if (res.severity !== 'low' && res.category !== 'healthy') await st().savePlant(p, { state: Object.assign({}, p.state, { alert: { date: U.today(), diagnosis: res.diagnosis } }) });
    }
    MV.afterChange({ noRender: true }); document.getElementById('doc-result').innerHTML = resultCard();
    document.getElementById('doc-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
})();
