/* homeadd.js - versie 2.9.4 (vervangt de versie van 2.9.3): "Mijn plantvriendjes" op Home en de plantkaarten in Mijn tuin.
   Wat het doet (op basis van jouw screenshots, zonder je schermbestanden te kennen):
   1. SORTEREN  De plantvriendjes op Home staan op volgorde van het aantal taken dat vandaag of al verlopen is (meeste eerst; bij gelijk aantal de oudste taak eerst, daarna je eigen volgorde).
      Dat gebeurt één keer per bezoek aan Home. Vink je een taak af, dan springen de kaarten niet; opnieuw openen van Home sorteert weer.
   2. BOLLETJE  Elke plant met taken krijgt rechtsboven op de kaart een bolletje met het aantal. Kleur: de meest gebruikte potkleur uit je screenshot (#C4704F), geen rood. Hetzelfde in Mijn tuin.
   3. RONDLOPEN  Scroll je door de rij, dan kom je na de laatste kaart weer bij de eerste (en andersom). Alleen als de kaarten niet op het scherm passen.
   4. NIEUWE PLANT  Staan er plantvriendjes, dan verdwijnt de grote kaart "Nieuwe plant" uit de rij en staat er een klein, rustig plus-knopje (met een miniatuurpotje) naast de titel. Zonder plantvriendjes blijft de eigen lege toestand van de app staan.
   Taken: de app heeft geen taken-functie die ik ken. Daarom lees ik de taakregels uit de weergave van Home (de lijst Vandaag te doen): een regel telt als er een plant-id in staat (data-attributen of link) en een datum zoals (18 dec). Is er geen bruikbare bron, dan zijn er geen bolletjes en geen sortering, en meldt de Testlab-kaart "Taakbolletjes" waarom.
   Verandert niets aan je gegevens. Zonder plantkaarten op de pagina doet dit bestand niets. */
