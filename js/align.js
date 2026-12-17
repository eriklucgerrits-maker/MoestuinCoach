/* align.js - versie 2.9.5: indeling en uitlijning (desktop) en kleine reparaties voor pop-ups (iPhone/iPad).
   Alles hier werkt zonder je schermbestanden te kennen: het leest de pagina, zet klassen en kenmerken, en laat de opmaak aan css/ext12.css. Lukt een herkenning niet, dan blijft de pagina zoals hij was.
   1) Home, Profiel en Testlab krijgen op desktop (vanaf 900 px) dezelfde breedte als Mijn tuin: de klasse 'wide' van de app zelf. Verbreedt die niets, dan neemt css/ext12.css een eigen maximumbreedte.
   2) Home vanaf 1100 px: kop, weer, planner en Mijn plantvriendjes over de volle breedte; Vandaag te doen en In december naast elkaar. Wordt de opbouw van Home niet eenduidig herkend
      (bijvoorbeeld een extra sectie), dan blijft Home één kolom.
   3) Mijn plantvriendjes: de rij stak aan beide kanten een paar pixels buiten de kolom (kaarten kleven aan de rand, op een telefoon tegen het scherm). Nu staat de eerste kaart onder de titel en loopt de rij verder door.
   4) Profiel en Testlab vanaf 1180 px: twee kolommen. Ruimte boven velden binnen een kaart (Thema, Glas, Taal …), die nu tegen de vorige regel plakten.
   5) Pop-ups op iPhone/iPad: een leeg datumveld krijgt de tekst 'Kies een datum' (iOS toont anders een blanco vak).
   Verandert niets aan je gegevens en voegt geen knoppen toe. */
