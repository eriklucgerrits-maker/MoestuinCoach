/* plantset.js - versie 2.10.0: instellingen per plant, met wijzigen én herstellen.
   Waarom: afronden en verwijderen stonden onderaan het tabblad Dagboek, en de startdatum (gezaaid op) of een afgeronde stap aanpassen kon niet.
   Wat het doet (op de plantpagina, #/plant/<id>)
   - Een knop Instellingen in de kop van de plant (naast het potlood en het deel-icoon). Die opent één blad met:
       Wijzigen   naam, methode (binnen voorzaaien of direct buiten), "Gezaaid op" en de datum van elke afgeronde stap. Valt de nieuwe startdatum in de toekomst, dan wordt zaaien weer een taak op die dag.
       Acties     Plant afronden of heropenen, en Plant verwijderen (met de eigen bevestiging van de app).
       Herstellen Laatste wijziging ongedaan maken, en de lijst Verwijderde planten.
   - Wijzigingen: elke wijziging wordt vooraf vastgelegd als lijstje (veld, was, wordt). Ongedaan maken zet alleen terug wat sindsdien niet nog eens is gewijzigd (zo raak je geen nieuwere check-ins kwijt).
     Het logboek wordt mee verplaatst (zelfde regel eruit en erin met de nieuwe datum), behalve items met een foto: die blijven staan zoals ze waren, om de foto niet te verliezen.
   - Verwijderen: MV.act.deletePlant van de app wordt omhuld: werd de plant echt verwijderd, dan staat hij met zijn logboek 60 dagen in een prullenbak op dit apparaat. Dat geldt ook voor de oude knop onderaan Dagboek.
     In Mijn tuin staat onderaan een link Verwijderde planten herstellen (n) zodra er iets in de prullenbak zit.
   Gebruikt alleen wat de app zelf al gebruikt voor dit: MV.store.savePlant/addPlant/addLog/deleteLog/plants/logs/crop, MV.act.finishPlant/reopenPlant/deletePlant, MV.afterChange, MV.ui.modal/toast/confirmDlg.
   Er komt geen eigen opslag in de database bij: ongedaan-gegevens en prullenbak staan in localStorage per gebruiker op dit apparaat (mv.ps.undo.<id>, mv.ps.trash.<id>).
   Zonder dit bestand werkt de plantpagina als 2.9.6. */
