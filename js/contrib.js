/* contrib.js - versie 2.8: gebruikers voegen zelf iets toe of melden iets; de beheerder krijgt een bericht en vult de kennisbank aan.
   Wat een gebruiker kan doen:  een ontbrekend gewas melden (en meteen voor zichzelf gebruiken, met een voorlopig schema van een verwant gewas),
   een ras, een bron/link of een correctie melden. Eigen gewassen/rassen staan in de accountvoorkeuren van de gebruiker (prefs.userCrops / prefs.userVars).
   Hoe het bij de beheerder komt: via MV.store.logQuery (hetzelfde kanaal als de plantherkenning), categorie "suggest". Lukt versturen niet, dan wordt het bewaard en later opnieuw geprobeerd.
   Privacy/veiligheid: geen naam of e-mailadres toegevoegd door de app; invoer wordt begrensd en schoongemaakt; alleen https-links; maximaal 5 meldingen per dag per apparaat; alles wat de beheerder ziet wordt als tekst getoond (nooit als HTML). */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = (n, s) => (MV.icon ? MV.icon(n, s) : ''); const st = () => MV.store; const P = () => MV.prefs;
  const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const CT = MV.contrib = { MAX_PER_DAY: 5, KINDS: ['crop', 'variety', 'source', 'fix'] };
  const LS = { log: 'mv.contrib.log', queue: 'mv.contrib.queue', done: 'mv.contrib.done', seen: 'mv.contrib.seen' };
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* vol */ } };
  const isAdmin = () => { const S = st(); return !!(S && (S.isAdmin || (S.user && (S.user.labels || []).includes('admin')))); };
  const uid = (n) => Math.random().toString(36).slice(2, 2 + (n || 6));

  // ------------------------------------------------------------------ invoer schoonmaken
  const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  CT.clean = clean;
  CT.validUrl = (u) => { u = String(u || '').trim(); if (!u) return ''; if (u.length > 200 || !/^https:\/\/[^\s/$.?#][^\s]*$/i.test(u)) return null; try { const x = new URL(u); return x.protocol === 'https:' && x.hostname.indexOf('.') > 0 ? x.href.slice(0, 200) : null; } catch (e) { return null; } };
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'gewas';

  // ------------------------------------------------------------------ limiet: 5 per dag per apparaat, geen dubbelen
  const today = () => (U.today ? U.today() : new Date().toISOString().slice(0, 10));
  CT.countToday = () => jget(LS.log, []).filter((x) => x.d === today()).length;
  CT.canSend = (sig) => CT.countToday() < CT.MAX_PER_DAY && !jget(LS.log, []).some((x) => x.sig === sig && x.d === today());
  const logSend = (sig) => { const l = jget(LS.log, []).filter((x) => x.d === today()); l.push({ d: today(), sig }); jset(LS.log, l.slice(-20)); };

  // ------------------------------------------------------------------ versturen (logQuery) met wachtrij
  function payload(r) { return { plantId: '', cropId: r.crop || '', phase: '', question: ('suggest:' + r.kind + ' ' + r.name).slice(0, 500), category: 'suggest', severity: 'low', diagnosis: (r.kind + ': ' + r.name).slice(0, 200), result: r }; }
  CT.transport = async function (r) { const S = st(); if (!S || typeof S.logQuery !== 'function') throw new Error('geen kanaal'); await S.logQuery(payload(r)); return true; };
  CT.flush = async function () {
    const q = jget(LS.queue, []); if (!q.length) return 0; const left = []; let n = 0;
    for (const r of q) { try { await CT.transport(r); n++; } catch (e) { left.push(r); } }
    jset(LS.queue, left); markSent(q.filter((r) => !left.includes(r))); return n;
  };
  const mine = () => { const p = P(); return p && p.ready && p.ready() ? (p.get('contribs', []) || []) : jget('mv.contribs.local', []); };
  const saveMine = async (list) => { const p = P(); list = list.slice(-30); if (p && p.save && p.ready && p.ready()) await p.save({ contribs: list }); else jset('mv.contribs.local', list); };
  async function markSent(rs) { if (!rs.length) return; const ids = new Set(rs.map((r) => r.id)); const l = mine().map((x) => (ids.has(x.id) ? Object.assign({}, x, { sent: 1 }) : x)); await saveMine(l); }

  CT.submit = async function (raw) {
    const r = { id: uid(8), kind: CT.KINDS.includes(raw.kind) ? raw.kind : 'fix', name: clean(raw.name, 60), crop: clean(raw.crop, 40), tpl: clean(raw.tpl, 40), url: '', note: clean(raw.note, 300), lang: lang(), v: (MV.VERSION && MV.VERSION.v) || '', at: new Date().toISOString() };
    const out = { ok: false, err: '' };
    if (r.name.length < 2) { out.err = 'name'; return out; }
    const u = CT.validUrl(raw.url); if (u === null) { out.err = 'url'; return out; } r.url = u;
    const sig = r.kind + '|' + r.name.toLowerCase() + '|' + r.crop; if (!CT.canSend(sig)) { out.err = 'limit'; return out; }
    logSend(sig); let sent = false; try { sent = await CT.transport(r); } catch (e) { const q = jget(LS.queue, []); q.push(r); jset(LS.queue, q.slice(-20)); }
    await saveMine(mine().concat([{ id: r.id, kind: r.kind, name: r.name, crop: r.crop, at: r.at, sent: sent ? 1 : 0 }]));
    // meteen voor eigen gebruik
    if (r.kind === 'crop' && r.tpl) out.userCrop = await CT.addUserCrop(r.name, r.tpl);
    if (r.kind === 'variety' && r.crop) await CT.addUserVariety(r.crop, r.name);
    out.ok = true; out.sent = sent; out.id = r.id; return out;
  };
  CT.addUserCrop = async function (name, tpl) {
    const p = P(); if (!p || !p.save || !p.ready || !p.ready()) return null; const list = (p.get('userCrops', []) || []).slice(); if (list.length >= 10) return null;
    const id = 'user-' + slug(name) + '-' + uid(3); list.push({ id, name: clean(name, 60), tpl }); await p.save({ userCrops: list });
    if (MV.extra && MV.extra.injectUser) MV.extra.injectUser(); return { id, name, tpl };
  };
  CT.addUserVariety = async function (crop, name) {
    const p = P(); if (!p || !p.save || !p.ready || !p.ready()) return null; const list = (p.get('userVars', []) || []).slice(); if (list.length >= 30 || list.some((v) => v.crop === crop && v.name.toLowerCase() === name.toLowerCase())) return null;
    const id = 'uv-' + slug(name) + '-' + uid(3); list.push({ id, crop, name: clean(name, 60) }); await p.save({ userVars: list }); return { id, crop, name };
  };

  // ------------------------------------------------------------------ formulier voor de gebruiker
  const cropOpts = (sel) => ((st() && st().crops) || []).filter((c) => c.enabled !== false && !c.user).sort((a, b) => (a.sort || 0) - (b.sort || 0)).map((c) => `<option value="${E(c.id)}" ${sel === c.id ? 'selected' : ''}>${E(c.name && (c.name[lang()] || c.name.en || c.name.nl) || c.id)}</option>`).join('');
  MV.act.suggest = function (el) {
    const kind = CT.KINDS.includes(el && el.dataset && el.dataset.kind) ? el.dataset.kind : 'crop'; const crop = (el && el.dataset && el.dataset.crop) || '';
    MV.ui.modal({ title: t('ct.title'), cls: 'ct-sheet', body: `<form data-form="ctSend" class="form" novalidate><p class="muted">${E(t('ct.intro'))}</p>
      <label>${E(t('ct.kind'))}<select name="kind" data-change="ctKind">${CT.KINDS.map((k) => `<option value="${k}" ${k === kind ? 'selected' : ''}>${E(t('ct.k.' + k))}</option>`).join('')}</select></label>
      <label>${E(t('ct.name'))}<input name="name" maxlength="60" autocomplete="off" required></label>
      <label data-ct="crop">${E(t('ct.cropOf'))}<select name="crop"><option value="">–</option>${cropOpts(crop)}</select></label>
      <label data-ct="tpl">${E(t('ct.template'))}<select name="tpl"><option value="">–</option>${cropOpts('')}</select></label>
      <label data-ct="url">${E(t('ct.url'))}<input name="url" type="url" inputmode="url" maxlength="200" placeholder="https://" autocomplete="off"></label>
      <label>${E(t('ct.note'))}<textarea name="note" rows="3" maxlength="300"></textarea></label>
      <p class="muted small">${E(t('ct.privacy'))}</p><div class="note high" id="ct-err" style="display:none"></div>
      <button class="btn block lg" type="submit">${E(t('ct.send'))}</button><button type="button" class="btn plain sm" data-act="ctMine">${E(t('ct.mine'))}</button></form>` });
    MV.chg.ctKind(document.querySelector('#modal select[name=kind]'));
  };
  MV.chg.ctKind = function (el) {
    if (!el) return; const k = el.value; const show = (n, on) => { const x = document.querySelector(`#modal [data-ct=${n}]`); if (x) x.style.display = on ? '' : 'none'; };
    show('crop', k !== 'crop'); show('tpl', k === 'crop'); show('url', k === 'source' || k === 'crop' || k === 'variety');
  };
  MV.form.ctSend = async function (f) {
    const fd = new FormData(f); const err = document.getElementById('ct-err'); const show = (m) => { if (err) { err.style.display = ''; err.textContent = m; } };
    const out = await CT.submit({ kind: fd.get('kind'), name: fd.get('name'), crop: fd.get('crop'), tpl: fd.get('tpl'), url: fd.get('url'), note: fd.get('note') });
    if (!out.ok) { show(out.err === 'url' ? t('ct.err.url') : out.err === 'limit' ? t('ct.err.limit') : t('ct.err.name')); return; }
    MV.ui.closeModal(); MV.ui.toast(out.sent ? t('ct.sent') : t('ct.queued')); if (out.userCrop) MV.ui.toast(t('ct.useNow', { name: out.userCrop.name, tpl: (MV.helpers && MV.helpers.cname && st().crop(f.tpl.value) ? MV.helpers.cname(st().crop(f.tpl.value)) : f.tpl.value) }));
    MV.render({ keepScroll: true });
  };
  MV.act.ctMine = function () {
    const l = mine().slice().reverse();
    MV.ui.modal({ title: t('ct.mine'), body: `<p class="muted">${E(t('ct.mineSub'))}</p>${l.length ? `<div class="group">${l.map((x) => `<div class="row"><span class="row-main"><b>${E(x.name)}</b><small class="muted">${E(t('ct.k.' + x.kind))}</small></span><span class="chip ${x.sent ? '' : 'warn'}">${E(t(x.sent ? 'ct.st.sent' : 'ct.st.queued'))}</span></div>`).join('')}</div>` : `<p class="muted">${E(t('ct.mineEmpty'))}</p>`}`, foot: `<button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
  };

  // ------------------------------------------------------------------ beheerder: lezen, tonen, verwerken
  CT.readers = [() => st().listQueries && st().listQueries(), () => st().loadQueries && st().loadQueries(), () => st().allQueries && st().allQueries(), () => st().backend && st().backend.listQueries && st().backend.listQueries(), () => st().queries];
  CT.setReader = (fn) => { CT.readers.unshift(fn); };
  const norm = (row) => {
    let r = row && (row.result || (row.data && row.data.result)); if (typeof r === 'string') { try { r = JSON.parse(r); } catch (e) { r = null; } }
    const cat = row && (row.category || (row.data && row.data.category)); if (!r || typeof r !== 'object' || !(cat === 'suggest' || r.kind)) return null; if (!CT.KINDS.includes(r.kind)) return null;
    return { key: String(row.$id || r.id), id: String(r.id || row.$id), kind: r.kind, name: clean(r.name, 60), crop: clean(r.crop, 40), tpl: clean(r.tpl, 40), url: CT.validUrl(r.url) || '', note: clean(r.note, 300), lang: clean(r.lang, 5), v: clean(r.v, 12), at: r.at || row.$createdAt || '' };
  };
  CT.fetchAll = async function () {
    let rows = null; for (const rd of CT.readers) { try { const v = await rd(); if (Array.isArray(v)) { rows = v; break; } if (v && Array.isArray(v.documents || v.rows)) { rows = v.documents || v.rows; break; } } catch (e) { /* volgende */ } }
    if (!rows) return null; const seen = new Set(); return rows.map(norm).filter((x) => x && !seen.has(x.key) && seen.add(x.key)).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  };
  CT.doneSet = () => new Set(jget(LS.done, []));
  CT.state = { items: null, failed: false, loading: false, at: 0 };
  CT.refresh = async function (force) {
    if (!isAdmin() || CT.state.loading) return; if (!force && Date.now() - CT.state.at < 10 * 60 * 1000 && CT.state.items) return;
    CT.state.loading = true; try { await CT.flush(); const items = await CT.fetchAll(); CT.state.failed = items == null; CT.state.items = items || []; CT.state.at = Date.now(); } finally { CT.state.loading = false; }
    const open = CT.state.items.filter((x) => !CT.doneSet().has(x.key)); const lastSeen = +localStorage.getItem(LS.seen) || 0;
    if (open.length && open.length !== lastSeen && !CT.state.toasted) { CT.state.toasted = true; try { localStorage.setItem(LS.seen, String(open.length)); } catch (e) { /* ignore */ } MV.ui.toast(t('ct.a.toast', { n: open.length })); }
    MV.render({ keepScroll: true });
  };
  const text = (x) => [`${t('ct.k.' + x.kind)}: ${x.name}`, x.crop ? `${t('ct.cropOf')} ${x.crop}` : '', x.tpl ? `${t('ct.template')}: ${x.tpl}` : '', x.url ? x.url : '', x.note || ''].filter(Boolean).join('\n');
  const item = (x) => `<div class="ct-item ${CT.doneSet().has(x.key) ? 'done' : ''}" data-key="${E(x.key)}"><div class="ct-h"><span class="chip">${E(t('ct.k.' + x.kind))}</span><b>${E(x.name)}</b><small class="muted">${E(String(x.at).slice(0, 10))}</small></div>
    ${x.crop || x.tpl ? `<small class="muted">${E([x.crop, x.tpl && t('ct.template') + ': ' + x.tpl].filter(Boolean).join(' · '))}</small>` : ''}${x.url ? `<a class="ct-url" href="${E(x.url)}" target="_blank" rel="noopener noreferrer nofollow">${E(x.url)}</a>` : ''}${x.note ? `<p class="ct-note">${E(x.note)}</p>` : ''}
    <div class="btn-row"><button class="btn tonal sm" data-act="ctCopy" data-key="${E(x.key)}">${E(t('ct.a.copy'))}</button>${x.kind === 'crop' ? `<button class="btn tonal sm" data-act="ctCreate" data-key="${E(x.key)}">${E(t('ct.a.add'))}</button>` : ''}<button class="btn plain sm" data-act="ctDone" data-key="${E(x.key)}">${E(t(CT.doneSet().has(x.key) ? 'ct.a.done' : 'ct.a.mark'))}</button></div></div>`;
  CT.adminHtml = function () {
    const st_ = CT.state; const items = st_.items || []; const open = items.filter((x) => !CT.doneSet().has(x.key));
    return `<section class="card" data-ext="ctadmin"><div class="sec-head"><h2>${ic('info', 18)} ${E(t('ct.a.title'))}</h2>${open.length ? `<span class="chip warn">${E(t('ct.a.new', { n: open.length }))}</span>` : ''}</div><p class="muted small">${E(t('ct.a.sub'))}</p>
      ${st_.failed ? `<div class="note mid">${ic('alert', 18)}<p>${E(t('ct.a.fail'))}</p></div>` : ''}${st_.loading && !items.length ? `<p class="muted">…</p>` : ''}
      ${!st_.failed && st_.items && !items.length ? `<p class="muted">${E(t('ct.a.none'))}</p>` : ''}<div class="ct-list">${items.slice(0, 30).map(item).join('')}</div>
      <div class="btn-row"><button class="btn tonal sm" data-act="ctRefresh">${E(t('ct.a.retry'))}</button></div></section>`;
  };
  MV.act.ctRefresh = () => CT.refresh(true);
  const byKey = (k) => (CT.state.items || []).find((x) => x.key === k);
  MV.act.ctCopy = async (el) => { const x = byKey(el.dataset.key); if (!x) return; try { await navigator.clipboard.writeText(text(x)); MV.ui.toast(t('ct.a.copied')); } catch (e) { MV.ui.toast(text(x)); } };
  MV.act.ctDone = (el) => { const s = CT.doneSet(); if (s.has(el.dataset.key)) s.delete(el.dataset.key); else s.add(el.dataset.key); jset(LS.done, Array.from(s).slice(-300)); MV.render({ keepScroll: true }); };
  MV.act.ctCreate = async (el) => {
    const x = byKey(el.dataset.key); if (!x) return; const fn = MV.extra && MV.extra.saver && MV.extra.saver(); const tplId = ((st().crops || []).find((c) => c.id === x.tpl || (c.name && Object.values(c.name).some((n) => String(n).toLowerCase() === String(x.tpl).toLowerCase()))) || {}).id;
    if (!fn) { MV.ui.toast(t('ct.a.noSave'), 'warn'); try { await navigator.clipboard.writeText(text(x)); } catch (e) { /* ignore */ } return; }
    const c = MV.extra.build({ id: slug(x.name), species: slug(x.name), donor: [tplId, 'sla', 'radijs'], names: [x.name, x.name, x.name, x.name, x.name], sort: 950 }); delete c.extra; delete c.user;
    try { await fn(c); MV.ui.toast(t('ct.a.added', { name: x.name })); const s = CT.doneSet(); s.add(x.key); jset(LS.done, Array.from(s)); try { await st().loadPublic(); } catch (e) { /* ignore */ } } catch (e) { console.warn('ctCreate', e); MV.ui.toast(t('ct.a.noSave'), 'warn'); }
    MV.render({ keepScroll: true });
  };

  // ------------------------------------------------------------------ in de app tekenen
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  MV.onRender(function () {
    const route = document.body.dataset.route || ''; const page = document.querySelector('#view .page');
    if (st() && st().user) CT.flush();
    if (route === 'settings' && page && !page.querySelector('[data-ext=ctbtn]')) {
      const anchor = page.querySelector('[data-ext=srcbtn]') || page.querySelector('[data-ext=ver]');
      const html = `<section class="sec" data-ext="ctbtn"><div class="group"><button class="row link-row" type="button" data-act="suggest"><span class="row-ic">${ic('plus', 18)}</span><div class="row-main"><b>${E(t('ct.title'))}</b><small class="muted">${E(t('ct.link'))}</small></div>${ic('chevron-r', 16)}</button></div></section>`;
      if (anchor) anchor.insertAdjacentHTML('afterend', html); else page.insertAdjacentHTML('beforeend', html);
    }
    if (route === 'start' && page && !page.querySelector('[data-ext=ctlink]')) { const row = page.querySelector('.title-row'); if (row) row.insertAdjacentHTML('afterend', `<button type="button" class="btn plain sm ct-link" data-ext="ctlink" data-act="suggest" data-kind="crop">${E(t('ct.link'))}</button>`); }
    if (route === 'admin' && isAdmin() && page && !page.querySelector('[data-ext=ctadmin]')) {
      page.insertAdjacentHTML('afterbegin', CT.adminHtml()); if (!CT.state.loading && (!CT.state.items || Date.now() - CT.state.at > 60 * 1000)) CT.refresh(true);   // elke keer dat Beheer opent, hoogstens elke minuut opnieuw lezen
    }
  });
  // beheerder: bij het opstarten even kijken of er nieuwe verzoeken zijn (hoogstens elke 10 minuten)
  setTimeout(() => { if (isAdmin()) CT.refresh(false); }, 6000); document.addEventListener('visibilitychange', () => { if (!document.hidden && isAdmin()) CT.refresh(false); });
})();