(function () {
  const t = (k, p) => (MV.i18n ? MV.i18n.t(k, p) : k);
  const A = MV.align = { version: '2.9.5', runs: 0 };
  const UA = navigator.userAgent || '';
  const IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (IOS) document.documentElement.classList.add('ux-ios');
  const route = () => { let r = document.body.dataset.route || ''; if (!r) { const m = /#\/([a-z-]+)/i.exec(location.hash || ''); r = m ? m[1].toLowerCase() : ''; } if (r === 'profile' || r === 'profiel') r = 'settings'; return r; };
  const WIDE = { home: 1, settings: 1, testlab: 1 }; const COLS = { settings: 1, testlab: 1 };
  const desktop = () => window.innerWidth >= 900; const pg = () => document.querySelector('#view .page'); const wid = (el) => el.getBoundingClientRect().width;

  // ------------------------------------------------------------------ 1. breedte
  A.wide = function (p, on) {
    if (!on) { if (p.dataset.uxWide) { p.classList.remove('wide', 'ux-wide'); delete p.dataset.uxWide; delete p.dataset.uxWchk; } return; }
    if (!p.dataset.uxWide) { if (p.classList.contains('wide')) return; p.dataset.uxWide = '1'; p.classList.add('wide'); }
    if (window.innerWidth >= 1400 && p.dataset.uxWchk !== '1') {   // alleen beoordeelbaar als het scherm breder is dan de brede kolom
      p.dataset.uxWchk = '1'; p.classList.remove('ux-wide'); const w1 = wid(p); p.classList.remove('wide'); const w0 = wid(p); p.classList.add('wide');
      if (w1 <= w0 + 1) p.classList.add('ux-wide');   // 'wide' deed niets
    }
  };

  // ------------------------------------------------------------------ 2. Home: raster
  A.home = function (p) {
    const kids = Array.prototype.slice.call(p.children); const clear = () => { kids.forEach((k) => k.removeAttribute('data-ux')); p.classList.remove('ux-home-grid'); return false; };
    const has = (k, s) => k.matches(s) || !!k.querySelector(s);
    const head = kids.find((k) => k.matches('header,.page-head,.title-row') || !!k.querySelector('h1'));
    const wx = kids.find((k) => k.matches('.wx') || !!k.querySelector('.wx')); const entry = kids.filter((k) => k.matches('[data-ext=plentry],[data-ext=plhome]'));
    const month = kids.find((k) => k.querySelectorAll('a[href^="#/crop/"]').length >= 2 && !has(k, 'a[href^="#/plant/"]'));
    const plants = kids.find((k) => k !== month && has(k, 'a[href^="#/plant/"]'));
    if (!head || !wx || !month || !plants) return clear();
    const used = new Set([head, wx, month, plants].concat(entry)); const rest = kids.filter((k) => !used.has(k)); const ip = kids.indexOf(plants);
    if (rest.length !== 1 || kids.indexOf(rest[0]) > ip) return clear();   // eenduidig: precies één blok (Vandaag te doen) vóór de planten, niets erna
    kids.forEach((k) => k.removeAttribute('data-ux')); head.dataset.ux = 'head'; wx.dataset.ux = 'wx'; entry.forEach((e) => { e.dataset.ux = 'entry'; }); rest[0].dataset.ux = 'tasks'; plants.dataset.ux = 'plants'; month.dataset.ux = 'month';
    p.classList.add('ux-home-grid'); return true;
  };

  // ------------------------------------------------------------------ 3. rij Mijn plantvriendjes
  A.rowPad = function (p) {
    const sc = p.querySelector('.ph-row'); if (!sc || !sc.parentElement) return; const h = sc.parentElement.querySelector('h2,h3'); if (!h) return;
    const bleed = Math.round(h.getBoundingClientRect().left - sc.getBoundingClientRect().left); const ok = bleed >= 2 && bleed <= 48;
    if (ok && (sc.classList.contains('ux-padded') || parseFloat(getComputedStyle(sc).paddingLeft) === 0)) { sc.style.setProperty('--ux-bleed', bleed + 'px'); sc.classList.add('ux-padded'); }
    else if (!ok) sc.classList.remove('ux-padded');
  };

  // ------------------------------------------------------------------ 4. velden in een kaart (Thema, Glas, Taal)
  const CTRL = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea,.seg,[role=tablist],[role=radiogroup]';
  const firstContent = (el, box) => { let n = el; while (n && n !== box) { if (n.previousElementSibling) return false; n = n.parentElement; } return true; };
  A.forms = function (p) {
    p.querySelectorAll('.card,.group').forEach((box) => {
      if (!box.querySelector(CTRL)) return;
      box.querySelectorAll('label,div,span,b,strong,p,small,h3,h4').forEach((el) => {
        if (el.closest('.seg,[role=tablist],button,select,#modal')) return; const text = (el.textContent || '').trim();
        const lab = el.tagName === 'LABEL' && !!el.querySelector(CTRL);
        const leaf = el.children.length === 0 && text.length > 0 && text.length <= 24 && !!el.nextElementSibling && (el.nextElementSibling.matches(CTRL) || !!el.nextElementSibling.querySelector(CTRL));
        if (!(lab || leaf) || firstContent(el, box)) { el.classList.remove('ux-flabel'); return; }
        el.classList.add('ux-flabel'); if (getComputedStyle(el).display === 'inline') el.style.display = 'block';
      });
    });
  };

  // ------------------------------------------------------------------ 5. datumvelden op iPhone/iPad
  A.dates = function () { document.querySelectorAll('label').forEach((l) => { const i = l.querySelector('input[type=date]'); if (!i) return; const ph = t('pl.custom.ph'); if (l.dataset.ph !== ph) l.dataset.ph = ph; const e = i.value ? '0' : '1'; if (l.dataset.empty !== e) l.dataset.empty = e; }); };
  ['input', 'change'].forEach((ev) => document.addEventListener(ev, (e) => { if (e.target && e.target.type === 'date') A.dates(); }, true));

  // ------------------------------------------------------------------ uitvoeren
  A.run = function () {
    A.runs++; const r = route(); const p = pg();
    try {
      if (p) {
        A.wide(p, desktop() && !!WIDE[r]); if (r === 'home') A.home(p); else { p.classList.remove('ux-home-grid'); }
        A.rowPad(p); p.classList.toggle('ux-cols', !!COLS[r]); if (COLS[r]) A.forms(p);
      }
      A.dates();
    } catch (e) { console.warn('align', e); }
  };
  let raf = 0; const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; A.run(); }); };
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  window.addEventListener('resize', sched); window.addEventListener('hashchange', sched);
  if (MV.onRender) MV.onRender(function () { A.run(); }); sched();
})();
