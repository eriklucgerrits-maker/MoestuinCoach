/* kennis.js - versie 2.9.3: "Kennis aanvullen" voor gewassen in de database + een paar reparaties in Beheer.
   1) AUDIT (Beheer): leest de gewassen zoals ze in je app staan en meldt per gewas welke kennis ontbreekt:
      tekstvelden (intro, tip, oogsttip + elk ander tekstveld dat bij minstens 30% van de gewassen is ingevuld, in NL en EN), kiemdagen, dagen tot oogst,
      zaai-/plantmaanden, oogstmaanden, plagen en plantafstand (laatste vier alleen als de meeste gewassen ze hebben).
   2) AANVULLEN: lege velden "tip" en "oogsttip" worden aangevuld met feiten uit de bronnen van js/sources.js (kiemdagen, kiemtemperatuur, zaaidiepte, plantafstand,
      oogstmaanden, dagen tot oogst), met de tekst "Uit de bronnen (n): …". Alleen wat er in de bronnen staat; niets verzonnen. Een veld dat al tekst heeft, wordt nooit aangeraakt;
      DE/FR/ES worden alleen gevuld als NL én EN allebei leeg waren. Het gebeurt in het geheugen van de app: er wordt NIETS naar de database geschreven.
   3) BEHEER: de kaart "Verzoeken van gebruikers" (js/contrib.js) stond boven de titel; hij staat nu onder de tabbladen. Als hij zijn gegevens niet kan lezen, probeert dit bestand
      de store-functies die op statistieken of logboeken lijken (alleen lezen), en toont de gevonden namen als diagnose.
   Zonder js/sources.js vult dit niets aan (de audit werkt wel). Uitzetten: localStorage mv.kennis.off = 1 (knop in de kaart). */
