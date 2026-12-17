/* ux-fix.js - versie 2.9.2: bevindingen uit de doorloop van de Zaaiplanner (js/planner.js blijft ongewijzigd; dit bestand laadt erna).
   1) Vindbaarheid: Home toont altijd een ingang naar de Zaaiplanner als de planner-kaart er niet staat; Mijn tuin krijgt dezelfde ingang; in Profiel staat de planner boven Bronnen en Melden.
   2) Minder knoppen per moment: zichtbaar blijven "Nu starten" en "Meer". Onder "Meer" staan 1 week later, Datum wijzigen, Klaar en Verwijderen.
   3) Verwijderen vraagt eerst "Zeker weten?" (tweede tik binnen 4 seconden verwijdert echt).
   4) Aanraakdoelen van minstens 44 px in de planner (css/ext9.css).
   5) Taal: "Tijd om te zaaien" gold ook voor struiken die je plant; de teksten zeggen nu "zaaien of planten" (js/i18n12.js).
   Gebruikt alleen markup en acties die planner.js zelf maakt (.plz-acts, data-act="plzStart|plzSnooze|plzEdit|plzDone|plzDel", MV.act.plzOpen). Zonder planner.js doet dit bestand niets. */
(function () {
  if (!MV.planner) return;
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const ic = (n, s) => (MV.icon ? MV.icon(n, s) : '');
  const UX = MV.ux = { version: '2.9.2', runs: 0 };

  // ------------------------------------------------------------------ 2. rijen opruimen
  UX.tidy = function (root) {
    (root || document).querySelectorAll('.plz-acts:not([data-ux])').forEach((box) => {
      box.dataset.ux = '1'; UX.runs++;
      const by = (a) => box.querySelector(`[data-act="${a}"]`); const snooze = by('plzSnooze'), edit = by('plzEdit'), done = by('plzDone'), del = by('plzDel');
      if (!done && !del) return;
      const more = document.createElement('details'); more.className = 'plz-more';
      const sum = document.createElement('summary'); sum.textContent = t('pl.act.more'); more.appendChild(sum);
      const body = document.createElement('div'); body.className = 'plz-more-b';
      [snooze, edit, done, del].forEach((b) => { if (b) body.appendChild(b); }); if (del) del.classList.add('plz-del');
      more.appendChild(body); box.appendChild(more);
    });
  };

  // ------------------------------------------------------------------ 3. verwijderen met bevestiging
  const origDel = MV.act && MV.act.plzDel;
  if (typeof origDel === 'function' && !origDel.__ux) {
    const wrapped = function (el) {
      if (!el || !el.dataset) return origDel.apply(this, arguments);
      if (el.dataset.armed !== '1') {
        el.dataset.armed = '1'; el.dataset.label = el.textContent; el.textContent = t('pl.del.confirm'); el.classList.add('armed');
        clearTimeout(el._uxT); el._uxT = setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = el.dataset.label; el.classList.remove('armed'); } }, 4000); return undefined;
      }
      clearTimeout(el._uxT); return origDel.apply(this, arguments);
    };
    wrapped.__ux = true; MV.act.plzDel = wrapped;
  }

  // ------------------------------------------------------------------ 1. ingangen
  const entryHtml = () => `<section class="sec" data-ext="plentry"><div class="group"><button class="row link-row" type="button" data-act="plzOpen"><span class="row-ic">${ic('calendar', 18)}</span><div class="row-main"><b>${E(t('pl.title'))}</b><small class="muted">${E(t('pl.profile.sub'))}</small></div>${ic('chevron-r', 16)}</button></div></section>`;
  UX.entries = function () {
    const route = document.body.dataset.route || ''; const page = document.querySelector('#view .page'); if (!page) return;
    if (route === 'home') {
      if (page.querySelector('[data-ext=plhome]')) { const e = page.querySelector('[data-ext=plentry]'); if (e) e.remove(); return; }
      if (page.querySelector('[data-ext=plentry]')) return;
      const wx = page.querySelector('.wx'); if (wx) wx.insertAdjacentHTML('afterend', entryHtml()); else { const hd = page.querySelector('header, .page-head'); if (hd) hd.insertAdjacentHTML('afterend', entryHtml()); else page.insertAdjacentHTML('afterbegin', entryHtml()); }
    }
    if (route === 'garden' && !page.querySelector('[data-ext=plentry]')) {
      const h1 = page.querySelector('h1'); const head = (h1 && h1.closest('.title-row, .page-head, header')) || null;
      if (head) head.insertAdjacentHTML('afterend', entryHtml()); else page.insertAdjacentHTML('beforeend', entryHtml());
    }
    if (route === 'settings') {
      const pp = page.querySelector('[data-ext=plprof]'); const target = page.querySelector('[data-ext=srcbtn]') || page.querySelector('[data-ext=ctbtn]');
      if (pp && target && pp.nextElementSibling !== target) { const before = target.compareDocumentPosition(pp) & Node.DOCUMENT_POSITION_FOLLOWING; if (before) target.insertAdjacentElement('beforebegin', pp); }
    }
  };

  // ------------------------------------------------------------------ uitvoeren
  let raf = 0; const run = () => { raf = 0; UX.tidy(); UX.entries(); };
  const sched = () => { if (!raf) raf = requestAnimationFrame(run); };
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  if (MV.onRender) MV.onRender(function () { UX.tidy(); UX.entries(); }); sched();
})();
