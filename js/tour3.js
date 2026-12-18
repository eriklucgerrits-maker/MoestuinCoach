/* tour3.js - versie 2.9.6: vernieuwde rondleiding.
   Waarom: de oude rondleiding klopte niet meer. Op je screenshot zei stap 2 "Home: je dag in één blik" terwijl de spotlight op de Zaaiplanner stond: de oude stappen zoeken hun element
   op een vaste plek en de pagina is sindsdien veranderd (Zaaiplanner, plantenrij met bolletjes, klein plus-knopje, nieuwe menu's).
   Hoe het nu werkt
   - Elke stap zoekt zijn element op de pagina zelf (op opbouw, niet op een vaste plek). Is het element er niet, dan wordt de stap een gewone kaart in het midden; er klopt dus altijd wat er staat.
   - De rondleiding blijft op Home en wijst het menu aan voor de andere onderdelen (geen sprongen tussen pagina's, dus geen kans op een verkeerde pagina).
   - De oude rondleiding wordt overgenomen: de knop "Rondleiding opnieuw starten" in Profiel en een automatische start bij het eerste gebruik starten nu deze. Een oude weergave die toch opduikt wordt verwijderd.
   - Toegankelijk: kaart is een dialoog (aria-modal), focus gaat naar de knop, Tab blijft binnen de kaart, Escape sluit, pijl links/rechts bladeren, stapnummer wordt voorgelezen, geen animatie bij 'minder beweging'.
   Gebruikt alleen vaste onderdelen van de app (MV.i18n, MV.onRender, het menu .side nav of .tabbar). Zonder dit bestand werkt de app als 2.9.5 (met de oude rondleiding). */
