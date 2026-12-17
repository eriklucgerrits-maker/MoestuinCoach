/* planner.js - versie 2.9: Zaaiplanner.
   Wat de gebruiker wil (feedback): bij het toevoegen van nieuwe plantjes ook dingen in de toekomst kunnen plannen; de app adviseert zaaimomenten, je selecteert er een of meer,
   en je krijgt een herinnering. Per gewas kies je meerdere plekken (volle grond, kas, bak of pot).
   Hoe het werkt
   - Advies: uit de zaai-, plant- en oogstmaanden van het gewas in de kennisbank (sow_indoor, sow_outdoor, transplant, harvest_days) en de laatste vorstdatum uit de instellingen.
     Vorstgevoelige gewassen gaan buiten pas na die datum. Kas: ± 4 weken eerder zaaien/planten (± 3 weken voor vorstgevoelige gewassen). Zie "Hoe komt dit advies tot stand" in de app voor de bronnen.
   - Opslag: in de accountvoorkeuren van de gebruiker (prefs.plans), niet in een tabel; maximaal 60 momenten; zonder voorkeuren in localStorage.
   - Herinneringen: in de app (Home-kaart en melding bij openen) en als agenda-bestand (.ics) met meldingen, zodat het ook werkt als de app dicht is. Achtergrondmeldingen van de app zelf bestaan nog niet.
   - De planning van een plant (engine) wordt NIET aangepast: "Nu starten" opent het gewone scherm Nieuwe plant met het gewas en de methode ingevuld.
   Gebruikt alleen vaste contracten van de app (MV.store, MV.prefs, MV.util, MV.ui.modal, MV.onRender, data-act). Zonder dit bestand werkt de app als 2.8.1. */