(function () {
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const ic = (n, s) => (MV.icon ? MV.icon(n, s) : ''); const st = () => MV.store; const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const LANGS = ['nl', 'en', 'de', 'fr', 'es']; const TEXT_BASE = ['intro', 'tip', 'harvest_tip'];
  const K = MV.kennis = { version: '2.9.3', filled: {}, fillRuns: 0 };
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  K.enabled = () => lsGet('mv.kennis.off') !== '1';
  const isAdmin = () => { const S = st(); return !!(S && (S.isAdmin || (S.user && (S.user.labels || []).includes('admin')))); };
  const crops = () => ((st() && st().crops) || []).filter((c) => c && c.enabled !== false && !c.user);
  const cn = (c) => (c.name && (c.name[lang()] || c.name.en || c.name.nl)) || c.id;
  const isText = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && LANGS.some((l) => l in v);
  const has = (s) => typeof s === 'string' && s.trim().length > 0;
  const emptyObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0;

  // ------------------------------------------------------------------ teksten in een bepaalde taal (los van de gekozen taal van de app)
  const TT = (l, key, p) => { const D = MV.i18n.DEF || {}; const s = (D[l] && D[l][key]) || (D.en && D.en[key]) || (D.nl && D.nl[key]) || key; return p ? s.replace(/\{(\w+)\}/g, (m, x) => (p[x] != null ? p[x] : m)) : s; };
  const num = (l, n) => (l === 'en' ? String(n) : String(n).replace('.', ','));
  const rg = (l, a) => { const lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); return lo === hi ? num(l, lo) : num(l, lo) + '–' + num(l, hi); };
  const mname = (l, m) => { try { return new Intl.DateTimeFormat(l, { month: 'long' }).format(new Date(2027, m - 1, 15)); } catch (e) { return String(m); } };
  const isPair = (a) => Array.isArray(a) && typeof a[0] === 'number'; const ranges = (m) => (m == null ? [] : isPair(m) ? [m] : m);
  const expand = (m) => { const out = new Set(); ranges(m).forEach((r) => { const a = r[0], b = r[1] == null ? r[0] : r[1]; if (a <= b) for (let i = a; i <= b; i++) out.add(i); else { for (let i = a; i <= 12; i++) out.add(i); for (let i = 1; i <= b; i++) out.add(i); } }); return out; };
  const runsText = (l, set) => {
    if (set.size === 12) return TT(l, 'kn.t.allYear'); const out = [];
    for (let m = 1; m <= 12; m++) { const prev = m === 1 ? 12 : m - 1; if (set.has(m) && !set.has(prev)) { let e = m; while (set.has(e === 12 ? 1 : e + 1) && (e === 12 ? 1 : e + 1) !== m) e = e === 12 ? 1 : e + 1; out.push(m === e ? mname(l, m) : mname(l, m) + '–' + mname(l, e)); } }
    return out.join(', ');
  };

  // ------------------------------------------------------------------ feiten uit de bronnen
  K.facts = function (key) {
    const S = MV.sources; const D = S && S.data && S.data[key]; if (!D) return null;
    const f = { d: [], depth: [], topt: [], gap: [], row: [], days: [], months: new Set(), tipSrc: new Set(), harSrc: new Set() };
    const push = (arr, v) => { let n = 0; (Array.isArray(v) ? v : typeof v === 'number' ? [v] : []).forEach((x) => { if (typeof x === 'number' && x > 0) { arr.push(x); n++; } }); return n; };
    ['kiemen', 'zaaien', 'afstand', 'oogst'].forEach((tp) => (D[tp] || []).forEach((e) => {
      const o = e[1] || {}; if (o.q) return; let tip = 0, har = 0;
      if (tp === 'kiemen') { tip += push(f.d, o.d); tip += push(f.depth, o.depth); tip += push(f.topt, o.topt); }
      if (tp === 'zaaien') tip += push(f.depth, o.depth);
      if (tp === 'afstand') { tip += push(f.gap, o.gap); tip += push(f.row, o.row); }
      if (tp === 'oogst') { if (o.harvest) { expand(o.harvest).forEach((m) => f.months.add(m)); har++; } har += push(f.days, o.days); if (Array.isArray(o.weeks)) har += push(f.days, o.weeks.map((w) => w * 7)); }
      if (tip) f.tipSrc.add(e[0]); if (har) f.harSrc.add(e[0]);
    }));
    return f;
  };
  K.derive = function (c) {
    const S = MV.sources; const key = S && S.keyOf && S.keyOf(c.id); if (!key) return null; const f = K.facts(key); if (!f) return null; const out = {};
    const tip = {}, har = {};
    LANGS.forEach((l) => {
      const p = []; if (f.d.length) p.push(TT(l, 'kn.t.germ', { r: rg(l, f.d) })); if (f.topt.length) p.push(TT(l, 'kn.t.topt', { r: rg(l, f.topt) }));
      if (f.depth.length) p.push(TT(l, 'kn.t.depth', { r: rg(l, f.depth) })); if (f.gap.length) p.push(TT(l, 'kn.t.gap', { r: rg(l, f.gap) })); if (f.row.length) p.push(TT(l, 'kn.t.row', { r: rg(l, f.row) }));
      if (p.length) tip[l] = TT(l, 'kn.t.src', { n: f.tipSrc.size }) + ' ' + p.join('; ') + '.';
      const h = []; if (f.months.size) h.push(TT(l, 'kn.t.harvestM', { m: runsText(l, f.months) })); if (f.days.length) h.push(TT(l, 'kn.t.harvestD', { r: rg(l, f.days) }));
      if (h.length) har[l] = TT(l, 'kn.t.src', { n: f.harSrc.size }) + ' ' + h.join('; ') + '.';
    });
    if (Object.keys(tip).length) out.tip = tip; if (Object.keys(har).length) out.harvest_tip = har; return Object.keys(out).length ? out : null;
  };

  // ------------------------------------------------------------------ aanvullen (alleen lege velden, alleen in het geheugen)
  const mark = (id, f, l) => { (K.filled[id] = K.filled[id] || []).push({ f, l }); };
  K.fill = function (list) {
    let n = 0;
    (list || crops()).forEach((c) => {
      const need = ['tip', 'harvest_tip'].some((f) => !(isText(c[f]) && has(c[f].nl) && has(c[f].en))); if (!need) return;
      const d = K.derive(c); if (!d) return;
      ['tip', 'harvest_tip'].forEach((f) => {
        if (!d[f]) return; if (c[f] != null && c[f] !== '' && !isText(c[f]) && !emptyObj(c[f])) return;   // een leeg object telt als leeg; iets anders (bijv. een gewone tekst) laten we met rust
        const cur = isText(c[f]) ? c[f] : {}; const nlE = !has(cur.nl), enE = !has(cur.en); if (!nlE && !enE) return; const both = nlE && enE;
        LANGS.forEach((l) => { const empty = !has(cur[l]); const ok = l === 'nl' || l === 'en' ? empty : both && empty; if (ok && d[f][l]) { cur[l] = d[f][l]; mark(c.id, f, l); n++; } });
        c[f] = cur;
      });
    });
    return n;
  };
  K.run = function () { if (!K.enabled()) return 0; K.fillRuns++; return K.fill(); };

  // ------------------------------------------------------------------ audit
  K.audit = function () {
    const cs = crops(); const n = cs.length; const presence = {}; const min = Math.max(3, Math.ceil(0.3 * n));
    cs.forEach((c) => Object.keys(c).forEach((k) => { if (k === 'name' || k === 'id') return; if (isText(c[k]) && (has(c[k].nl) || has(c[k].en))) presence[k] = (presence[k] || 0) + 1; }));
    const textFields = TEXT_BASE.concat(Object.keys(presence).filter((k) => !TEXT_BASE.includes(k) && presence[k] >= min));
    const prevalent = (pred) => cs.filter(pred).length >= min;
    const hasGerm = prevalent((c) => c.germ_days > 0), hasHD = prevalent((c) => c.harvest_days > 0), hasProb = prevalent((c) => Array.isArray(c.problems) && c.problems.length), hasSp = prevalent((c) => Array.isArray(c.spacing) && c.spacing.length);
    const S = MV.sources; const rows = []; const byField = {}; let miss = 0, fx = 0, ok = 0;
    cs.forEach((c) => {
      const m = []; textFields.forEach((f) => ['nl', 'en'].forEach((l) => { if (!(isText(c[f]) && has(c[f][l]))) m.push({ f, l }); }));
      const sown = (c.sow_indoor || []).length || (c.sow_outdoor || []).length;
      if (hasGerm && sown && !(c.germ_days > 0)) m.push({ f: 'germ_days' }); if (hasHD && !(c.harvest_days > 0)) m.push({ f: 'harvest_days' });
      if (!sown && !(c.transplant || []).length) m.push({ f: 'months' }); if (!(c.harvest || []).length) m.push({ f: 'harvest' });
      if (hasProb && !(Array.isArray(c.problems) && c.problems.length)) m.push({ f: 'problems' }); if (hasSp && !(Array.isArray(c.spacing) && c.spacing.length)) m.push({ f: 'spacing' });
      const filled = K.filled[c.id] || []; const key = S && S.keyOf && S.keyOf(c.id);
      m.forEach((x) => { byField[x.f] = (byField[x.f] || 0) + 1; miss++; }); fx += filled.length; if (!m.length) ok++;
      rows.push({ id: c.id, name: cn(c), missing: m, filled, sourced: !!key });
    });
    return { n, ok, miss, fx, rows, byField, textFields };
  };
  const label = (f) => { const v = t('kn.field.' + f); return v === 'kn.field.' + f ? f : v; };
  const chipsOf = (list) => { const g = {}; list.forEach((x) => { (g[x.f] = g[x.f] || []).push(x.l); }); return Object.keys(g).map((f) => `${label(f)}${g[f].filter(Boolean).length ? ' (' + g[f].filter(Boolean).join(', ') + ')' : ''}`); };
  K.report = function (a) {
    a = a || K.audit(); const L = [`${t('kn.title')} v${(MV.VERSION && MV.VERSION.v) || ''} – ${t('kn.summary', { ok: a.ok, n: a.n, fx: a.fx, miss: a.miss })}`];
    Object.keys(a.byField).forEach((f) => L.push(`  ${label(f)}: ${a.byField[f]}`));
    a.rows.filter((r) => r.missing.length || r.filled.length).forEach((r) => L.push(`- ${r.name} (${r.id})${r.missing.length ? ' · ' + t('kn.missing') + ': ' + chipsOf(r.missing).join(', ') : ''}${r.filled.length ? ' · ' + t('kn.filled') + ': ' + chipsOf(r.filled).join(', ') : ''}${r.sourced ? '' : ' · ' + t('kn.nosrc')}`));
    return L.join('\n');
  };
  K.missingJson = function (a) { a = a || K.audit(); return a.rows.filter((r) => r.missing.length).map((r) => { const c = (st().crops || []).find((x) => x.id === r.id) || {}; return { id: r.id, name: r.name, species: c.species || '', sourced: r.sourced, missing: r.missing.map((m) => (m.l ? m.f + '.' + m.l : m.f)) }; }); };

  // ------------------------------------------------------------------ kaart in Beheer
  const card = () => {
    const a = K.audit(); const todo = a.rows.filter((r) => r.missing.length), done = a.rows.filter((r) => r.filled.length); const on = K.enabled();
    const row = (r) => `<div class="kn-row"><b>${E(r.name)}</b>${r.missing.length ? `<div class="kn-chips">${chipsOf(r.missing).map((x) => `<span class="chip warn">${E(t('kn.missing'))}: ${E(x)}</span>`).join('')}${r.sourced ? '' : `<span class="chip">${E(t('kn.nosrc'))}</span>`}</div>` : ''}${r.filled.length ? `<div class="kn-chips">${chipsOf(r.filled).map((x) => `<span class="chip tint">${E(t('kn.filled'))}: ${E(x)}</span>`).join('')}</div>` : ''}</div>`;
    return `<details class="card kn" data-ext="kennis"><summary><b>${ic('book', 18)} ${E(t('kn.title'))}</b><span class="chip ${a.miss ? 'warn' : 'tint'}">${E(t('kn.badge', { ok: a.ok, n: a.n }))}</span></summary>
      <div class="kn-b"><p class="muted">${E(t('kn.intro'))}</p><p><b>${E(t('kn.summary', { ok: a.ok, n: a.n, fx: a.fx, miss: a.miss }))}</b></p>
      <div class="kn-fields">${Object.keys(a.byField).map((f) => `<span class="chip warn">${E(label(f))}: ${a.byField[f]}</span>`).join('')}</div>${!todo.length ? `<p class="muted">${E(t('kn.none'))}</p>` : ''}
      ${todo.length ? `<details class="kn-list"><summary>${E(t('kn.list', { n: todo.length }))}</summary><div class="kn-rows">${todo.map(row).join('')}</div></details>` : ''}
      ${done.length ? `<details class="kn-list"><summary>${E(t('kn.listFilled', { n: done.length }))}</summary><div class="kn-rows">${done.map(row).join('')}</div></details>` : ''}
      <div class="btn-row"><button type="button" class="btn tonal sm" data-act="knCopy">${E(t('kn.copy'))}</button><button type="button" class="btn tonal sm" data-act="knCopyJson">${E(t('kn.copyJson'))}</button><button type="button" class="btn plain sm" data-act="knToggle">${E(t(on ? 'kn.toggle.on' : 'kn.toggle.off'))}</button></div>
      <p class="muted small">${E(t('kn.note.db'))}</p></div></details>`;
  };
  K.cardHtml = card;
  const clip = async (text, msg) => { try { await navigator.clipboard.writeText(text); MV.ui.toast(msg); } catch (e) { MV.ui.toast(msg + ' ✗', 'warn'); } };
  MV.act = MV.act || {};
  MV.act.knCopy = () => clip(K.report(), t('kn.copied'));
  MV.act.knCopyJson = () => { const j = K.missingJson(); clip(JSON.stringify(j, null, 1), t('kn.copiedJson', { n: j.length })); };
  MV.act.knToggle = () => { try { if (K.enabled()) localStorage.setItem('mv.kennis.off', '1'); else localStorage.removeItem('mv.kennis.off'); } catch (e) { /* ignore */ } location.reload(); };

  // ------------------------------------------------------------------ plaatsing in Beheer: onder de tabbladen, nooit boven de titel
  const findTabs = (page) => Array.prototype.slice.call(page.querySelectorAll('.seg, [role=tablist]')).find((e) => e.querySelectorAll('button, a').length >= 3 && /groenten|crops|vertalingen|translations|gebruikers|users|statistiek|statistics/i.test(e.textContent || '')) || null;
  K.place = function () {
    const route = document.body.dataset.route || ''; const page = document.querySelector('#view .page'); if (!page || !isAdmin()) return;
    if (route === 'admin' || route === 'testlab') {
      let kc = page.querySelector('[data-ext=kennis]');
      if (!kc && route === 'admin') { page.insertAdjacentHTML('beforeend', card()); kc = page.querySelector('[data-ext=kennis]'); }
      else if (kc) { const open = kc.open; const fresh = document.createElement('div'); fresh.innerHTML = card(); const nk = fresh.firstElementChild; const sig = kc.querySelector('.kn-b p b'); const nsig = nk.querySelector('.kn-b p b'); if (sig && nsig && sig.textContent !== nsig.textContent) { nk.open = open; kc.replaceWith(nk); kc = nk; } }
    }
    if (route === 'admin') {
      const tabs = findTabs(page); let anchor = tabs; const els = [page.querySelector('[data-ext=ctadmin]'), page.querySelector('[data-ext=kennis]')].filter(Boolean);
      if (tabs) els.forEach((el) => { if (anchor.nextElementSibling !== el) anchor.insertAdjacentElement('afterend', el); anchor = el; });
      const fail = page.querySelector('[data-ext=ctadmin] .note');
      if (fail && !fail.querySelector('.ct-diag')) { const names = K.candidates().map((x) => x.k); fail.insertAdjacentHTML('beforeend', `<small class="muted ct-diag">${E(t('kn.diag', { found: names.length ? names.slice(0, 8).join(', ') : t('kn.diag.none') }))}</small>`); }
    }
  };

  // ------------------------------------------------------------------ verzoeken lezen: alleen lees-functies die op statistieken of logboeken lijken
  const GOOD = /^(list|load|get|fetch|read|all)/i, TOPIC = /(quer|stat|log|request|suggest|feedback)/i, BAD = /^(log|save|put|add|del|remove|update|clear|wipe|set|create|submit|send|sign|init)/i;
  K.candidates = function () { const out = []; [['store', st()], ['backend', st() && st().backend]].forEach(([w, o]) => { if (!o) return; Object.keys(o).forEach((k) => { if (typeof o[k] === 'function' && GOOD.test(k) && TOPIC.test(k) && !BAD.test(k)) out.push({ w, k }); }); }); return out; };
  const rowsOf = (v) => (Array.isArray(v) ? v : v && Array.isArray(v.documents) ? v.documents : v && Array.isArray(v.rows) ? v.rows : v && Array.isArray(v.items) ? v.items : null);
  const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  K.autoReader = async function () {
    for (const x of K.candidates()) {
      const o = x.w === 'store' ? st() : st().backend;
      try { const v = await timeout(Promise.resolve(o[x.k]()), K.readTimeout || 3000); const r = rowsOf(v); if (r && r.length && r.some((it) => it && (it.category === 'suggest' || (it.result && it.result.kind) || (it.data && it.data.category)))) return r; } catch (e) { /* volgende */ }
    }
    return undefined;
  };
  const hookReader = () => { const C = MV.contrib; if (!C || K.readerAdded) return; K.readerAdded = true; if (Array.isArray(C.readers)) C.readers.push(K.autoReader); else if (typeof C.setReader === 'function') C.setReader(K.autoReader); };
  hookReader();

  // ------------------------------------------------------------------ koppelen aan de app
  const S0 = st(); if (S0 && typeof S0.loadPublic === 'function' && !S0.loadPublic.__kn) { const lp = S0.loadPublic; S0.loadPublic = async function () { const r = await lp.apply(this, arguments); try { K.run(); } catch (e) { console.warn('kennis', e); } return r; }; S0.loadPublic.__kn = true; }
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  const step = () => { try { hookReader(); K.run(); K.place(); } catch (e) { console.warn('kennis', e); } };
  MV.onRender(step); step();
  let raf = 0; const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; try { K.place(); } catch (e) { console.warn('kennis', e); } }); };
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
})();