(function () {
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const st = () => MV.store; const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const PLANT = 'a[href^="#/plant/"]'; const START = 'a[href^="#/start"]';
  const H = MV.homeadd = { version: '2.9.4', runs: 0, POT: '#C4704F', order: null, orderSig: '', lastRoute: null, counts: {}, source: 'none', info: { rows: 0, matched: 0, with: 0, plants: 0 } };
  const pad = (n) => String(n).padStart(2, '0'); const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => { const x = U.today ? U.today() : iso(new Date()); return /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : iso(new Date()); };
  const parse = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12); const addD = (s, n) => iso(new Date(parse(s).getTime() + n * 864e5)); const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
  const idOfHref = (h) => { const m = /#\/plant\/([^/?#&]+)/.exec(h || ''); return m ? decodeURIComponent(m[1]) : null; };

  // ------------------------------------------------------------------ taken: lezen uit de weergave van Home
  const MON = {}; const monthMap = () => { if (MON.__lang === lang()) return MON; Object.keys(MON).forEach((k) => delete MON[k]); [lang(), 'nl', 'en', 'de', 'fr', 'es'].forEach((l) => { for (let m = 1; m <= 12; m++) { ['short', 'long'].forEach((w) => { try { const v = new Intl.DateTimeFormat(l, { month: w }).format(new Date(2027, m - 1, 15)).toLowerCase().replace(/\./g, ''); MON[v] = m; MON[v.slice(0, 3)] = MON[v.slice(0, 3)] || m; } catch (e) { /* ignore */ } }); } }); MON.__lang = lang(); return MON; };
  const DATE_RE = /\((\d{1,2})\s+([A-Za-zÀ-ÿ.]{3,12})\)/; const LATE_RE = /te laat|overdue|\blate\b|verlopen|überfällig|en retard|atrasad/i; const NOW_RE = /vandaag|today|heute|aujourd|\bhoy\b/i;
  const dateOf = (text, T) => {
    const m = DATE_RE.exec(text); if (m) { const mon = monthMap()[m[2].toLowerCase().replace(/\./g, '')]; if (mon) { const ty = +T.slice(0, 4); let best = null; [ty - 1, ty, ty + 1].forEach((y) => { const c = `${y}-${pad(mon)}-${pad(+m[1])}`; if (iso(parse(c)) !== c) return; if (best == null || Math.abs(diff(c, T)) < Math.abs(diff(best, T))) best = c; }); if (best) return best; } }
    if (LATE_RE.test(text)) return addD(T, -1); if (NOW_RE.test(text)) return T; return null;
  };
  const plantIds = () => { const S = st(); return new Set(((S && S.plants) || []).map((p) => String((p && (p.$id || p.id)) || '')).filter(Boolean)); };
  // een taakregel hoort bij precies één plant: een element dat meerdere planten bevat (zoals de hele pagina of de plantenrij) is geen taakregel
  const findId = (el, ids) => {
    const found = new Set(); const test = (n) => { if (!n.attributes) return; for (let i = 0; i < n.attributes.length; i++) { const v = n.attributes[i].value; if (ids.has(v)) found.add(v); else { const h = idOfHref(v); if (h && ids.has(h)) found.add(h); } } };
    test(el); const all = el.querySelectorAll('*'); if (all.length > 80) return null; for (let i = 0; i < all.length; i++) test(all[i]);
    return found.size === 1 ? Array.from(found)[0] : null;
  };
  H.read = function (root) {
    const ids = plantIds(); const T = today(); const info = { rows: 0, matched: 0, with: 0, plants: ids.size }; const out = {}; if (!root || !ids.size) return { out, info };
    // een taakregel heeft geen koppen en is geen sectie
    const cand = []; root.querySelectorAll('*').forEach((el) => { const tx = el.textContent || ''; if (tx.length > 300 || tx.length < 3) return; if (/^(SECTION|HEADER|MAIN|NAV|ASIDE|FORM|H1|H2|H3)$/.test(el.tagName) || el.querySelector('h1,h2,h3,section,header')) return; if (!DATE_RE.test(tx) && !LATE_RE.test(tx) && !NOW_RE.test(tx)) return; if (!findId(el, ids)) return; cand.push(el); });
    const rows = cand.filter((el) => { for (const c of cand) if (c !== el && el.contains(c)) return false; return true; });
    info.rows = rows.length; rows.forEach((el) => { const id = findId(el, ids); const d = dateOf(el.textContent || '', T); info.matched++; if (!d || d > T) return; const o = out[id] = out[id] || { n: 0, first: d }; o.n++; if (d < o.first) o.first = d; });
    info.with = Object.keys(out).length; return { out, info };
  };
  H.compute = function () {
    const route = document.body.dataset.route || ''; let root = null; let source = 'none';
    if (route === 'home') { root = document.querySelector('#view'); source = 'home-live'; }
    else if (MV.views && typeof MV.views.home === 'function') { try { const html = MV.views.home(); if (typeof html === 'string') { const tpl = document.createElement('template'); tpl.innerHTML = html; root = tpl.content; source = 'home-html'; } } catch (e) { root = null; } }
    const r = H.read(root); H.counts = r.out; H.info = r.info; H.source = r.info.rows ? source : 'none'; return r.out;
  };
  let cacheAt = 0, cacheRoute = ''; const counts = () => { const route = document.body.dataset.route || ''; if (Date.now() - cacheAt > 1500 || cacheRoute !== route) { H.compute(); cacheAt = Date.now(); cacheRoute = route; } return H.counts; };
  H.diag = () => t('ph.diag.line', { source: H.source === 'none' ? t('ph.diag.none') : H.source, plants: H.info.plants, rows: H.info.rows, matched: H.info.matched, with: H.info.with });

  // ------------------------------------------------------------------ kaarten vinden
  const cardOf = (el) => !!el && el.nodeType === 1 && (el.matches(PLANT) || el.querySelectorAll(PLANT).length === 1);
  const cardId = (el) => { const a = el.matches(PLANT) ? el : el.querySelector(PLANT); return a ? idOfHref(a.getAttribute('href')) : null; };
  H.scroller = function (root) {
    const all = Array.prototype.slice.call(root.querySelectorAll('*')).filter((el) => { const cs = getComputedStyle(el); if (cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') return false; const kids = Array.prototype.slice.call(el.children).filter((k) => !(k.dataset && k.dataset.clone)); const cards = kids.filter(cardOf); return cards.length >= 1 && kids.length - cards.length <= 2; });
    return all.filter((x) => !all.some((o) => o !== x && x.contains(o)))[0] || null;
  };
  const addLike = (el) => !!el && el.nodeType === 1 && !cardOf(el) && (el.matches(START) || !!el.querySelector(START) || (el.dataset && el.dataset.ext === 'phadd') || /start|new|add/i.test((el.dataset && el.dataset.act) || '') || /(^|\s)(\+|nieuw|new|neue|nouvel|nuev)/i.test((el.textContent || '').trim()));
  H.badge = (n) => `<span class="ph-badge" data-n="${n}" role="img" aria-label="${E(t(n === 1 ? 'ph.badge.one' : 'ph.badge.many', { n }))}">${n > 99 ? '99+' : n}</span>`;

  // ------------------------------------------------------------------ rondlopende rij
  H.unloop = function (sc) { sc.querySelectorAll('[data-clone]').forEach((c) => c.remove()); if (sc._phScroll) { sc.removeEventListener('scroll', sc._phScroll); sc._phScroll = null; } H._setW = 0; };
  H.loop = function (sc, originals) {
    H.unloop(sc); if (originals.length < 2) return false; const first = originals[0]; const last = originals[originals.length - 1];
    const natural = last.offsetLeft + last.offsetWidth - first.offsetLeft; if (natural <= sc.clientWidth + 8) return false;   // alles past al op het scherm: niet rondlopen
    // geen inert op de kopieën: je moet er een kunnen aantikken. Ze zijn wel verborgen voor schermlezers en niet bereikbaar met het toetsenbord.
    const mk = (src) => { const c = src.cloneNode(true); c.dataset.clone = '1'; c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); c.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach((x) => x.setAttribute('tabindex', '-1')); if (c.matches('a,button')) c.setAttribute('tabindex', '-1'); delete c.dataset.ext; return c; };
    const before = originals.map(mk), after = originals.map(mk); before.forEach((c) => sc.insertBefore(c, first)); after.forEach((c) => sc.appendChild(c));
    const W = after[0].offsetLeft - first.offsetLeft;   // breedte van één set kaarten, inclusief tussenruimte
    if (!(W > sc.clientWidth)) { H.unloop(sc); return false; }
    H._setW = W; sc.style.scrollBehavior = 'auto'; sc.scrollLeft = W;   // de eerste echte kaart staat op dezelfde plek als voorheen
    let busy = false; const fn = () => {
      if (busy) return; const s = sc.scrollLeft; let d = 0; if (s < W * 0.5) d = W; else if (s >= W * 1.5) d = -W; if (!d) return;   // [0,5 W; 1,5 W): hierbinnen blijft hij; precies op de rand springt hij terug
      busy = true; const snap = sc.style.scrollSnapType; sc.style.scrollSnapType = 'none'; sc.style.scrollBehavior = 'auto'; sc.scrollLeft += d; H.jumps = (H.jumps || 0) + 1;
      requestAnimationFrame(() => { sc.style.scrollSnapType = snap; busy = false; });
    };
    sc._phScroll = fn; sc.addEventListener('scroll', fn, { passive: true }); return true;
  };

  // ------------------------------------------------------------------ Home: sorteren, bolletjes, rondlopen, knopje
  const miniBtn = () => `<a class="ph-mini" href="#/start" data-ext="phmini" aria-label="${E(t('ph.add.aria'))}" title="${E(t('ph.add'))}"><svg class="ph-mini-pot" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 9.5V6.6" stroke="#6FAF7B" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M12 6.8c-1.6-2.2-3.8-2-5-1 1.3 1.5 3.3 1.9 5 1z" fill="#6FAF7B"/><path d="M12 6.8c1.6-2.2 3.8-2 5-1-1.3 1.5-3.3 1.9-5 1z" fill="#8DCB9C"/><path d="M5.5 10h13l-1.3 8.4a1.6 1.6 0 0 1-1.6 1.4H8.4a1.6 1.6 0 0 1-1.6-1.4z" fill="#C4704F"/><rect x="4.7" y="8.6" width="14.6" height="2.4" rx="1.1" fill="#D98A68"/><circle cx="10" cy="14.6" r=".9" fill="#2A1710"/><circle cx="14" cy="14.6" r=".9" fill="#2A1710"/><path d="M10.4 16.7q1.6 1 3.2 0" stroke="#2A1710" stroke-width=".9" stroke-linecap="round" fill="none"/></svg><svg class="ph-mini-plus" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg></a>`;
  const headOf = (sc) => { let n = sc; for (let up = 0; up < 4 && n; up++) { let p = n.previousElementSibling; while (p) { if (p.matches && (p.matches('h1,h2,h3,header,.sec-head') || p.querySelector('h1,h2,h3'))) return p; p = p.previousElementSibling; } n = n.parentElement; } return null; };
  const sigOf = (list, c) => list.map((id) => id + ':' + ((c[id] && c[id].n) || 0)).join(',') + '|' + lang() + '|' + Math.round(window.innerWidth / 40);
  H.applyHome = function () {
    const root = document.querySelector('#view'); if (!root) return; const sc = H.scroller(root); if (!sc) return;
    const cards = Array.prototype.slice.call(sc.children).filter((k) => !(k.dataset && k.dataset.clone) && cardOf(k)); const ids = cards.map(cardId); const C = counts();
    // volgorde: één keer per bezoek aan Home (of als de planten veranderen)
    const idSig = ids.slice().sort().join(','); const haveC = Object.keys(C).length > 0; const newVisit = H.lastRoute !== 'home' || !H.order || H.orderSig !== idSig || (haveC && !H._orderCounted);
    if (newVisit) { const idx = {}; ids.forEach((id, i) => { idx[id] = i; }); H.order = ids.slice().sort((a, b) => { const ca = C[a], cb = C[b]; const na = ca ? ca.n : 0, nb = cb ? cb.n : 0; if (na !== nb) return nb - na; if (na && ca.first !== cb.first) return ca.first < cb.first ? -1 : 1; return idx[a] - idx[b]; }); H.orderSig = idSig; H._orderCounted = haveC; }
    const sig = sigOf(H.order, C);
    const head = headOf(sc); const done = sc.dataset.phSig === sig && (!head || head.querySelector('[data-ext=phmini]')) && !Array.prototype.some.call(sc.children, (k) => addLike(k) && !(k.dataset && k.dataset.clone)); if (done) return;
    const obs = H._obs; if (obs) obs.disconnect();
    try {
      H.unloop(sc); const sorted = H.order.map((id) => cards[ids.indexOf(id)]).filter(Boolean); Array.prototype.slice.call(sc.children).forEach((k) => { if (addLike(k)) k.remove(); });
      sorted.forEach((c) => sc.appendChild(c));
      sorted.forEach((c) => { c.classList.add('ph-card'); const old = c.querySelector(':scope > .ph-badge, .ph-badge'); if (old) old.remove(); const n = (C[cardId(c)] && C[cardId(c)].n) || 0; if (n > 0) c.insertAdjacentHTML('beforeend', H.badge(n)); });
      if (head && !head.querySelector('[data-ext=phmini]')) { const h = head.matches('h1,h2,h3') ? head : head.querySelector('h1,h2,h3'); if (h) { let w = h.parentElement && h.parentElement.classList.contains('ph-title-wrap') ? h.parentElement : null; if (!w) { w = document.createElement('div'); w.className = 'ph-title-wrap'; h.parentNode.insertBefore(w, h); w.appendChild(h); } w.insertAdjacentHTML('beforeend', miniBtn()); } }
      sc.dataset.phSig = sig; sc.classList.add('ph-row'); sc.scrollLeft = 0; H.loop(sc, sorted);
    } finally { if (obs) obs.observe(document.body, { childList: true, subtree: true }); }
  };

  // ------------------------------------------------------------------ Mijn tuin: bolletjes
  const gardenCards = (root) => {
    const groups = {}; root.querySelectorAll(PLANT).forEach((a) => { const id = idOfHref(a.getAttribute('href')); if (id) (groups[id] = groups[id] || []).push(a); });
    const out = {}; Object.keys(groups).forEach((id) => {
      let card = groups[id][0]; const others = (el) => Array.prototype.some.call(el.querySelectorAll(PLANT), (a) => idOfHref(a.getAttribute('href')) !== id);
      // klim naar de hele kaart, maar stop bij het element dat in een raster of rij met kaarten zit (ook bij één enkele plant)
      const collection = (p) => { const cs = getComputedStyle(p); return cs.display === 'grid' || cs.display === 'inline-grid' || ((cs.display === 'flex' || cs.display === 'inline-flex') && cs.flexWrap !== 'nowrap'); };
      for (let up = 0; up < 5; up++) { const p = card.parentElement; if (!p || p === root || p.id === 'view' || p.classList.contains('page') || collection(p) || others(p) || p.querySelector('h1,h2') || p.getBoundingClientRect().height > 360) break; card = p; }
      out[id] = card;
    }); return out;
  };
  H.applyGarden = function () {
    const root = document.querySelector('#view'); if (!root) return; const C = counts(); const cards = gardenCards(root); const obs = H._obs; if (obs) obs.disconnect();
    try { Object.keys(cards).forEach((id) => { const c = cards[id]; const n = (C[id] && C[id].n) || 0; if (c.dataset.phb === String(n)) return; c.dataset.phb = String(n); c.classList.add('ph-card'); const old = c.querySelector('.ph-badge'); if (old) old.remove(); if (n > 0) c.insertAdjacentHTML('beforeend', H.badge(n)); }); }
    finally { if (obs) obs.observe(document.body, { childList: true, subtree: true }); }
  };

  // ------------------------------------------------------------------ Testlab: diagnose
  H.applyDiag = function () {
    const S = st(); const ok = S && (S.isAdmin || (S.user && (S.user.labels || []).some((l) => l === 'admin' || l === 'tester'))); const page = document.querySelector('#view .page'); if (!ok || !page || page.querySelector('[data-ext=phdiag]')) return;
    H.compute(); page.insertAdjacentHTML('beforeend', `<section class="card" data-ext="phdiag"><div class="sec-head"><h2>${E(t('ph.diag.title'))}</h2></div><p class="muted">${E(t('ph.diag.intro'))}</p><p class="ph-diag-line"><code>${E(H.diag())}</code></p><div class="btn-row"><button type="button" class="btn tonal sm" data-act="phDiagCopy">${E(t('ph.diag.copy'))}</button></div></section>`);
  };
  MV.act = MV.act || {}; MV.act.phDiagCopy = async () => { try { await navigator.clipboard.writeText(H.diag()); MV.ui.toast(t('ph.diag.copied')); } catch (e) { MV.ui.toast(t('ph.diag.copied') + ' ✗', 'warn'); } };

  // ------------------------------------------------------------------ koppelen
  H.run = function () {
    const route = document.body.dataset.route || ''; H.runs++;
    try { if (route === 'home') H.applyHome(); else if (route === 'garden') H.applyGarden(); else if (route === 'testlab' || route === 'admin') H.applyDiag(); } catch (e) { console.warn('homeadd', e); }
    H.lastRoute = route;
  };
  let raf = 0; const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; H.run(); }); };
  try { H._obs = new MutationObserver(sched); H._obs.observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  window.addEventListener('resize', () => { const sc = document.querySelector('#view .ph-row'); if (sc) { delete sc.dataset.phSig; sched(); } });
  window.addEventListener('hashchange', () => { cacheAt = 0; });
  if (MV.onRender) MV.onRender(function () { cacheAt = 0; H.run(); }); sched();
})();
