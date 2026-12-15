/* textcheck.js - versie 2.4: "Tekstcontrole" in het Testlab. Draait op de échte gegevens van je app (teksten, gewassen, instellingen, rondleiding).
   Meldt: FOUT = klopt aantoonbaar niet · WAARSCHUWING = controleer even · OK. Het rapport is te kopiëren (om door te sturen). */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon;
  const TC = MV.textcheck = {};
  const D = () => MV.i18n.DEF || { nl: {}, en: {} };
  const EXPL = /^(tour|hint|rescue|ios|sh|id|onb|pers|ver|sos|home|cal|garden|plant|start|warn|alert|tip|set|theme|notif|ico|pe|lab|checkin|toast|task|method|phase|cat|sev)\./;
  const RETIRED = [['Plantendokter', 'Planten scanner'], ['Noodhulp', 'Scan een plant'], ['Start deze plant', 'Plant starten'], ['Plant doctor', 'Plant scanner'], ['Emergency help', 'Scan a plant'], ['Start this plant', 'Start plant']];
  const IGNORE_RETIRED = new Set(['sos.plant']);                 // verborgen sleutel (foto-diagnose staat uit)
  const MONTHS = { nl: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'], en: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] };
  const norm = (s) => String(s || '').toLowerCase().replace(/\{[^}]*\}/g, ' ').replace(/[….!?:;,]+$/g, '').replace(/\s+/g, ' ').trim();
  const langs = () => ['nl', 'en'];
  const crops = () => ((MV.store && MV.store.crops) || []).filter((c) => c.enabled !== false);
  const cname = (c, l) => (c.name && (c.name[l] || c.name.en || c.name.nl)) || c.id;
  const R = (id, level, items, extra) => Object.assign({ id, level, items: items || [] }, extra || {});
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---- 1. NL/EN gelijk
  TC.parity = () => { const d = D(), out = []; const all = new Set([...Object.keys(d.nl), ...Object.keys(d.en)]);
    all.forEach((k) => { if (!(k in d.nl)) out.push(`NL mist: ${k}`); else if (!(k in d.en)) out.push(`EN mist: ${k}`);
      else { const a = (String(d.nl[k]).match(/\{\w+\}/g) || []).sort().join(), b = (String(d.en[k]).match(/\{\w+\}/g) || []).sort().join(); if (a !== b) out.push(`Placeholders verschillen: ${k} (${a || '-'} ≠ ${b || '-'})`); } }); return R('parity', out.length ? 'err' : 'ok', out); };
  // ---- 2. kapotte teksten
  TC.hygiene = () => { const d = D(), out = []; langs().forEach((l) => Object.entries(d[l]).forEach(([k, v]) => { v = String(v);
    if (!v.trim()) out.push(`${l.toUpperCase()} leeg: ${k}`); else if (/undefined|null|\[object|NaN/.test(v)) out.push(`${l.toUpperCase()} bevat undefined/null/NaN: ${k}`); else if (/  /.test(v)) out.push(`${l.toUpperCase()} dubbele spatie: ${k}`);
    else if (v !== v.trim()) out.push(`${l.toUpperCase()} spatie aan begin/eind: ${k}`); else if (EXPL.test(k) && v.length > 60 && !/[.!?…)”"]$/.test(v)) out.push(`${l.toUpperCase()} zin eindigt zonder leesteken: ${k}`); })); return R('hygiene', out.length ? 'warn' : 'ok', out); };
  // ---- 3. genoemde knoppen bestaan (alleen “…” tussen aanhalingstekens)
  const quoted = (s) => Array.from(String(s).matchAll(/“([^”]{2,48})”/g)).map((m) => m[1]);
  TC.labels = () => { const d = D(), out = []; const stories = Array.from(document.querySelectorAll('#view details.story')).map((x) => x.textContent);
    langs().forEach((l) => { const vals = Object.values(d[l]).filter((v) => String(v).length <= 60 && !/[“”]/.test(v)).map(norm).concat(crops().map((c) => norm(cname(c, l)))); const has = (lab) => { const n = norm(lab); return !!n && vals.some((v) => v === n || v.includes(n)); };
      Object.entries(d[l]).forEach(([k, v]) => { if (!EXPL.test(k)) return; quoted(v).forEach((q) => { if (!has(q)) out.push(`${l.toUpperCase()} ${k}: “${q}” komt nergens als knop/label voor`); }); });
      if (l === (MV.i18n.lang === 'en' ? 'en' : 'nl')) stories.forEach((tx) => quoted(tx).forEach((q) => { if (!has(q)) out.push(`Testlab-verhaal: “${q}” komt nergens als knop/label voor`); })); }); return R('labels', out.length ? 'err' : 'ok', out); };
  // ---- 4. verouderde namen
  TC.retired = () => { const d = D(), out = []; langs().forEach((l) => Object.entries(d[l]).forEach(([k, v]) => { if (!EXPL.test(k) || IGNORE_RETIRED.has(k)) return; RETIRED.forEach(([old, nw]) => { if (String(v).includes(old)) out.push(`${l.toUpperCase()} ${k}: “${old}” → gebruik “${nw}”`); }); })); return R('retired', out.length ? 'err' : 'ok', out); };
  // ---- 5. getallen in de uitleg
  TC.facts = () => { const d = D(), out = []; const EN_ = MV.engine;
    const hd = EN_ && EN_.HARDEN_DAYS; if (hd) langs().forEach((l) => { const m = /(\d+)\s*(dagen|days)/i.exec(String(d[l]['hint.harden'] || '')); if (m && +m[1] !== hd) out.push(`${l.toUpperCase()} hint.harden noemt ${m[1]} dagen, de planning rekent ${hd} dagen`); });
    const n = crops().length; langs().forEach((l) => Object.entries(d[l]).forEach(([k, v]) => { if (!EXPL.test(k)) return; const m = /(\d+)\s+(gewassen|crops)\b/i.exec(String(v)); if (m && +m[1] !== n) out.push(`${l.toUpperCase()} ${k} noemt ${m[1]} gewassen, er zijn er ${n}`); }));
    return R('facts', out.length ? 'err' : 'ok', out); };
  // ---- 6. rondleiding vindt haar knoppen (navigeert kort door de app en keert terug)
  TC.tour = async () => { const T = MV.tour; if (!T || !T.steps || !T.findTarget) return R('tour', 'skip', [], { why: 'rondleiding niet geladen' }); const out = []; const back = location.hash || '#/home';
    for (const s of T.steps) { if (s.center) continue; if (s.route) { if ((location.hash.split('?')[0] || '#/home') !== s.route) { location.hash = s.route; await sleep(480); } } else await sleep(60); if (!T.findTarget(s.targets)) out.push(`Stap ${s.id}: geen zichtbare knop voor ${(s.targets || []).join(' of ')}`); }
    location.hash = back; await sleep(350); return R('tour', out.length ? 'err' : 'ok', out); };
  // ---- 7. kennisbank intern consistent
  const monthsIn = (txt, l) => { const s = String(txt || '').toLowerCase(), found = []; MONTHS[l].forEach((m, i) => { if (new RegExp('\\b' + m + '\\b').test(s)) found.push(i + 1); }); return found; };
  TC.cropsData = () => { const out = []; crops().forEach((c) => { const nm = cname(c, 'nl'); const arrs = ['sow_indoor', 'sow_outdoor', 'transplant', 'harvest']; const union = new Set();
    arrs.forEach((f) => (c[f] || []).forEach((m) => { if (!(m >= 1 && m <= 12)) out.push(`${nm}: ${f} bevat ongeldige maand ${m}`); union.add(m); }));
    if (!(c.harvest || []).length) out.push(`${nm}: geen oogstmaanden`); if (!(c.sow_indoor || []).length && !(c.sow_outdoor || []).length) out.push(`${nm}: geen zaaimaanden`);
    if (c.prick_days && c.germ_days && c.prick_days <= c.germ_days) out.push(`${nm}: verspenen (${c.prick_days} d) vóór kieming (${c.germ_days} d)`);
    if (c.transplant_days && c.prick_days && c.transplant_days <= c.prick_days) out.push(`${nm}: uitplanten (${c.transplant_days} d) vóór verspenen (${c.prick_days} d)`);
    if (c.transplant_days && c.harvest_days && c.harvest_days <= c.transplant_days) out.push(`${nm}: oogst (${c.harvest_days} d) vóór uitplanten (${c.transplant_days} d)`);
    ['nl', 'en'].forEach((l) => { const txt = [c.tip, c.harvest_tip, c.intro].map((o) => o && (o[l] || '')).join(' '); monthsIn(txt, l).forEach((m) => { if (!union.has(m)) out.push(`${nm} (${l.toUpperCase()}): tekst noemt ${MONTHS.nl[m - 1]}, maar dat staat niet bij zaai-/uitplant-/oogstmaanden`); }); });
    // "… 4 weken … oogst/bord" tegenover dagen tot oogst
    const hv = c.harvest_days; if (hv) ['nl'].forEach((l) => { const txt = [c.intro, c.tip, c.harvest_tip].map((o) => o && (o[l] || '')).join('. ');
      txt.split(/(?<=[.!?])\s+/).forEach((sent) => { if (!/(oogst|bord)/i.test(sent) || !/zaad|zaai|van /i.test(sent) && !/oogstbaar/i.test(sent)) return; const m = /(\d+)(?:\s*[-–]\s*(\d+))?\s*weken/i.exec(sent); if (!m) return; const lo = +m[1] * 7, hi2 = (m[2] ? +m[2] : +m[1]) * 7; if (hv < lo - 5 || hv > hi2 + 5) out.push(`${nm}: tekst zegt ${m[1]}${m[2] ? '-' + m[2] : ''} weken tot oogst, de planning rekent ${hv} dagen (≈ ${Math.round(hv / 7)} weken)`); }); }); });
    return R('crops', out.length ? 'warn' : 'ok', out); };
  // ---- 8. planning (engine) tegenover de oogstkalender
  TC.plan = () => { const EN_ = MV.engine; if (!EN_ || !EN_.compute) return R('plan', 'skip', [], { why: 'planning-engine niet beschikbaar' }); const out = []; const set = (MV.store && MV.store.settings) || {}; const yr = U.yearNow() + 1;
    crops().forEach((c) => { const nm = cname(c, 'nl'); const hmon = new Set(c.harvest || []); const methods = [['indoor', c.sow_indoor || []], ['direct', c.sow_outdoor || []]];
      methods.forEach(([method, months]) => months.forEach((m) => { const start = `${yr}-${U.pad(m)}-15`; let due; try { const plant = { $id: 'chk', cropId: c.id, startDate: start, method, state: { done: { sow: start }, rec: {}, finished: null } }; due = EN_.compute(plant, c, { today: start, settings: set, garden: 'bak' }).harvestDue; } catch (e) { return; }
        const hm = +String(due).slice(5, 7); const near = [0, -1, 1].some((d2) => hmon.has(((hm - 1 + d2 + 12) % 12) + 1)); if (!near) out.push(`${nm}: ${method === 'indoor' ? 'voorzaaien' : 'buiten zaaien'} in ${MONTHS.nl[m - 1]} → eerste oogst ${MONTHS.nl[hm - 1]}, kalender zegt ${(c.harvest || []).map((x) => MONTHS.nl[x - 1].slice(0, 3)).join('/')}`); })); });
    return R('plan', out.length ? 'warn' : 'ok', out); };
  // ---- 9. iconen
  TC.icons = () => { const I = MV.cropIcons; if (!I) return R('icons', 'skip', [], { why: 'iconen niet geladen' }); const miss = crops().filter((c) => !I.has(c)).map((c) => cname(c, 'nl')); return R('icons', miss.length ? 'warn' : 'ok', miss.map((n) => `${n}: geen icoon (emoji blijft staan)`)); };

  const ORDER = ['parity', 'hygiene', 'labels', 'retired', 'facts', 'tour', 'cropsData', 'plan', 'icons'];
  const KEY = { cropsData: 'crops' };
  TC.run = async function (opts) { opts = opts || {}; const res = []; for (const k of ORDER) { if (k === 'tour' && opts.noTour) { res.push(R('tour', 'skip', [], { why: 'niet gevraagd' })); continue; } try { res.push(await TC[k]()); } catch (e) { res.push(R(KEY[k] || k, 'warn', ['Controle zelf mislukte: ' + (e && e.message)])); } } return res; };
  TC.summary = (res) => ({ err: res.filter((r) => r.level === 'err').reduce((n, r) => n + r.items.length, 0), warn: res.filter((r) => r.level === 'warn').reduce((n, r) => n + r.items.length, 0), ok: res.filter((r) => r.level === 'ok').length });
  TC.report = (res) => { const s = TC.summary(res); let o = `Tekstcontrole ${MV.VERSION ? 'v' + MV.VERSION.v : ''} – ${t('tc.summary', s)}\n`; res.forEach((r) => { o += `\n[${r.level.toUpperCase()}] ${t('tc.c.' + r.id)}${r.why ? ' – ' + t('tc.skip', { why: r.why }) : ''}\n`; r.items.forEach((i) => { o += `  - ${i}\n`; }); }); return o; };

  // ---- weergave
  const icon = { ok: 'check-circle', warn: 'alert', err: 'alert', skip: 'info' };
  TC.render = (res) => { const s = TC.summary(res);
    return `<div class="tc-sum"><span class="chip ${s.err ? 'bad' : ''}">${E(t('tc.summary', s))}</span></div>` + res.map((r) => `<details class="tc-group tc-${r.level}" ${r.level === 'err' || r.level === 'warn' ? 'open' : ''}><summary>${ic(icon[r.level], 18)}<span>${E(t('tc.c.' + r.id))}${r.why ? ' · ' + E(t('tc.skip', { why: r.why })) : ''}</span>${r.items.length ? `<span class="chip ${r.level === 'err' ? 'bad' : 'warn'}">${r.items.length}</span>` : ''}</summary>${r.items.length ? `<ul>${r.items.map((i) => `<li>${E(i)}</li>`).join('')}</ul>` : ''}</details>`).join('') + (res.every((r) => r.level !== 'err' && r.level !== 'warn') ? `<p class="muted">${E(t('tc.allOk'))}</p>` : ''); };
  const cardHtml = () => `<section class="card" data-ext="textcheck"><div class="sec-head"><h2>${ic('check-circle', 18)} ${E(t('tc.title'))}</h2></div><p class="muted">${E(t('tc.intro'))}</p><div class="btn-row"><button class="btn" data-act="tcRun">${ic('refresh', 16)}<span>${E(t('tc.run'))}</span></button><button class="btn tonal" data-act="tcCopy" style="display:none" id="tc-copy">${ic('book', 16)}<span>${E(t('tc.copy'))}</span></button></div><div id="tc-out"></div></section>`;
  MV.act.tcRun = async (el) => { const out0 = document.getElementById('tc-out'); if (!out0) return; el.disabled = true; out0.innerHTML = `<p class="muted">${E(t('tc.running'))}</p>`; TC.last = await TC.run(); const out = document.getElementById('tc-out'); if (out) { out.innerHTML = TC.render(TC.last); const cp = document.getElementById('tc-copy'); if (cp) cp.style.display = ''; } el.disabled = false; };
  MV.act.tcCopy = async () => { if (!TC.last) return; try { await navigator.clipboard.writeText(TC.report(TC.last)); MV.ui.toast(t('tc.copied')); } catch (e) { MV.ui.toast(t('tc.copied') + ' ✗', 'warn'); } };
  if (MV.onRender) MV.onRender(() => { const page = document.querySelector('#view .page'); if ((document.body.dataset.route || '') === 'testlab' && page && !page.querySelector('[data-ext=textcheck]')) page.insertAdjacentHTML('beforeend', cardHtml()); });
})();