(function () {
  if (!window.MV) return;
  MV.act = MV.act || {}; MV.form = MV.form || {};
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const ic = (n, s) => (MV.icon ? MV.icon(n, s) : ''); const st = () => MV.store; const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const PS = (MV.plantset = { version: '2.10.0', TRASH_DAYS: 60, UNDO_MAX: 20, TRASH_MAX: 10 });
  const pad = (n) => String(n).padStart(2, '0'); const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => { const x = U.today ? U.today() : iso(new Date()); return /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : iso(new Date()); };
  const isoOk = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12)) === s;
  const fmtD = (s) => { try { return new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12)); } catch (e) { return s; } };
  const fmtAt = (at) => { try { return new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(at)); } catch (e) { return String(at).slice(0, 16); } };
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const uid = () => (st() && st().user && st().user.$id) || 'anon';
  const kU = () => 'mv.ps.undo.' + uid(), kT = () => 'mv.ps.trash.' + uid();
  const lget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }; const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const plant = (id) => ((st() && st().plants) || []).find((p) => p && p.$id === id) || null;
  const cropOf = (p) => (p && st() && st().crop ? st().crop(p.cropId) : null) || null;
  const cname = (c, id) => (c ? (MV.helpers && MV.helpers.cname ? MV.helpers.cname(c) : (c.name && (c.name[lang()] || c.name.en || c.name.nl))) || c.id : id || '');
  const logsOf = (id) => ((st() && st().logs) || []).filter((l) => l && l.plantId === id);
  const LOGF = ['type', 'date', 'note', 'value', 'photoId']; const pick = (l) => { const o = {}; LOGF.forEach((k) => { if (l[k] != null && l[k] !== '') o[k] = l[k]; }); return o; };
  const idOfHash = () => { const m = /#\/plant\/([^/?#&]+)/.exec(location.hash || ''); return m ? decodeURIComponent(m[1]) : null; };
  const after = () => { if (MV.afterChange) MV.afterChange(); else if (MV.render) MV.render({ keepScroll: true }); };
  const toast = (m, k) => { try { if (MV.ui && MV.ui.toast) MV.ui.toast(m, k); } catch (e) { /* ignore */ } };
  const confirmDlg = (msg, o) => { const u = MV.ui; if (u && typeof u.confirmDlg === 'function') return Promise.resolve(u.confirmDlg(msg, o)); return Promise.resolve(window.confirm(msg)); };
  const ORDER = ['sow', 'germ', 'prick', 'harden', 'transplant', 'stake', 'harvest'];
  const stepLabel = (k) => { const v = t('ps.st.' + k); return v === 'ps.st.' + k ? k : v; };
  const stepKeys = (p) => { const done = (p.state && p.state.done) || {}; return Object.keys(done).filter((k) => k !== 'sow' && isoOk(done[k])).sort((a, b) => { const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (done[a] < done[b] ? -1 : 1); }); };

  // ------------------------------------------------------------------ wijzigingen als lijstje (veld, was, wordt)
  const cur = (p, k) => { if (k === 'name') return p.name; if (k === 'method') return p.method; if (k === 'start') return p.startDate; if (k.slice(0, 5) === 'done.') { const v = ((p.state && p.state.done) || {})[k.slice(5)]; return v == null ? null : v; } return undefined; };
  PS.build = function (p, changes, dir) {
    const patch = {}; let state = null;
    changes.forEach((c) => {
      const v = dir === 'to' ? c.to : c.from;
      if (c.k === 'name') patch.name = v; else if (c.k === 'method') patch.method = v; else if (c.k === 'start') patch.startDate = v;
      else if (c.k.slice(0, 5) === 'done.') { state = state || clone(p.state || {}); state.done = state.done || {}; if (v == null) delete state.done[c.k.slice(5)]; else state.done[c.k.slice(5)] = v; }
    });
    if (state) patch.state = state; return patch;
  };
  const findLog = (pid, type, date) => logsOf(pid).filter((l) => l.type === type && l.date === date).pop() || null;
  async function moveLog(p, type, from, to, ops) {   // logregel van datum veranderen: eruit en erin; items met een foto blijven staan
    const lg = findLog(p.$id, type, from); if (!lg || from === to) return 0; if (lg.photoId) return 1;
    const copy = pick(lg); await st().deleteLog(lg); ops.push({ op: 'del', log: copy });
    const made = await st().addLog(Object.assign({ plantId: p.$id }, copy, { date: to })); ops.push({ op: 'add', log: Object.assign({}, copy, { date: to }), id: made && made.$id }); return 0;
  }

  // ------------------------------------------------------------------ ongedaan maken
  PS.undoList = (pid) => lget(kU(), []).filter((x) => !pid || x.plantId === pid);
  PS.lastUndo = (pid) => PS.undoList(pid)[0] || null;
  const pushUndo = (e) => { const l = lget(kU(), []); l.unshift(e); lset(kU(), l.slice(0, PS.UNDO_MAX)); };
  PS.undo = async function (pid) {
    const e = PS.lastUndo(pid); if (!e) { toast(t('ps.undo.none')); return false; } const p = plant(pid); if (!p) return false;
    const keep = [], skip = []; e.changes.forEach((c) => { const now = cur(p, c.k); (JSON.stringify(now == null ? null : now) === JSON.stringify(c.to == null ? null : c.to) ? keep : skip).push(c); });
    try {
      if (keep.length) await st().savePlant(p, PS.build(p, keep, 'from'));
      const q = plant(pid) || p;
      for (const o of (e.ops || []).slice().reverse()) {
        if (o.op === 'add') { const lg = (o.id && ((st().logs || []).find((l) => l.$id === o.id))) || findLog(pid, o.log.type, o.log.date); if (lg) await st().deleteLog(lg); }
        else if (o.op === 'del') await st().addLog(Object.assign({ plantId: q.$id }, o.log));
      }
    } catch (err) { toast(t('ps.err.save'), 'warn'); return false; }
    lset(kU(), lget(kU(), []).filter((x) => x.id !== e.id)); toast(skip.length ? t('ps.undone.skip', { n: skip.length }) : t('ps.undone')); after(); return true;
  };

  // ------------------------------------------------------------------ prullenbak
  const purge = (l) => { const lim = Date.now() - PS.TRASH_DAYS * 864e5; return l.filter((x) => x && new Date(x.at).getTime() > lim).slice(0, PS.TRASH_MAX); };
  PS.trash = () => { const l = lget(kT(), []); const k = purge(l); if (k.length !== l.length) lset(kT(), k); return k; };
  PS.putTrash = (p, logs) => { const l = PS.trash(); l.unshift({ id: 'tr' + Math.random().toString(36).slice(2, 9), at: new Date().toISOString(), plant: { name: p.name, cropId: p.cropId, startDate: p.startDate, method: p.method, state: clone(p.state || {}) }, logs: logs.slice(0, 300).map(pick) }); return lset(kT(), l.slice(0, PS.TRASH_MAX)); };
  PS.restore = async function (id) {
    const l = PS.trash(); const e = l.find((x) => x.id === id); if (!e) return false;
    try {
      const np = await st().addPlant(clone(e.plant)); if (!np || !np.$id) throw new Error('geen plant terug');
      for (const lg of e.logs) await st().addLog(Object.assign({ plantId: np.$id }, lg));
      lset(kT(), l.filter((x) => x.id !== id)); toast(t('ps.trash.restored', { name: e.plant.name })); after(); return np;
    } catch (err) { toast(t('ps.trash.fail'), 'warn'); return false; }
  };
  const origDelete = MV.act && MV.act.deletePlant;
  if (typeof origDelete === 'function' && !origDelete.__ps) {
    const wrapped = async function (el) {
      const id = el && el.dataset && el.dataset.plant; const p = id && plant(id); const logs = p ? logsOf(id).map((l) => Object.assign({}, l)) : [];
      const r = await origDelete.apply(this, arguments);
      try { if (p && !plant(id)) { PS.putTrash(p, logs); toast(t('ps.trash.saved', { name: p.name })); } } catch (e) { /* de prullenbak mag het verwijderen nooit breken */ }
      return r;
    };
    wrapped.__ps = true; MV.act.deletePlant = wrapped;
  }

  // ------------------------------------------------------------------ het blad Instellingen
  const err = (m) => { const b = document.getElementById('ps-err'); if (!b) return toast(m, 'warn'); b.hidden = false; const p2 = b.querySelector('p'); if (p2) p2.textContent = m; b.scrollIntoView && b.scrollIntoView({ block: 'nearest' }); };
  PS.methods = (p) => { const c = cropOf(p); let ms = ['indoor', 'direct']; try { if (c && MV.engine && MV.engine.methodsFor) { const m = MV.engine.methodsFor(c); if (Array.isArray(m) && m.length) ms = m; } } catch (e) { /* ignore */ } if (!ms.includes(p.method)) ms = ms.concat(p.method); return ms; };
  const bodyHtml = (p) => {
    const T = today(); const done = (p.state && p.state.done) || {}; const keys = stepKeys(p); const fin = !!(p.state && p.state.finished); const u = PS.lastUndo(p.$id); const tn = PS.trash().length; const ms = PS.methods(p);
    const opt = (m) => `<label class="ps-opt"><input type="radio" name="method" value="${E(m)}" ${p.method === m ? 'checked' : ''}><span><b>${E(t('ps.m.' + m))}</b></span></label>`;
    const stepRow = (k) => `<label>${E(stepLabel(k))}<input type="date" name="step_${E(k)}" value="${E(done[k])}" min="${E(p.startDate)}" max="${E(T)}" data-step="${E(k)}"></label>`;
    const row = (act, lab, sub, cls) => `<button type="button" class="row link-row ${cls || ''}" data-act="${act}" data-plant="${E(p.$id)}"><span class="row-main"><b>${E(lab)}</b>${sub ? `<small class="muted">${E(sub)}</small>` : ''}</span></button>`;
    return `<form id="ps-form" class="form ps-form" data-form="psSave" data-plant="${E(p.$id)}" novalidate><p class="muted">${E(t('ps.intro'))}</p>`
      + `<label>${E(t('ps.name'))}<input name="name" maxlength="40" value="${E(p.name)}" autocomplete="off"></label>`
      + `<div class="ps-mgroup"><span class="ps-ml" id="ps-ml">${E(t('ps.method'))}</span><div class="ps-methods" role="radiogroup" aria-labelledby="ps-ml">${ms.map(opt).join('')}</div><small class="muted">${E(t('ps.method.warn'))}</small></div>`
      + `<label>${E(t('ps.start'))}<input type="date" name="start" value="${E(p.startDate)}"><small class="muted">${E(t('ps.start.hint'))}</small></label>`
      + `<h3 class="cl-h">${E(t('ps.steps'))}</h3>${keys.length ? keys.map(stepRow).join('') + `<small class="muted">${E(t('ps.photo.keep'))}</small>` : `<p class="muted">${E(t('ps.steps.none'))}</p>`}`
      + `<div class="note ps-err" id="ps-err" role="alert" hidden><p></p></div></form>`
      + `<h3 class="cl-h">${E(t('ps.actions'))}</h3><div class="group">${row(fin ? 'psReopen' : 'psFinish', t(fin ? 'ps.reopen' : 'ps.finish'))}${row('psDelete', t('ps.delete'), t('ps.delete.hint'), 'ps-danger')}</div>`
      + `<h3 class="cl-h">${E(t('ps.restore'))}</h3><div class="group">${row('psUndo', t('ps.undo'), u ? t('ps.undo.sub', { when: fmtAt(u.at) }) : t('ps.undo.none'), u ? '' : 'ps-off')}${row('psTrash', t('ps.trash', { n: tn }))}</div>`;
  };
  PS.open = function (id) {
    const p = plant(id || idOfHash()); if (!p) return; MV.ui.modal({ title: t('ps.title', { name: p.name }), cls: 'plz-sheet ps-sheet', body: bodyHtml(p), foot: `<button class="btn tonal" data-act="closeModal">${E(t('common.close'))}</button><button class="btn" type="submit" form="ps-form" data-ext="pssave">${E(t('ps.save'))}</button>` });
  };
  MV.act.psOpen = (el) => PS.open(el.dataset.plant);
  MV.act.psFinish = (el) => { MV.ui.closeModal(); return MV.act.finishPlant && MV.act.finishPlant({ dataset: { plant: el.dataset.plant } }); };
  MV.act.psReopen = (el) => { MV.ui.closeModal(); return MV.act.reopenPlant && MV.act.reopenPlant({ dataset: { plant: el.dataset.plant } }); };
  MV.act.psDelete = (el) => { MV.ui.closeModal(); return MV.act.deletePlant && MV.act.deletePlant({ dataset: { plant: el.dataset.plant } }); };
  MV.act.psUndo = async (el) => { const ok = await PS.undo(el.dataset.plant); if (ok) { MV.ui.closeModal(); } };
  MV.act.psTrash = () => PS.openTrash();
  MV.form.psSave = async (f) => {
    const id = f.dataset.plant; const p = plant(id); if (!p) return MV.ui.closeModal(); const fd = new FormData(f); const T = today(); const btn = document.querySelector('[data-ext=pssave]');
    const name = String(fd.get('name') || '').trim(); if (!name) return err(t('ps.err.name'));
    const method = String(fd.get('method') || p.method); const start = String(fd.get('start') || ''); if (!isoOk(start)) return err(t('ps.err.start.bad'));
    const newDone = {}; const keys = stepKeys(p); const was = (p.state && p.state.done) || {};
    for (const k of keys) {
      const v = String(fd.get('step_' + k) || ''); if (!isoOk(v) || v > T) return err(t('ps.err.step', { step: stepLabel(k) }));
      if (v < start) return err(v === was[k] ? t('ps.err.start', { d: fmtD(v) }) : t('ps.err.step', { step: stepLabel(k) }));   // de start werd voorbij een bestaande stap gezet, of de stap zelf werd voor de start gezet
      newDone[k] = v;
    }
    const changes = []; if (name !== p.name) changes.push({ k: 'name', from: p.name, to: name }); if (method !== p.method) changes.push({ k: 'method', from: p.method, to: method });
    const oldSow = ((p.state && p.state.done) || {}).sow; const newSow = start <= T ? start : null;
    if (start !== p.startDate) { changes.push({ k: 'start', from: p.startDate, to: start }); if ((oldSow == null ? null : oldSow) !== newSow) changes.push({ k: 'done.sow', from: oldSow == null ? null : oldSow, to: newSow }); }
    keys.forEach((k) => { if (newDone[k] !== ((p.state && p.state.done) || {})[k]) changes.push({ k: 'done.' + k, from: p.state.done[k], to: newDone[k] }); });
    if (!changes.length) { MV.ui.closeModal(); return toast(t('ps.nochange')); }
    if (btn) btn.disabled = true; const ops = []; const entry = { id: 'u' + Math.random().toString(36).slice(2, 9), at: new Date().toISOString(), plantId: id, name: p.name, changes, ops };
    const hidden = document.getElementById('ps-err'); if (hidden) hidden.hidden = true;
    try { await st().savePlant(p, PS.build(p, changes, 'to')); }
    catch (e) { if (btn) btn.disabled = false; return err(t('ps.err.save')); }
    const q = plant(id) || p; const want = PS.build(p, changes, 'to');
    if ((want.startDate && q.startDate !== want.startDate) || (want.name && q.name !== want.name) || (want.method && q.method !== want.method)) {   // de opslag nam het niet over: terugzetten
      try { await st().savePlant(q, PS.build(q, changes, 'from')); } catch (e) { /* ignore */ } if (btn) btn.disabled = false; return err(t('ps.err.save'));
    }
    try {
      const ch = (k) => changes.find((c) => c.k === k);
      if (ch('start')) await moveLog(q, 'sow', ch('start').from, ch('start').to, ops);
      for (const k of keys) { const c = ch('done.' + k); if (c) await moveLog(q, k, c.from, c.to, ops); }
    } catch (e) {   // logboek mislukte halverwege: alles terugdraaien
      try { await st().savePlant(plant(id) || q, PS.build(plant(id) || q, changes, 'from')); for (const o of ops.slice().reverse()) { if (o.op === 'add') { const lg = (o.id && (st().logs || []).find((l) => l.$id === o.id)) || findLog(id, o.log.type, o.log.date); if (lg) await st().deleteLog(lg); } else await st().addLog(Object.assign({ plantId: id }, o.log)); } } catch (e2) { /* ignore */ }
      if (btn) btn.disabled = false; return err(t('ps.err.partial'));
    }
    pushUndo(entry); MV.ui.closeModal(); toast(t('ps.saved')); after();
  };

  // ------------------------------------------------------------------ prullenbak-scherm
  PS.openTrash = function () {
    const l = PS.trash(); const cn = (cid) => cname(st() && st().crop ? st().crop(cid) : null, cid);
    const row = (x) => `<div class="ps-tr"><div class="ps-tr-main"><b>${E(x.plant.name)}</b><small class="muted">${E(t('ps.trash.meta', { crop: cn(x.plant.cropId), when: fmtAt(x.at), n: x.logs.length }))}</small></div><div class="ps-tr-acts"><button type="button" class="btn sm" data-act="psTrashRestore" data-id="${E(x.id)}">${E(t('ps.restore'))}</button><button type="button" class="btn plain sm ps-danger" data-act="psTrashWipe" data-id="${E(x.id)}">${E(t('ps.trash.wipe'))}</button></div></div>`;
    MV.ui.modal({ title: t('ps.trash.title'), cls: 'plz-sheet ps-sheet', body: `<p class="muted">${E(t('ps.trash.intro'))}</p>${l.length ? `<div class="ps-trl">${l.map(row).join('')}</div>` : `<p class="muted">${E(t('ps.trash.empty'))}</p>`}`, foot: `<button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
  };
  MV.act.psTrashRestore = async (el) => { const np = await PS.restore(el.dataset.id); if (np) { MV.ui.closeModal(); location.hash = '#/plant/' + np.$id; } else if (document.getElementById('modal')) PS.openTrash(); };
  MV.act.psTrashWipe = async (el) => { if (!(await confirmDlg(t('ps.trash.wipe.ask'), { danger: true, ok: t('ps.trash.wipe') }))) return; lset(kT(), PS.trash().filter((x) => x.id !== el.dataset.id)); PS.openTrash(); };

  // ------------------------------------------------------------------ in de pagina: knop op de plantpagina, link in Mijn tuin
  let raf = 0;
  const gearSvg = '<svg class="ps-ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="15" cy="7" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="17" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  PS.run = function () {
    const route = document.body.dataset.route || ''; const page = document.querySelector('#view .page'); if (!page) return;
    if (route === 'plant') {
      const id = idOfHash(); const p = id && plant(id); const old = page.querySelector('[data-ext=psbtn]');
      if (!p) { if (old) old.remove(); return; }
      if (old && old.dataset.plant === id) return; if (old) old.remove();
      const host = page.querySelector('.ph-title') || (page.querySelector('h1') && page.querySelector('h1').parentElement); if (!host) return;
      host.insertAdjacentHTML('beforeend', `<button type="button" class="ps-btn" data-ext="psbtn" data-act="psOpen" data-plant="${E(id)}" aria-label="${E(t('ps.btn.aria', { name: p.name }))}">${gearSvg}<span>${E(t('ps.btn'))}</span></button>`);
    } else if (route === 'garden') {
      const n = PS.trash().length; const old = page.querySelector('[data-ext=pstrash]'); if (!n) { if (old) old.remove(); return; }
      const label = t('ps.garden.trash', { n }); if (old) { if (old.textContent.trim() !== label) old.querySelector('span').textContent = label; return; }
      page.insertAdjacentHTML('beforeend', `<button type="button" class="ps-trashlink" data-ext="pstrash" data-act="psTrash"><span>${E(label)}</span></button>`);
    }
  };
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; try { PS.run(); } catch (e) { console.warn('plantset', e); } }); };
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  window.addEventListener('hashchange', sched); if (MV.onRender) MV.onRender(function () { PS.run(); }); sched();
})();