(function () {
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const ic = (n, s) => (MV.icon ? MV.icon(n, s) : ''); const st = () => MV.store; const PR = () => MV.prefs; const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const DAY = 864e5, MAX = 60, LSK = 'mv.plans.local', TOASTK = 'mv.pl.toast';
  const Pl = MV.planner = { version: '2.9.1', MAX, PLACES: ['ground', 'greenhouse', 'bed', 'balcony', 'windowsill'], KINDS: ['indoor', 'direct', 'plant'], REMINDS: [0, 3, 7], GH_HARDY: 28, GH_TENDER: 21 };

  // ------------------------------------------------------------------ datums (op 12:00 lokale tijd: veilig bij zomer-/wintertijd)
  const pad = (n) => String(n).padStart(2, '0'); const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12); const add = (s, n) => iso(new Date(parse(s).getTime() + n * DAY)); const diff = (a, b) => Math.round((parse(a) - parse(b)) / DAY);
  const isoOk = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(parse(s)) === s;
  const today = () => { const x = U.today ? U.today() : iso(new Date()); return isoOk(x) ? x : iso(new Date()); };
  const fmt = (s, o) => { try { return new Intl.DateTimeFormat(lang(), o || { day: 'numeric', month: 'long' }).format(parse(s)); } catch (e) { return s; } };
  const fmtY = (s) => fmt(s, { day: 'numeric', month: 'long', year: 'numeric' }); const mname = (n) => { try { return new Intl.DateTimeFormat(lang(), { month: 'long' }).format(new Date(2027, n - 1, 15)); } catch (e) { return String(n); } };
  const mAndY = (s) => { try { return new Intl.DateTimeFormat(lang(), { month: 'long', year: 'numeric' }).format(parse(s)); } catch (e) { return s.slice(0, 7); } };
  Pl.util = { iso, parse, add, diff, today };

  // ------------------------------------------------------------------ gewassen
  const crops = () => ((st() && st().crops) || []).filter((c) => c && c.enabled !== false);
  const cropOf = (id) => (st() && st().crop ? st().crop(id) : null) || (((st() && st().crops) || []).find((c) => c.id === id)) || null;
  const cname = (c, id) => (c ? (MV.helpers && MV.helpers.cname ? MV.helpers.cname(c) : (c.name && (c.name[lang()] || c.name.en || c.name.nl))) || c.id : id || '');
  const cicon = (c, s) => (MV.cropIcon && c ? MV.cropIcon(c, s || 24) : `<span class="em">${E((c && c.emoji) || '🌱')}</span>`);
  const TENDER_SP = ['tomaat', 'paprika', 'aubergine', 'courgette', 'pompoen', 'komkommer', 'meloen', 'mais', 'boon', 'sperzieboon', 'basilicum', 'peper'];
  Pl.isTender = function (c) {
    if (!c) return false; for (const k of ['tender', 'frostTender', 'frost_tender', 'vorstgevoelig', 'frostSensitive']) if (c[k] === true || c[k] === 1 || c[k] === 'true') return true;
    const S = MV.sources; if (S && S.keyOf && S.data) { const key = S.keyOf(c.id); const v = key && S.data[key] && S.data[key].vorst; if (v && v.some((e) => e[1] && e[1].tender === 1)) return true; if (v && v.some((e) => e[1] && e[1].tender === 0)) return false; }
    const sp = String(c.species || '').toLowerCase(), id = String(c.id || '').toLowerCase(); return TENDER_SP.includes(sp) || TENDER_SP.includes(id.split('-')[0]);
  };
  const frostMD = () => { const s = st() && st().settings && st().settings.frostDate; return typeof s === 'string' && /^\d{2}-\d{2}$/.test(s) ? s : '05-15'; };
  Pl.frostFor = (y) => `${y}-${frostMD()}`;

  // ------------------------------------------------------------------ advies
  function runs(months) {
    const s = new Set((months || []).filter((m) => Number.isInteger(m) && m >= 1 && m <= 12)); if (!s.size) return []; if (s.size === 12) return [{ a: 1, b: 12, all: true }];
    const out = []; for (let m = 1; m <= 12; m++) { const prev = m === 1 ? 12 : m - 1; if (s.has(m) && !s.has(prev)) { let e = m; while (s.has(e === 12 ? 1 : e + 1)) e = e === 12 ? 1 : e + 1; out.push({ a: m, b: e }); } } return out;
  }
  Pl.runs = runs;
  function windows(months, T) {
    const y0 = +T.slice(0, 4), res = [], lim = add(T, 365);
    runs(months).forEach((r) => {
      if (r.all) { res.push({ start: T, end: lim }); return; }
      for (let y = y0 - 1; y <= y0 + 1; y++) { const s = `${y}-${pad(r.a)}-01`; const ey = r.b >= r.a ? y : y + 1; const e = iso(new Date(ey, r.b, 0, 12)); if (e >= T && s <= lim) res.push({ start: s, end: e }); }
    }); return res.sort((a, b) => (a.start < b.start ? -1 : 1));
  }
  Pl.windows = windows;
  // verschuiving per plek; geeft null terug als er in dit venster geen geschikt moment is
  function adjust(w, kind, place, tender) {
    let s = w.start; const e = w.end; const notes = []; if (kind === 'indoor') return { start: s, end: e, notes };
    const y = +s.slice(0, 4), fr = Pl.frostFor(y), mon = s.slice(5, 7);
    if (tender && mon <= '08') {
      const low = place === 'greenhouse' ? add(fr, 1 - Pl.GH_TENDER) : add(fr, 1);
      if (s < low) { s = low; notes.push(place === 'greenhouse' ? { c: 'frostKas', d: s } : { c: 'frost', d: fr }); }
    } else if (place === 'greenhouse' && kind === 'direct' && mon <= '06') {   // alleen in het voorjaar eerder; in het najaar schuift de start niet op
      const feb = `${y}-02-01`; const ns = add(s, -Pl.GH_HARDY); const ns2 = ns < feb ? feb : ns; if (ns2 < s) { s = ns2; notes.push({ c: 'kas' }); }
    }
    return s > e ? null : { start: s, end: e, notes };
  }
  function stepsOf(first, end, c) {
    const hd = +c.harvest_days || 0, len = diff(end, first); const step = hd > 0 && hd <= 45 ? 21 : hd > 0 && hd <= 75 ? 28 : 0; const res = [first];
    if (step) { let d = add(first, step); while (d <= end && res.length < 6) { res.push(d); d = add(d, step); } } else if (len >= 60) res.push(add(first, Math.round(len / 2))); return res;
  }
  Pl.kindsOf = (c) => { const k = []; if ((c.sow_indoor || []).length) k.push('indoor'); if ((c.sow_outdoor || []).length) k.push('direct'); if (!k.length && (c.transplant || []).length) k.push('plant'); return k; };
  Pl.harvestOf = (c, date) => { const hd = +c.harvest_days; return hd > 0 && hd <= 400 ? add(date, hd) : null; };
  Pl.moments = function (c, place, T) {
    T = T || today(); const out = []; const tender = Pl.isTender(c); const src = { indoor: c.sow_indoor, direct: c.sow_outdoor, plant: c.transplant };
    Pl.kindsOf(c).forEach((kind) => {
      if (place === 'windowsill' && kind !== 'indoor') return;   // vensterbank: alleen voorzaaien (binnen)
      windows(src[kind], T).forEach((w) => {
        const a = adjust(w, kind, place, tender); if (!a || a.end < T) return; const first = a.start > T ? a.start : T;
        stepsOf(first, a.end, c).forEach((d, i) => { const notes = a.notes.slice(); if (kind === 'indoor') notes.push({ c: place === 'windowsill' ? 'windowsill' : 'indoor' });
          out.push({ key: `${c.id}|${kind}|${d}`, c: c.id, kind, date: d, winStart: a.start, winEnd: a.end, rec: i === 0, last: i === 0 && diff(a.end, d) < 7, now: d === T, place, notes }); });
      });
    }); return out;
  };
  Pl.advice = function (c, places, T) {
    T = T || today(); const map = new Map(); const dropped = []; const hasKinds = Pl.kindsOf(c).length > 0;
    (places || []).forEach((pl) => { const ms = Pl.moments(c, pl, T); if (hasKinds && !ms.length) dropped.push(pl);
      ms.forEach((m) => { const g = map.get(m.key); if (!g) map.set(m.key, Object.assign({}, m, { places: [pl], notes: m.notes.slice() })); else { if (!g.places.includes(pl)) g.places.push(pl); g.rec = g.rec || m.rec; g.last = g.last || m.last;
        m.notes.forEach((n) => { if (!g.notes.some((x) => x.c === n.c && x.d === n.d)) g.notes.push(n); }); } }); });
    return { moments: Array.from(map.values()).sort((a, b) => (a.date === b.date ? (a.kind < b.kind ? -1 : 1) : a.date < b.date ? -1 : 1)), dropped, hasKinds };
  };

  // ------------------------------------------------------------------ opslag (accountvoorkeuren; zonder voorkeuren localStorage)
  const lget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }; const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* vol */ } };
  const uid = () => Math.random().toString(36).slice(2, 10);
  Pl.sanitize = function (raw) {
    if (!Array.isArray(raw)) return []; const seen = new Set(), out = [];
    raw.forEach((x) => { if (!x || typeof x !== 'object') return; if (typeof x.c !== 'string' || !/^[A-Za-z0-9._-]{1,60}$/.test(x.c) || !isoOk(x.d) || !Pl.KINDS.includes(x.k)) return;
      const places = Array.isArray(x.p) ? x.p.filter((p, i, a) => Pl.PLACES.includes(p) && a.indexOf(p) === i) : []; let id = typeof x.i === 'string' && /^[a-z0-9]{4,12}$/.test(x.i) ? x.i : uid(); while (seen.has(id)) id = uid(); seen.add(id);
      out.push({ i: id, c: x.c, p: places.length ? places : ['ground'], k: x.k, d: x.d, r: Pl.REMINDS.includes(x.r) ? x.r : 3, s: x.s ? 1 : 0, m: Number.isInteger(x.m) && x.m > 0 && x.m < 1000 ? x.m : 0 }); });
    return out.slice(0, MAX);
  };
  Pl.items = function () { const p = PR(); if (p && p.ready && p.ready()) { const v = p.get('plans', null); return Pl.sanitize(v == null ? lget(LSK, []) : v); } return Pl.sanitize(lget(LSK, [])); };
  Pl.save = async function (list) {
    list = Pl.sanitize(list); const p = PR(); if (p && p.save && p.ready && p.ready()) { await p.save({ plans: list }); try { localStorage.removeItem(LSK); } catch (e) { /* ignore */ } } else lset(LSK, list); return list;
  };
  Pl.matchPlant = (it) => ((st() && st().plants) || []).find((p) => p && p.cropId === it.c && isoOk(p.startDate) && Math.abs(diff(p.startDate, it.d)) <= 21) || null;
  Pl.statusOf = function (it, T) {
    T = T || today(); if (it.s) return { code: 'done' }; if (Pl.matchPlant(it)) return { code: 'started' }; const d = diff(it.d, T);
    if (d < 0) return { code: d < -28 ? 'missed' : 'overdue', n: -d }; if (d === 0) return { code: 'today' }; return { code: d <= (it.r || 0) ? 'soon' : 'later', n: d };
  };
  Pl.due = (T) => Pl.items().map((it) => ({ it, s: Pl.statusOf(it, T) })).filter((x) => ['today', 'soon', 'overdue'].includes(x.s.code)).sort((a, b) => (a.it.d < b.it.d ? -1 : 1));
  const rank = { today: 0, overdue: 1, soon: 2, later: 3, started: 4, missed: 5, done: 6 };

  // ------------------------------------------------------------------ agenda-bestand (.ics, RFC 5545)
  const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  const fold = (line) => { if (!enc || enc.encode(line).length <= 75) return line; let out = '', cur = '', len = 0, first = true; for (const ch of line) { const b = enc.encode(ch).length; if (len + b > (first ? 75 : 74)) { out += cur + '\r\n '; cur = ''; len = 0; first = false; } cur += ch; len += b; } return out + cur; };
  const utcStamp = () => { const d = new Date(); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z'; };
  const compact = (s) => s.replace(/-/g, '');
  const appUrl = () => { try { return location.origin + location.pathname; } catch (e) { return ''; } };
  Pl.ics = function (list, T) {
    T = T || today(); const items = (list || Pl.items()).filter((it) => Pl.statusOf(it, T).code !== 'done' && Pl.statusOf(it, T).code !== 'started' && it.d >= T);
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Moestuinvriendje//Zaaiplanner//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEsc(t('pl.title'))]; const stamp = utcStamp();
    items.forEach((it) => {
      const c = cropOf(it.c), name = cname(c, it.c), kind = t('pl.kind.' + it.k), places = it.p.map((p) => t('pl.place.' + p)).join(', ');
      L.push('BEGIN:VEVENT', `UID:${it.i}@moestuinvriendje`, 'DTSTAMP:' + stamp, 'SEQUENCE:' + (it.m || 0), 'DTSTART;VALUE=DATE:' + compact(it.d), 'DTEND;VALUE=DATE:' + compact(add(it.d, 1)), 'SUMMARY:' + icsEsc(`${kind}: ${name}`),
        'DESCRIPTION:' + icsEsc(t('pl.ics.desc', { kind, crop: name }) + ' (' + places + ')'), 'TRANSP:TRANSPARENT');
      const url = appUrl().replace(/[\r\n]/g, ''); if (url) L.push('URL:' + url);
      if (it.r > 0) { const days = it.r - 1; L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(t('pl.ics.alarm', { crop: name })), 'TRIGGER:' + (days ? `-P${days}DT15H` : '-PT15H'), 'END:VALARM'); }
      L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(t('pl.ics.alarm', { crop: name })), 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR'); return { text: L.map(fold).join('\r\n') + '\r\n', n: items.length };
  };
  MV.act = MV.act || {};
  MV.act.plzIcs = function () {
    const r = Pl.ics(); if (!r.n) { MV.ui.toast(t('pl.ics.none')); return; } const blob = new Blob([r.text], { type: 'text/calendar;charset=utf-8' });
    if (U.download) U.download('moestuin-zaaiplanner.ics', blob, 'text/calendar'); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'moestuin-zaaiplanner.ics'; document.body.appendChild(a); a.click(); a.remove(); }
    MV.ui.toast(t('pl.ics.done', { n: r.n }));
  };

  // ------------------------------------------------------------------ schermen
  const show = (body, foot) => MV.ui.modal({ title: t('pl.title'), cls: 'plz-sheet', body, foot });
  const label = (s) => {
    switch (s.code) {
      case 'today': return t('pl.status.today'); case 'soon': return s.n === 1 ? t('pl.status.tomorrow') : t('pl.status.in', { n: s.n }); case 'later': return t('pl.status.in', { n: s.n });
      case 'overdue': return t('pl.status.overdue', { n: s.n }); case 'missed': return t('pl.status.missed'); case 'started': return t('pl.status.started'); default: return t('pl.status.done');
    }
  };
  const chipCls = (s) => (s.code === 'today' || s.code === 'overdue' ? 'warn' : s.code === 'started' || s.code === 'done' ? 'tint' : s.code === 'missed' ? 'bad' : '');
  function startHref(it) { return `#/start?crop=${encodeURIComponent(it.c)}${it.k === 'plant' ? '' : '&method=' + (it.k === 'indoor' ? 'indoor' : 'direct')}`; }
  function rowHtml(it, T) {
    const c = cropOf(it.c), name = cname(c, it.c), s = Pl.statusOf(it, T), places = it.p.map((p) => t('pl.place.' + p)).join(' · '); const open = s.code !== 'done' && s.code !== 'started';
    return `<div class="plz-row ${s.code}" data-id="${E(it.i)}"><span class="plz-ic">${cicon(c, 26)}</span><div class="plz-main"><b>${E(name)}</b><small class="muted">${E(t('pl.kind.' + it.k))} · ${E(places)}</small><small>${E(fmt(it.d))}</small></div><span class="chip ${chipCls(s)}">${E(label(s))}</span>
      <div class="plz-acts">${open ? `<button type="button" class="btn sm" data-act="plzStart" data-id="${E(it.i)}">${E(t('pl.act.start'))}</button><button type="button" class="btn tonal sm" data-act="plzSnooze" data-id="${E(it.i)}">${E(t('pl.act.snooze'))}</button><button type="button" class="btn plain sm" data-act="plzEdit" data-id="${E(it.i)}">${E(t('pl.act.edit'))}</button>` : ''}
      <button type="button" class="btn plain sm" data-act="plzDone" data-id="${E(it.i)}">${E(t(it.s ? 'pl.act.undo' : 'pl.act.done'))}</button><button type="button" class="btn plain sm bad-t" data-act="plzDel" data-id="${E(it.i)}" aria-label="${E(t('pl.act.del'))}">${E(t('pl.act.del'))}</button></div></div>`;
  }
  Pl.overviewHtml = function (T) {
    T = T || today(); const items = Pl.items().sort((a, b) => { const sa = Pl.statusOf(a, T).code, sb = Pl.statusOf(b, T).code; return rank[sa] - rank[sb] || (a.d < b.d ? -1 : 1); });
    if (!items.length) return `<div class="plz-over plz-empty"><p class="muted">${E(t('pl.intro'))}</p><p class="muted">${E(t('pl.none'))}</p></div>`;
    const groups = []; items.forEach((it) => { const s = Pl.statusOf(it, T).code; const key = s === 'done' || s === 'started' ? 'z' : it.d.slice(0, 7); let g = groups.find((x) => x.key === key); if (!g) { g = { key, items: [] }; groups.push(g); } g.items.push(it); });
    groups.sort((a, b) => (a.key < b.key ? -1 : 1));
    return `<div class="plz-over">${groups.map((g) => `<h3 class="cl-h">${E(g.key === 'z' ? t('pl.status.started') + ' / ' + t('pl.status.done') : mAndY(g.key + '-01'))}</h3>${g.items.map((it) => rowHtml(it, T)).join('')}`).join('')}<p class="muted small">${E(t('pl.ics.hint'))}</p><p class="muted small">${E(t('pl.remindNote'))}</p></div>`;
  };
  Pl.openOverview = function () {
    const items = Pl.items(); show(Pl.overviewHtml(), `<button class="btn tonal" data-act="plzIcs" ${items.some((i) => !i.s) ? '' : 'disabled'}>${ic('calendar', 16)}<span>${E(t('pl.act.ics'))}</span></button><button class="btn" data-act="plzAdd">${ic('plus', 16)}<span>${E(t('pl.act.add'))}</span></button>`);
  };

  // ---- wizard
  const W = Pl.wiz = { step: 'crops', sel: [], places: ['ground'], per: {}, picks: {}, custom: {}, remind: 3, q: '', init: {}, reinit: {} };
  Pl.resetWiz = function (pre) { Object.assign(W, { step: 'crops', sel: (pre || []).filter((id) => cropOf(id)), places: ['ground'], per: {}, picks: {}, custom: {}, remind: 3, q: '', init: {}, reinit: {} }); };
  const placeChip = (p, on, attrs) => `<button type="button" class="plz-chip ${on ? 'on' : ''}" aria-pressed="${on}" ${attrs}>${E(t('pl.place.' + p))}</button>`;
  function cropButtons() {
    const list = crops().slice().sort((a, b) => (a.sort || 0) - (b.sort || 0) || cname(a).localeCompare(cname(b), lang()));
    return list.map((c) => { const on = W.sel.includes(c.id); return `<button type="button" class="plz-crop ${on ? 'on' : ''}" aria-pressed="${on}" data-act="plzCrop" data-crop="${E(c.id)}" data-name="${E(cname(c).toLowerCase())}">${cicon(c, 28)}<span>${E(cname(c))}</span></button>`; }).join('');
  }
  Pl.cropsHtml = () => `<div class="plz-wiz"><p class="muted">${E(t('pl.intro'))}</p><h3 class="plz-h">${E(t('pl.places'))}</h3><div class="plz-places">${Pl.PLACES.map((p) => placeChip(p, W.places.includes(p), `data-act="plzPlace" data-p="${p}"`)).join('')}</div>
    <p class="muted small">${E(t('pl.places.hint'))}</p>${W.places.includes('greenhouse') ? `<p class="muted small">${E(t('pl.place.greenhouse.hint'))}</p>` : ''}${W.places.includes('balcony') ? `<p class="muted small">${E(t('pl.place.balcony.hint'))}</p>` : ''}${W.places.includes('windowsill') ? `<p class="muted small">${E(t('pl.place.windowsill.hint'))}</p>` : ''}
    <h3 class="plz-h">${E(t('pl.step.crops'))}</h3><input type="search" class="plz-search" data-input="plzSearch" placeholder="${E(t('pl.search'))}" aria-label="${E(t('pl.search'))}" value="${E(W.q)}" autocomplete="off"><div class="plz-grid" id="plz-grid">${cropButtons()}</div></div>`;
  const cropsFoot = () => `<button class="btn tonal" data-act="plzClose">${E(t('common.close'))}</button><button class="btn" id="plz-next" data-act="plzNext">${E(t('pl.next'))} (${E(t('pl.chosen', { n: W.sel.length }))})</button>`;
  Pl.openWizard = function (pre) { if (pre) Pl.resetWiz(pre); W.step = 'crops'; show(Pl.cropsHtml(), cropsFoot()); filterGrid(); };
  function filterGrid() { const q = W.q.trim().toLowerCase(); document.querySelectorAll('#plz-grid .plz-crop').forEach((b) => { b.style.display = !q || b.dataset.name.includes(q) ? '' : 'none'; }); }
  const placesOf = (cid) => (W.per[cid] && W.per[cid].length ? W.per[cid] : W.places.slice());
  const kindFor = (c) => Pl.kindsOf(c)[0] || 'direct';
  function cardHtml(cid, T) {
    const c = cropOf(cid); if (!c) return ''; const places = placesOf(cid); const adv = Pl.advice(c, places, T); const customs = (W.custom[cid] || []);
    Object.keys(W.picks).forEach((k) => { const pk = W.picks[k]; if (pk.c === cid && !pk.custom && !adv.moments.some((m) => m.key === k)) delete W.picks[k]; });
    // eerste keer, of na het wijzigen van de plekken zonder overgebleven keuze: het vroegste aanbevolen moment alvast aanvinken (zodat een gewas niet stil zonder moment blijft)
    if (!Object.keys(W.picks).some((k) => W.picks[k].c === cid) && (!W.init[cid] || W.reinit[cid])) { const best = adv.moments.filter((m) => m.rec)[0]; if (best) W.picks[best.key] = { c: cid, k: best.kind, d: best.date, p: best.places.slice() }; }
    W.init[cid] = true; delete W.reinit[cid];
    const rowOf = (m, custom) => { const pk = W.picks[m.key]; const h = custom ? null : Pl.harvestOf(c, m.date); const nts = (m.notes || []).map((n) => `<small class="plz-note">${E(t('pl.note.' + n.c, { d: n.d ? fmt(n.d) : '' }))}</small>`).join('');
      return `<label class="plz-m ${pk ? 'on' : ''}"><input type="checkbox" data-change="plzPick" data-key="${E(m.key)}" ${pk ? 'checked' : ''}><span class="plz-mb"><b>${E(fmt(m.date))}${m.now ? ` <span class="chip tint">${E(t('pl.now'))}</span>` : ''}${m.rec && !custom ? ` <span class="chip">${E(t('pl.rec'))}</span>` : ''}${m.last ? ` <span class="chip warn">${E(t('pl.last'))}</span>` : ''}</b>
        <small>${E(t('pl.kind.' + m.kind))} · ${E((m.places || []).map((p) => t('pl.place.' + p)).join(' · '))}</small>${custom ? `<small class="muted">${E(t('pl.custom'))}</small>` : `<small class="muted">${E(t('pl.window', { a: fmt(m.winStart), b: fmt(m.winEnd) }))}</small>`}${h ? `<small class="muted">${E(t('pl.harvest', { m: mAndY(h) }))}</small>` : ''}${nts}</span></label>`; };
    const cm = customs.map((x) => { const key = `${cid}|${x.k}|${x.d}`; return rowOf({ key, kind: x.k, date: x.d, places: x.p, notes: [] }, true); }).join('');
    const empty = !adv.moments.length && !adv.hasKinds ? `<p class="muted small">${E(t('pl.note.none'))}</p>` : '';
    const dropped = adv.dropped.map((p) => `<p class="muted small">${E(p === 'windowsill' ? t('pl.note.noWindowsill') : t('pl.note.noMoment', { place: t('pl.place.' + p) }))}</p>`).join('');
    const kinds = Pl.kindsOf(c).length ? Pl.kindsOf(c) : Pl.KINDS;
    return `<section class="plz-card" data-card="${E(cid)}"><div class="plz-card-h">${cicon(c, 28)}<b>${E(cname(c))}</b><button type="button" class="btn plain sm" data-act="plzHow" data-crop="${E(cid)}">${E(t('pl.why'))}</button></div>
      <div class="plz-places">${Pl.PLACES.map((p) => placeChip(p, places.includes(p), `data-act="plzCropPlace" data-crop="${E(cid)}" data-p="${p}"`)).join('')}</div>${empty}${dropped}
      <div class="plz-moments">${adv.moments.map((m) => rowOf(m, false)).join('')}${cm}</div>
      <div class="plz-custom"><label>${E(t('pl.custom'))}<input type="date" min="${E(T)}" data-cdate="${E(cid)}"></label><select data-ckind="${E(cid)}" aria-label="${E(t('pl.custom'))}">${kinds.map((k) => `<option value="${k}" ${k === kindFor(c) ? 'selected' : ''}>${E(t('pl.kind.' + k))}</option>`).join('')}</select><button type="button" class="btn tonal sm" data-act="plzCustomAdd" data-crop="${E(cid)}">${E(t('pl.custom.add'))}</button></div></section>`;
  }
  Pl.adviceHtml = function (T) {
    T = T || today(); return `<div class="plz-wiz"><label class="plz-remind">${E(t('pl.remind'))}<select data-change="plzRemind">${Pl.REMINDS.map((r) => `<option value="${r}" ${W.remind === r ? 'selected' : ''}>${E(t('pl.remind.' + r))}</option>`).join('')}</select></label>${W.sel.map((id) => cardHtml(id, T)).join('')}
      <p class="muted small">${E(t('pl.remindNote'))}</p></div>`;
  };
  const pickCount = () => Object.keys(W.picks).filter((k) => W.sel.includes(W.picks[k].c)).length;
  const adviceFoot = () => `<button class="btn tonal" data-act="plzBack">${E(t('pl.back'))}</button><button class="btn" id="plz-save" data-act="plzSave">${E(t('pl.save', { n: pickCount() }))}</button>`;
  const upd = () => { const b = document.getElementById('plz-save'); if (b) b.textContent = t('pl.save', { n: pickCount() }); const n = document.getElementById('plz-next'); if (n) n.textContent = t('pl.next') + ' (' + t('pl.chosen', { n: W.sel.length }) + ')'; };

  // ---- acties
  const need = (id) => Pl.items().find((x) => x.i === id);
  MV.act.plzOpen = () => { if (Pl.items().length) Pl.openOverview(); else { Pl.resetWiz(); Pl.openWizard(); } };
  MV.act.plzAdd = () => { Pl.resetWiz(); Pl.openWizard(); };
  MV.act.plzClose = () => { if (Pl.items().length) Pl.openOverview(); else MV.ui.closeModal(); };
  MV.act.plzFromStart = () => { const sel = document.querySelector('#view select[name=crop]'); Pl.resetWiz(sel && sel.value ? [sel.value] : []); Pl.openWizard(); };
  MV.act.plzFromCrop = (el) => { Pl.resetWiz([el.dataset.crop]); Pl.openWizard(); };
  MV.act.plzCrop = (el) => { const id = el.dataset.crop, i = W.sel.indexOf(id); if (i >= 0) W.sel.splice(i, 1); else W.sel.push(id); el.classList.toggle('on', i < 0); el.setAttribute('aria-pressed', String(i < 0)); upd(); };
  MV.inp = MV.inp || {}; MV.inp.plzSearch = (el) => { W.q = el.value; filterGrid(); };
  MV.act.plzPlace = (el) => { const p = el.dataset.p, i = W.places.indexOf(p); if (i >= 0 && W.places.length === 1) { MV.ui.toast(t('pl.empty.place')); return; } if (i >= 0) W.places.splice(i, 1); else W.places.push(p); Object.keys(W.per).forEach((k) => delete W.per[k]); W.init = {}; W.picks = {}; show(Pl.cropsHtml(), cropsFoot()); filterGrid(); };
  MV.act.plzNext = () => { if (!W.sel.length) { MV.ui.toast(t('pl.empty.sel')); return; } W.step = 'advice'; Object.keys(W.picks).forEach((k) => { if (!W.sel.includes(W.picks[k].c)) delete W.picks[k]; }); show(Pl.adviceHtml(), adviceFoot()); };
  MV.act.plzBack = () => { W.step = 'crops'; show(Pl.cropsHtml(), cropsFoot()); filterGrid(); };
  MV.act.plzResume = () => { if (W.step === 'advice') { show(Pl.adviceHtml(), adviceFoot()); } else { show(Pl.cropsHtml(), cropsFoot()); filterGrid(); } };
  const redraw = (cid) => { const el = document.querySelector(`[data-card="${cid}"]`); if (el) { el.outerHTML = cardHtml(cid, today()); } upd(); };
  MV.act.plzCropPlace = (el) => { const cid = el.dataset.crop, p = el.dataset.p; const cur = placesOf(cid).slice(); const i = cur.indexOf(p); if (i >= 0 && cur.length === 1) { MV.ui.toast(t('pl.empty.place')); return; } if (i >= 0) cur.splice(i, 1); else cur.push(p); W.per[cid] = cur; W.reinit[cid] = true; redraw(cid); };
  MV.chg = MV.chg || {};
  MV.chg.plzPick = (el) => {
    const key = el.dataset.key; const parts = key.split('|'); const cid = parts[0]; const c = cropOf(cid); if (!c) return;
    if (el.checked) { const adv = Pl.advice(c, placesOf(cid), today()); const m = adv.moments.find((x) => x.key === key); const cu = (W.custom[cid] || []).find((x) => `${cid}|${x.k}|${x.d}` === key);
      if (m) W.picks[key] = { c: cid, k: m.kind, d: m.date, p: m.places.slice() }; else if (cu) W.picks[key] = { c: cid, k: cu.k, d: cu.d, p: cu.p.slice(), custom: true }; } else delete W.picks[key];
    const lab = el.closest('.plz-m'); if (lab) lab.classList.toggle('on', el.checked); upd();
  };
  MV.chg.plzRemind = (el) => { const r = +el.value; W.remind = Pl.REMINDS.includes(r) ? r : 3; };
  MV.act.plzCustomAdd = (el) => {
    const cid = el.dataset.crop; const card = document.querySelector(`[data-card="${cid}"]`); if (!card) return; const d = card.querySelector('[data-cdate]').value, k = card.querySelector('[data-ckind]').value;
    if (!isoOk(d) || d < today()) { MV.ui.toast(t('pl.custom.err')); return; } if (!Pl.KINDS.includes(k)) return; const list = W.custom[cid] = W.custom[cid] || []; if (!list.some((x) => x.d === d && x.k === k)) list.push({ k, d, p: placesOf(cid).slice() });
    W.picks[`${cid}|${k}|${d}`] = { c: cid, k, d, p: placesOf(cid).slice(), custom: true }; redraw(cid);
  };
  MV.act.plzSave = async () => {
    const picks = Object.keys(W.picks).map((k) => W.picks[k]).filter((p) => W.sel.includes(p.c)); if (!picks.length) { MV.ui.toast(t('pl.empty.pick')); return; }
    const cur = Pl.items(); let added = 0, dupes = 0, full = false;
    picks.sort((a, b) => (a.d < b.d ? -1 : 1)).forEach((p) => { const ex = cur.find((x) => x.c === p.c && x.k === p.k && x.d === p.d); if (ex) { dupes++; p.p.forEach((pl) => { if (!ex.p.includes(pl)) ex.p.push(pl); }); return; } if (cur.length >= MAX) { full = true; return; } cur.push({ i: uid(), c: p.c, p: p.p.slice(), k: p.k, d: p.d, r: W.remind, s: 0 }); added++; });
    await Pl.save(cur); if (added) MV.ui.toast(t('pl.toast.added', { n: added })); else if (dupes) MV.ui.toast(t('pl.toast.dupe')); if (full) MV.ui.toast(t('pl.toast.limit', { n: MAX }), 'warn');
    W.picks = {}; W.init = {}; W.sel = []; W.custom = {}; if (MV.render) MV.render({ keepScroll: true }); Pl.openOverview();
  };
  // ---- Nu starten: de gekozen plek wordt bij de nieuwe plant bewaard (accountvoorkeuren: plantPlace). De app heeft geen eigen plekveld; de plek is informatie, de planning van de plant verandert er niet door.
  const PENDK = 'mv.pl.pending', PEND_MS = 3 * 3600e3, PP_MAX = 200;
  const plantIds = () => ((st() && st().plants) || []).map((x) => x && x.$id).filter(Boolean);
  Pl.pending = function () { try { const v = JSON.parse(localStorage.getItem(PENDK) || 'null'); if (!v) return null; if (typeof v.c !== 'string' || !Pl.PLACES.includes(v.p) || !Array.isArray(v.ids) || !(Date.now() - v.at < PEND_MS)) { localStorage.removeItem(PENDK); return null; } return v; } catch (e) { return null; } };
  Pl.plantPlaces = () => { const p = PR(); const m = p && p.ready && p.ready() ? p.get('plantPlace', {}) : {}; return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; };
  Pl.placeOf = (id) => { const v = Pl.plantPlaces()[id]; return Pl.PLACES.includes(v) ? v : null; };
  Pl.setPlace = async function (id, place) {
    const p = PR(); if (!p || !p.save || !p.ready || !p.ready() || typeof id !== 'string' || !id) return false; const m = Object.assign({}, Pl.plantPlaces());
    if (place && !Pl.PLACES.includes(place)) return false;   // een ongeldige plek wijzigt niets
    if (place) { delete m[id]; m[id] = place; } else delete m[id]; const keys = Object.keys(m); while (keys.length > PP_MAX) delete m[keys.shift()];
    await p.save({ plantPlace: m }); return true;
  };
  Pl.claim = function () {   // een nieuwe plant van het gewas dat je via de planner startte krijgt de gekozen plek
    const pd = Pl.pending(); if (!pd) return false; const p = PR(); if (!(p && p.ready && p.ready())) return false;
    const np = ((st() && st().plants) || []).find((x) => x && x.cropId === pd.c && x.$id && !pd.ids.includes(x.$id)); if (!np) return false;
    try { localStorage.removeItem(PENDK); } catch (e) { /* ignore */ } Pl.setPlace(np.$id, pd.p); return true;
  };
  function goStart(it, place) { try { localStorage.setItem(PENDK, JSON.stringify({ c: it.c, p: place, ids: plantIds(), at: Date.now() })); } catch (e) { /* ignore */ } MV.ui.closeModal(); location.hash = startHref(it); }
  MV.act.plzStart = (el) => {
    const it = need(el.dataset.id); if (!it) return; const places = it.p.filter((x) => Pl.PLACES.includes(x)); if (places.length <= 1) { goStart(it, places[0] || 'ground'); return; }
    MV.ui.modal({ title: t('pl.start.where'), cls: 'plz-sheet', body: `<p class="muted">${E(t('pl.start.where.p'))}</p><div class="group">${places.map((x) => `<button type="button" class="row link-row" data-act="plzStartAt" data-id="${E(it.i)}" data-p="${x}"><span class="row-main"><b>${E(t('pl.place.' + x))}</b></span>${ic('chevron-r', 16)}</button>`).join('')}</div>`, foot: `<button class="btn tonal" data-act="closeModal">${E(t('pl.back'))}</button>` });
  };
  MV.act.plzStartAt = (el) => { const it = need(el.dataset.id); if (!it || !Pl.PLACES.includes(el.dataset.p)) return; goStart(it, el.dataset.p); };
  MV.act.plzPlantPlace = (el) => {
    const pid = el.dataset.plant; const cur = Pl.placeOf(pid);
    MV.ui.modal({ title: t('pl.place.title'), cls: 'plz-sheet', body: `<p class="muted">${E(t('pl.place.intro'))}</p><div class="group">${Pl.PLACES.map((x) => `<button type="button" class="row link-row" data-act="plzSetPlace" data-plant="${E(pid)}" data-p="${x}"><span class="row-main"><b>${E(t('pl.place.' + x))}</b></span>${cur === x ? '<span class="chip tint">✓</span>' : ''}</button>`).join('')}${cur ? `<button type="button" class="row link-row" data-act="plzSetPlace" data-plant="${E(pid)}" data-p=""><span class="row-main"><b>${E(t('pl.place.none'))}</b></span></button>` : ''}</div>`, foot: `<button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
  };
  MV.act.plzSetPlace = async (el) => { await Pl.setPlace(el.dataset.plant, el.dataset.p || ''); MV.ui.closeModal(); MV.ui.toast(t('pl.place.saved')); if (MV.render) MV.render({ keepScroll: true }); };
  // ---- datum van een moment wijzigen
  Pl.dateFit = function (it, d) {   // true/false = binnen/buiten de geadviseerde periode; null = geen oordeel mogelijk
    const c = cropOf(it.c), T = today(); if (!c || !isoOk(d) || diff(d, T) > 360) return null; const ms = []; it.p.forEach((x) => Pl.moments(c, x, T).forEach((m) => { if (m.kind === it.k) ms.push(m); }));
    return ms.length ? ms.some((m) => d >= m.winStart && d <= m.winEnd) : null;
  };
  let editFromHome = false;
  MV.act.plzEdit = (el) => {
    const it = need(el.dataset.id); if (!it) return; editFromHome = !document.querySelector('#modal .plz-over'); const c = cropOf(it.c), T = today(), val = it.d >= T ? it.d : T;
    MV.ui.modal({ title: t('pl.edit.title'), cls: 'plz-sheet', body: `<div class="plz-edit"><div class="plz-main"><b>${E(cname(c, it.c))}</b><small class="muted">${E(t('pl.kind.' + it.k))} · ${E(it.p.map((x) => t('pl.place.' + x)).join(' · '))}</small><small class="muted">${E(t('pl.edit.current', { d: fmtY(it.d) }))}</small></div>
      <label>${E(t('pl.edit.date'))}<input type="date" id="plz-edit-date" min="${E(T)}" max="${E(add(T, 730))}" value="${E(val)}" data-change="plzEditDate" data-id="${E(it.i)}"></label>
      <div class="note mid" id="plz-edit-warn" style="display:none">${ic('alert', 18)}<p>${E(t('pl.edit.out'))}</p></div><div class="note high" id="plz-edit-err" style="display:none"><p>${E(t('pl.edit.err'))}</p></div></div>`,
      foot: `<button class="btn tonal" data-act="plzEditCancel">${E(t('pl.back'))}</button><button class="btn" data-act="plzEditSave" data-id="${E(it.i)}">${E(t('pl.edit.save'))}</button>` });
    MV.chg.plzEditDate(document.getElementById('plz-edit-date'));
  };
  MV.chg = MV.chg || {};
  MV.chg.plzEditDate = (el) => { if (!el) return; const it = need(el.dataset.id); const w = document.getElementById('plz-edit-warn'), e = document.getElementById('plz-edit-err'); if (e) e.style.display = 'none'; if (w) w.style.display = it && Pl.dateFit(it, el.value) === false ? '' : 'none'; };
  const afterEdit = () => { if (editFromHome) MV.ui.closeModal(); else Pl.openOverview(); if (MV.render) MV.render({ keepScroll: true }); };
  MV.act.plzEditCancel = () => { if (editFromHome) MV.ui.closeModal(); else Pl.openOverview(); };
  MV.act.plzEditSave = async (el) => {
    const inp = document.getElementById('plz-edit-date'), d = inp && inp.value, T = today(), err = document.getElementById('plz-edit-err');
    if (!isoOk(d) || d < T || diff(d, T) > 730) { if (err) err.style.display = ''; return; }
    const list = Pl.items(), it = list.find((x) => x.i === el.dataset.id); if (!it) { MV.ui.closeModal(); return; }
    if (it.d !== d) { it.d = d; it.m = (it.m || 0) + 1; await Pl.save(list); } MV.ui.toast(t('pl.toast.dateChanged', { d: fmt(d) })); afterEdit();
  };
  MV.act.plzSnooze = async (el) => { const list = Pl.items(); const it = list.find((x) => x.i === el.dataset.id); if (!it) return; const base = it.d < today() ? today() : it.d; it.d = add(base, 7); it.m = (it.m || 0) + 1; await Pl.save(list); MV.ui.toast(t('pl.toast.snoozed', { d: fmt(it.d) })); refresh(); };
  MV.act.plzDone = async (el) => { const list = Pl.items(); const it = list.find((x) => x.i === el.dataset.id); if (!it) return; it.s = it.s ? 0 : 1; await Pl.save(list); refresh(); };
  MV.act.plzDel = async (el) => { const list = Pl.items().filter((x) => x.i !== el.dataset.id); await Pl.save(list); MV.ui.toast(t('pl.toast.deleted')); refresh(); };
  const refresh = () => { if (document.querySelector('#modal .plz-over')) Pl.openOverview(); if (MV.render) MV.render({ keepScroll: true }); };
  // ---- "hoe komt dit advies tot stand"
  const HOW = [
    ['RHS – Vegetables in greenhouses', 'https://www.rhs.org.uk/vegetables/growing-in-greenhouse', 'green'], ['RHS – When to sow tomatoes for the earliest crops', 'https://www.rhs.org.uk/advice/grow-your-own/features/when-to-sow-tomatoes', 'green'],
    ['KNMI – Laatste nachtvorst valt steeds vroeger', 'https://www.knmi.nl/over-het-knmi/nieuws/laatste-nachtvorst-valt-steeds-vroeger', 'green'], ['EcoTuinen – Koudbak en onverwarmde kas', 'https://ecotuinen.com/kennisbank/eetbare-tuin/koud-kas-onverwarmd', 'orange'],
    ['Tuinkassenwinkel – Teeltmogelijkheden in de kas', 'https://www.tuinkassenwinkel.nl/info-over-kweken/teeltmogelijkheden-in-de-kas.html', 'orange'], ['Greenhouse Stores – When to plant tomatoes in an unheated greenhouse', 'https://www.greenhousestores.co.uk/blog/when-to-plant-tomatoes-in-an-unheated-greenhouse/', 'orange']];
  MV.act.plzHow = (el) => {
    const cid = el.dataset.crop; const hasSrc = MV.sources && typeof MV.sources.open === 'function' && MV.sources.data && MV.sources.keyOf && MV.sources.keyOf(cid);
    MV.ui.modal({ title: t('pl.how'), cls: 'plz-sheet', body: `<div class="plz-how"><p>${E(t('pl.how.p1'))}</p><p>${E(t('pl.how.p2', { d: fmt(Pl.frostFor(+today().slice(0, 4))) }))}</p><p>${E(t('pl.how.p3'))}</p><p>${E(t('pl.how.p4'))}</p><p>${E(t('pl.place.balcony.hint'))}</p><p>${E(t('pl.place.windowsill.hint'))}</p><h3 class="cl-h">${E(t('pl.how.src'))}</h3>
      <ul class="plz-src">${HOW.map((s) => `<li><span class="chip ${s[2] === 'green' ? 'tint' : 'warn'}">${E(t('pl.how.lvl.' + s[2]))}</span> <a href="${E(s[1])}" target="_blank" rel="noopener noreferrer">${E(s[0])}</a></li>`).join('')}</ul></div>`,
      foot: `<button class="btn tonal" data-act="plzResume">${E(t('pl.back'))}</button>${hasSrc ? `<button class="btn tonal" data-act="plzSrc" data-crop="${E(cid)}">${E(t('src.overview'))}</button>` : ''}` });
  };
  MV.act.plzSrc = (el) => { try { MV.sources.open(el.dataset.crop, 'zaaien'); } catch (e) { /* ignore */ } };

  // ------------------------------------------------------------------ in de app tekenen
  function homeHtml(T) {
    const items = Pl.items(); const dueL = Pl.due(T); const act = items.map((it) => ({ it, s: Pl.statusOf(it, T) })).filter((x) => x.s.code !== 'done' && x.s.code !== 'started' && x.s.code !== 'missed');
    if (!items.length) { const plants = (st() && st().plants) || []; if (plants.length > 2) return ''; return `<section class="card plz-invite" data-ext="plhome"><div class="sec-head"><h2>${E(t('pl.home.invite.t'))}</h2></div><p class="muted">${E(t('pl.home.invite.p'))}</p><button type="button" class="btn tonal sm" data-act="plzOpen">${ic('calendar', 16)}<span>${E(t('pl.home.invite.btn'))}</span></button></section>`; }
    if (!act.length) return '';
    const rows = (dueL.length ? dueL : act.sort((a, b) => (a.it.d < b.it.d ? -1 : 1))).slice(0, 3); const more = (dueL.length ? dueL.length : act.length) - rows.length;
    return `<section class="sec" data-ext="plhome"><div class="sec-head"><h2>${E(t(dueL.length ? 'pl.home.due' : 'pl.home.next'))}</h2><button type="button" class="btn plain sm" data-act="plzOpen">${E(t('pl.act.open'))}</button></div><div class="group plz-home">${rows.map((x) => rowHtml(x.it, T)).join('')}</div>${more > 0 ? `<small class="muted">${E(t('pl.more', { n: more }))}</small>` : ''}</section>`;
  }
  Pl.homeHtml = homeHtml;
  let migrated = false;
  MV.onRender(function () {
    const route = document.body.dataset.route || ''; const page = document.querySelector('#view .page'); if (!page || !st()) return; const p = PR(); const T = today();
    if (!migrated && p && p.ready && p.ready()) { migrated = true; const loc = lget(LSK, null); if (Array.isArray(loc) && loc.length && p.get('plans', null) == null) Pl.save(loc); }
    Pl.claim();
    if (route === 'plant' && !page.querySelector('[data-ext=plantplace]') && p && p.ready && p.ready()) {
      const m = /#\/plant\/([^/?#]+)/.exec(location.hash); const pid = m && decodeURIComponent(m[1]); const title = page.querySelector('.ph-title');
      if (pid && title) { const anchor = page.querySelector('[data-ext=varrow]') || title; const cur = Pl.placeOf(pid);
        anchor.insertAdjacentHTML('afterend', `<div class="var-row" data-ext="plantplace"><span class="var-lbl">${E(t('pl.place.row'))}</span>${cur ? `<button type="button" class="chip tint var-chip" data-act="plzPlantPlace" data-plant="${E(pid)}">${E(t('pl.place.' + cur))}</button><button type="button" class="btn plain sm" data-act="plzPlantPlace" data-plant="${E(pid)}">${E(t('pl.place.change'))}</button>` : `<button type="button" class="btn tonal sm" data-act="plzPlantPlace" data-plant="${E(pid)}">${ic('plus', 14)}<span>${E(t('pl.place.pick'))}</span></button>`}</div>`); }
    }
    if (route === 'home' && !page.querySelector('[data-ext=plhome]')) { const h = homeHtml(T); if (h) { const wx = page.querySelector('.wx'); if (wx) wx.insertAdjacentHTML('afterend', h); else { const hd = page.querySelector('header, .page-head'); if (hd) hd.insertAdjacentHTML('afterend', h); else page.insertAdjacentHTML('afterbegin', h); } } }
    if (route === 'home' && !Pl._toasted && p && p.ready && p.ready()) { Pl._toasted = true; let last = null; try { last = localStorage.getItem(TOASTK); } catch (e) { /* ignore */ } const d = Pl.due(T);
      if (d.length && last !== T) { try { localStorage.setItem(TOASTK, T); } catch (e) { /* ignore */ } const names = d.slice(0, 3).map((x) => cname(cropOf(x.it.c), x.it.c)).join(', ') + (d.length > 3 ? '…' : ''); MV.ui.toast(t('pl.toast.due', { names })); } }
    if (route === 'start' && !page.querySelector('[data-ext=plstart]')) { const row = page.querySelector('.title-row'); if (row) row.insertAdjacentHTML('afterend', `<section class="plz-start" data-ext="plstart"><p class="muted">${E(t('pl.start.p'))}</p><button type="button" class="btn tonal sm" data-act="plzFromStart">${ic('calendar', 16)}<span>${E(t('pl.start.btn'))}</span></button></section>`); }
    if (route === 'start' && !page.querySelector('[data-ext=plstartplace]')) { const pd = Pl.pending(); if (pd) { const anchor = page.querySelector('[data-ext=plstart]') || page.querySelector('.title-row'); if (anchor) anchor.insertAdjacentHTML('afterend', `<p class="muted small" data-ext="plstartplace">${E(t('pl.start.place', { place: t('pl.place.' + pd.p), crop: cname(cropOf(pd.c), pd.c) }))}</p>`); } }
    if (route === 'crop') { const m = /#\/crop\/([^/?#]+)/.exec(location.hash); const host = page.querySelector('.crop-page .hero-main, .hero-main'); if (m && host && !host.querySelector('[data-ext=plcrop]')) host.insertAdjacentHTML('beforeend', `<button type="button" class="btn tonal sm plz-cropbtn" data-ext="plcrop" data-act="plzFromCrop" data-crop="${E(decodeURIComponent(m[1]))}">${ic('calendar', 14)}<span>${E(t('pl.crop.btn'))}</span></button>`); }
    if (route === 'settings' && !page.querySelector('[data-ext=plprof]')) {
      const anchor = page.querySelector('[data-ext=ctbtn]') || page.querySelector('[data-ext=srcbtn]') || page.querySelector('[data-ext=ver]'); const n = Pl.items().filter((x) => !x.s).length;
      const html = `<section class="sec" data-ext="plprof"><div class="group"><button class="row link-row" type="button" data-act="plzOpen"><span class="row-ic">${ic('calendar', 18)}</span><div class="row-main"><b>${E(t('pl.title'))}${n ? ` <span class="chip tint">${E(t('pl.moments', { n }))}</span>` : ''}</b><small class="muted">${E(t('pl.profile.sub'))}</small></div>${ic('chevron-r', 16)}</button></div></section>`;
      if (anchor) anchor.insertAdjacentHTML('afterend', html); else page.insertAdjacentHTML('beforeend', html);
    }
  });
})();