(function () {
  if (!window.MV) return;
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p);
  const KEY = 'mv.tour3.done', TOAST = 'mv.tour3.toast', VER = '2.9.6';
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } } };
  const T = MV.tour3 = { version: VER, running: false, idx: -1, runs: 0, suppressed: 0 };

  // ------------------------------------------------------------------ elementen vinden (op opbouw, niet op een vaste plek)
  const isVis = (el) => !!el && el.nodeType === 1 && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const firstVis = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel)).filter(isVis)[0] || null;
  const route = () => { let r = document.body.dataset.route || ''; if (!r) { const m = /#\/([a-z-]+)/i.exec(location.hash || ''); r = m ? m[1].toLowerCase() : 'home'; } return r; };
  const page = () => document.querySelector('#view .page');
  const kids = () => Array.prototype.slice.call((page() || { children: [] }).children);
  const SEC = {
    wx: () => { const d = firstVis('[data-ux=wx]'); return d || kids().filter((k) => k.matches('.wx') || k.querySelector('.wx'))[0] || null; },
    entry: () => kids().filter((k) => k.matches('[data-ext=plentry],[data-ext=plhome]'))[0] || null,
    plants: () => {
      const d = firstVis('[data-ux=plants]'); if (d) return d; const ks = kids(); const e = SEC.entry();
      return ks.filter((k) => k.querySelector('.ph-row, a[href^="#/plant/"]'))[0]
        || ks.filter((k) => k !== e && !k.matches('header,.page-head,.title-row') && !!k.querySelector('a[href^="#/start"]'))[0]   // lege toestand: het blok met de grote knop Nieuwe plant
        || (SEC.month() ? SEC.month().previousElementSibling : null) || null;
    },
    month: () => { const d = firstVis('[data-ux=month]'); return d || kids().filter((k) => k.querySelectorAll('a[href^="#/crop/"]').length >= 2)[0] || null; },
    tasks: () => {
      const d = firstVis('[data-ux=tasks]'); if (d) return d; const skip = [SEC.wx(), SEC.entry(), SEC.plants(), SEC.month()];
      return kids().filter((k) => skip.indexOf(k) < 0 && !k.matches('header,.page-head,.title-row') && !k.querySelector('h1') && !!k.querySelector('button'))[0] || null;
    }
  };
  const navBox = () => firstVis('.side nav') || firstVis('.tabbar');
  const nav = (i, href) => { const c = navBox(); if (!c) return null; const a = c.querySelector('a[href^="#/' + href + '"]') || c.querySelectorAll('a')[i] || null; return isVis(a) ? a : null; };
  const scanner = () => firstVis('.fab') || firstVis('.side-sos') || firstVis('a[href^="#/doctor"]:not(.sos)');

  // stappen: sleutel in de teksten + hoe het element wordt gevonden (null = gewone kaart in het midden)
  T.steps = [
    { id: 'welcome', get: () => null },
    { id: 'day', get: () => SEC.wx() },
    { id: 'tasks', get: () => SEC.tasks() },
    { id: 'plants', get: () => SEC.plants() },
    { id: 'add', get: () => firstVis('[data-ext=phmini]') || firstVis('a[href^="#/start"]', SEC.plants() || undefined) || SEC.plants() },
    { id: 'planner', get: () => SEC.entry() },
    { id: 'garden', get: () => nav(1, 'garden') },
    { id: 'discover', get: () => { const a = nav(2, 'discover'), b = nav(3, 'insights'); return [a, b].filter(Boolean); } },
    { id: 'profile', get: () => nav(4, 'settings') },
    { id: 'scan', get: () => scanner() },
    { id: 'done', get: () => null }
  ];

  // ------------------------------------------------------------------ opbouw
  const ov = {}; let prevFocus = null; let raf = 0; let timers = [];
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function build() {
    const r = document.createElement('div'); r.className = 'tr3-ov nohole'; r.setAttribute('data-tr3', '1');
    r.innerHTML = '<div class="tr3-hole" aria-hidden="true"></div><i class="tr3-sat" aria-hidden="true"></i><i class="tr3-sab" aria-hidden="true"></i>'
      + '<div class="tr3-card" role="dialog" aria-modal="true" aria-labelledby="tr3-t" aria-describedby="tr3-p" tabindex="-1">'
      + '<div class="tr3-top"><span class="tr3-count"></span><span class="tr3-dots" aria-hidden="true"></span></div>'
      + '<h2 class="tr3-title" id="tr3-t"></h2><p class="tr3-text" id="tr3-p"></p>'
      + '<div class="tr3-btns"><button type="button" class="tr3-skip"></button><span class="tr3-sp"></span><button type="button" class="tr3-back"></button><button type="button" class="tr3-next"></button></div></div>'
      + '<div class="tr3-live" aria-live="polite" role="status"></div>';
    document.body.appendChild(r); ov.root = r; ov.hole = r.querySelector('.tr3-hole'); ov.card = r.querySelector('.tr3-card'); ov.count = r.querySelector('.tr3-count'); ov.dots = r.querySelector('.tr3-dots');
    ov.title = r.querySelector('.tr3-title'); ov.text = r.querySelector('.tr3-text'); ov.skip = r.querySelector('.tr3-skip'); ov.back = r.querySelector('.tr3-back'); ov.next = r.querySelector('.tr3-next'); ov.live = r.querySelector('.tr3-live');
    ov.sat = r.querySelector('.tr3-sat'); ov.sab = r.querySelector('.tr3-sab');
    ov.dots.innerHTML = T.steps.map(() => '<i></i>').join('');
    ov.skip.addEventListener('click', () => T.stop(true)); ov.back.addEventListener('click', () => T.back()); ov.next.addEventListener('click', () => T.next());
    r.addEventListener('mousedown', (e) => { if (!ov.card.contains(e.target)) e.preventDefault(); });
  }
  const union = (target) => {
    const els = [].concat(target || []).filter(isVis); if (!els.length) return null; let l = 1e9, tp = 1e9, rr = -1e9, b = -1e9;
    els.forEach((e) => { const q = e.getBoundingClientRect(); l = Math.min(l, q.left); tp = Math.min(tp, q.top); rr = Math.max(rr, q.right); b = Math.max(b, q.bottom); });
    return { left: l, top: tp, right: rr, bottom: b, width: rr - l, height: b - tp };
  };
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const PAD = 8;
  function place() {
    if (!T.running || !ov.root) return; const st = T.steps[T.idx]; const target = st.get(); const r = union(target); const vw = window.innerWidth, vh = window.innerHeight; const mobile = vw < 700;
    const w = Math.min(mobile ? 520 : 360, vw - 24); ov.card.style.width = w + 'px';
    ov.card.classList.remove('tr3-stack'); const bt = ov.card.querySelector('.tr3-btns'); if (ov.card.scrollWidth > ov.card.clientWidth + 1 || bt.scrollWidth > bt.clientWidth + 1) ov.card.classList.add('tr3-stack');   // knoppen passen niet naast elkaar (smal scherm, lange tekst): onder elkaar
    const h = ov.card.offsetHeight; const sat = ov.sat.offsetHeight || 0, sab = ov.sab.offsetHeight || 0;
    const put = (l, tp) => { ov.card.style.left = Math.round(l) + 'px'; ov.card.style.top = Math.round(tp) + 'px'; };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    if (!r) { ov.root.classList.add('nohole'); ov.root.classList.remove('hashole'); put((vw - w) / 2, Math.max(sat + 12, (vh - h) / 2)); T.mode = 'center'; T.holeRect = null; return; }
    ov.root.classList.remove('nohole'); ov.root.classList.add('hashole');
    const hole = { left: r.left - PAD, top: r.top - PAD, right: r.right + PAD, bottom: r.bottom + PAD }; hole.width = hole.right - hole.left; hole.height = hole.bottom - hole.top; T.holeRect = hole;
    Object.assign(ov.hole.style, { left: hole.left + 'px', top: hole.top + 'px', width: hole.width + 'px', height: hole.height + 'px' });
    const g = 14; let l, tp; const box = (a, b) => ({ left: a, top: b, right: a + w, bottom: b + h });
    if (mobile) {
      const mid = (r.top + r.bottom) / 2; const pref = mid > vh / 2; const topPos = sat + 12, botPos = vh - h - sab - 12; const at = (top) => box((vw - w) / 2, top ? topPos : botPos);
      let atTop = pref; let c = at(atTop); if (hit(c, hole)) { const alt = at(!atTop); if (!hit(alt, hole)) { atTop = !atTop; c = alt; } }
      T.clipped = false;
      if (hit(c, hole)) {   // te groot voor dit scherm: de spotlight omcirkelt alleen het stuk dat naast de kaart zichtbaar is
        T.clipped = true; if (atTop) hole.top = Math.max(hole.top, c.bottom + 8); else hole.bottom = Math.min(hole.bottom, c.top - 8);
        hole.height = Math.max(40, hole.bottom - hole.top); hole.bottom = hole.top + hole.height; hole.width = hole.right - hole.left; T.holeRect = hole;
        Object.assign(ov.hole.style, { left: hole.left + 'px', top: hole.top + 'px', width: hole.width + 'px', height: hole.height + 'px' });
      }
      put(c.left, c.top); T.mode = atTop ? 'top' : 'bottom'; return;
    }
    const t0 = [].concat(target).filter(Boolean)[0]; const inSide = !!(t0 && t0.closest && t0.closest('.side'));
    const cx = clamp(r.left + r.width / 2 - w / 2, 12, vw - w - 12);
    const cands = { bottom: box(cx, hole.bottom + g), top: box(cx, hole.top - g - h), right: box(hole.right + g, clamp(r.top + r.height / 2 - h / 2, 12, vh - h - 12)), left: box(hole.left - g - w, clamp(r.top + r.height / 2 - h / 2, 12, vh - h - 12)) };
    const order = inSide ? ['right', 'bottom', 'top', 'left'] : ['bottom', 'top', 'right', 'left']; let pick = null;
    for (let i = 0; i < order.length; i++) { const c = cands[order[i]]; if (c.left >= 12 && c.top >= sat + 12 && c.right <= vw - 12 && c.bottom <= vh - 12 && !hit(c, hole)) { pick = order[i]; break; } }
    if (!pick) { // geen vrije plek: de kant met de meeste ruimte, vastgeklemd in beeld
      const room = { bottom: vh - hole.bottom, top: hole.top, right: vw - hole.right, left: hole.left }; pick = Object.keys(room).sort((a, b) => room[b] - room[a])[0];
      const c = cands[pick]; put(clamp(c.left, 12, vw - w - 12), clamp(c.top, sat + 12, vh - h - 12)); T.mode = pick + '*'; return;
    }
    l = cands[pick].left; tp = cands[pick].top; put(l, tp); T.mode = pick;
  }
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); };

  function show(i) {
    T.idx = i; const st = T.steps[i]; const n = T.steps.length;
    ov.count.textContent = t('tr.ui.of', { n: i + 1, total: n }); ov.title.textContent = t('tr.s.' + st.id + '.t'); ov.text.textContent = t('tr.s.' + st.id + '.p');
    Array.prototype.forEach.call(ov.dots.children, (d, k) => { d.className = k === i ? 'on' : k < i ? 'done' : ''; });
    ov.skip.textContent = t('tr.ui.skip'); ov.back.textContent = t('tr.ui.back'); ov.next.textContent = t(i === 0 ? 'tr.ui.start' : i === n - 1 ? 'tr.ui.done' : 'tr.ui.next');
    ov.skip.hidden = i === n - 1; ov.back.hidden = i === 0; ov.next.classList.toggle('tr3-primary', true);
    ov.root.setAttribute('aria-label', t('tr.ui.aria')); ov.live.textContent = ov.count.textContent + '. ' + ov.title.textContent + '. ' + ov.text.textContent;
    const target = st.get(); const first = [].concat(target || []).filter(Boolean)[0];
    if (first && !first.closest('.side,.tabbar,.dock,.topbar')) {
      const mobile = window.innerWidth < 700;   // telefoon: het element bovenaan (onder de topbalk), de kaart eronder; desktop: het element in het midden
      try { first.scrollIntoView({ block: mobile ? 'start' : 'center', inline: 'nearest', behavior: 'instant' }); } catch (e) { try { first.scrollIntoView(); } catch (e2) { /* ignore */ } }
      if (mobile) { const tb = document.querySelector('.topbar'); const cs = tb ? getComputedStyle(tb) : null; const tbH = cs && (cs.position === 'sticky' || cs.position === 'fixed') ? tb.getBoundingClientRect().bottom : 0; const want = Math.max((ov.sat.offsetHeight || 0) + 12, tbH + 12); const dy = first.getBoundingClientRect().top - want; if (Math.abs(dy) > 1) window.scrollBy(0, dy); }
    }
    place(); later(sched, 140); later(sched, 480); T.runs++;
    try { ov.next.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  T.next = function () { if (!T.running) return; if (T.idx >= T.steps.length - 1) T.stop(true); else show(T.idx + 1); };
  T.back = function () { if (T.running && T.idx > 0) show(T.idx - 1); };

  // ------------------------------------------------------------------ toetsenbord en focus
  function onKey(e) {
    if (!T.running) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); T.stop(true); return; }
    if (e.key === 'ArrowRight' && !/INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); T.next(); return; }
    if (e.key === 'ArrowLeft' && !/INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); T.back(); return; }
    if (e.key === 'Tab') {
      const f = [ov.skip, ov.back, ov.next].filter((b) => !b.hidden); if (!f.length) return; const i = f.indexOf(document.activeElement);
      if (e.shiftKey) { if (i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } } else if (i === f.length - 1 || i < 0) { e.preventDefault(); f[0].focus(); }
    }
  }
  const onHash = () => { if (T.running && route() !== 'home') T.stop(false); };
  const setActive = (v) => { if (!MV.tour || typeof MV.tour !== 'object') { try { MV.tour = {}; } catch (e) { return; } } try { MV.tour.active = !!v; } catch (e) { /* ignore */ } };

  T.start = function (from) {
    if (T.running) return;
    const go = () => {
      if (T.running) return; try { if (MV.ui && MV.ui.closeModal) MV.ui.closeModal(); } catch (e) { /* ignore */ }
      killOld(); build(); T.running = true; prevFocus = document.activeElement; setActive(true); document.documentElement.classList.add('tr3-on');
      document.addEventListener('keydown', onKey, true); window.addEventListener('resize', sched); window.addEventListener('scroll', sched, true); window.addEventListener('hashchange', onHash);
      show(Math.max(0, Math.min(T.steps.length - 1, from || 0)));
    };
    if (route() !== 'home') {
      location.hash = '#/home'; let tries = 0; const wait = () => { tries++; if ((route() === 'home' && SEC.wx()) || tries > 40) go(); else setTimeout(wait, 60); }; setTimeout(wait, 60);
    } else go();
  };
  T.stop = function (markDone) {
    if (!T.running) return; T.running = false; timers.forEach(clearTimeout); timers = [];
    document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', sched); window.removeEventListener('scroll', sched, true); window.removeEventListener('hashchange', onHash);
    if (ov.root && ov.root.parentNode) ov.root.parentNode.removeChild(ov.root); ov.root = null; document.documentElement.classList.remove('tr3-on'); setActive(false);
    if (markDone) ls.set(KEY, VER); try { if (prevFocus && prevFocus.focus && document.contains(prevFocus)) prevFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } prevFocus = null; T.idx = -1;
  };

  // ------------------------------------------------------------------ de oude rondleiding overnemen
  const OLD_CLS = /tour/i; const mine = (n) => !!(n.closest && n.closest('.tr3-ov'));
  const oldNode = (n) => n && n.nodeType === 1 && !mine(n) && ((typeof n.className === 'string' && OLD_CLS.test(n.className)) || OLD_CLS.test(n.id || ''));
  function killOld() {
    let found = 0;
    Array.prototype.slice.call(document.querySelectorAll('body *')).forEach((n) => {
      if (!n.isConnected || !oldNode(n)) return;
      if (n.closest('#view')) { String(n.className).split(/\s+/).forEach((c) => { if (OLD_CLS.test(c)) n.classList.remove(c); }); found++; }   // een oude markering op een element van de pagina zelf
      else if (n.parentNode) { n.parentNode.removeChild(n); found++; }                                                                          // een oude weergave of kaart
    });
    [document.body, document.documentElement].forEach((b) => Array.prototype.slice.call(b.classList).forEach((c) => { if (OLD_CLS.test(c) && c.indexOf('tr3') < 0) b.classList.remove(c); }));
    if (found) T.suppressed += found; return found;
  }
  const startFromOld = () => { if (T.running) return; if (ls.get(KEY)) return; T.start(); };
  try {
    new MutationObserver((muts) => {
      let saw = false; muts.forEach((m) => { if (m.type === 'childList') m.addedNodes.forEach((n) => { if (oldNode(n)) saw = true; }); else if (m.type === 'attributes' && oldNode(m.target)) saw = true; });
      if (saw) { const had = killOld(); if (had && !T.running) startFromOld(); }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  } catch (e) { /* oud toestel */ }

  // acties en functies van de oude rondleiding wijzen nu naar deze
  const STOPLIKE = /next|prev|back|skip|end|close|stop|finish|done|step|dot/i;
  function rewire() {
    if (MV.act) Object.keys(MV.act).forEach((k) => { if (/tour/i.test(k) && typeof MV.act[k] === 'function' && !MV.act[k].__tr3) { const f = STOPLIKE.test(k) ? function () { /* oude stap: niets meer te doen */ } : function () { T.start(); }; f.__tr3 = true; MV.act[k] = f; } });
    if (MV.tour && typeof MV.tour === 'object') Object.keys(MV.tour).forEach((k) => {
      if (typeof MV.tour[k] === 'function' && /^(start|restart|replay|run|open|begin|launch)$/i.test(k) && !MV.tour[k].__tr3) { const f = function () { const ev = window.event; if (!ls.get(KEY) || (ev && ev.type === 'click')) T.start(); }; f.__tr3 = true; try { MV.tour[k] = f; } catch (e) { /* ignore */ } }
    });
  }
  // vangnet: een klik op een rij of knop van de rondleiding in Profiel, ook als de actie anders heet
  const TXT = /rondleiding|rundgang|führung|visite|recorrido|\btour\b/i;
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-act],button,a,.row') : null; if (!el || mine(el)) return; const act = el.getAttribute('data-act') || '';
    const first = el.querySelector('b,strong') ? el.querySelector('b,strong').textContent : (el.textContent || '');
    const isRestart = (/tour/i.test(act) && !STOPLIKE.test(act)) || (route() === 'settings' && el.matches('.row,button,a') && TXT.test(first.trim().slice(0, 40)) && /opnieuw|again|neu|nouveau|relanc|repetir|restart|start/i.test(el.textContent || ''));
    if (isRestart) { e.preventDefault(); e.stopImmediatePropagation(); T.start(); }
  }, true);

  // ------------------------------------------------------------------ eerste keer: een rustige aanwijzing
  let toastTimer = 0;
  function maybeToast() {
    if (route() !== 'home' || ls.get(KEY) || ls.get(TOAST) || T.running || toastTimer) return;
    toastTimer = setTimeout(() => { toastTimer = 0; if (T.running || ls.get(KEY) || ls.get(TOAST) || route() !== 'home') return; ls.set(TOAST, VER); try { if (MV.ui && MV.ui.toast) MV.ui.toast(t('tr.toast.new')); } catch (e) { /* ignore */ } }, 2500);
  }
  rewire(); killOld();
  if (MV.onRender) MV.onRender(function () { rewire(); maybeToast(); if (T.running) sched(); });
  window.addEventListener('load', () => { rewire(); if (killOld()) startFromOld(); });
})();
