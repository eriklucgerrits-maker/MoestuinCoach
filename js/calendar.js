/* calendar.js - versie 2.5: Ontdek en gewaspagina.
   - Jaaroverzicht (Ontdek → Kalender) staat standaard open (sluiten blijft mogelijk)
   - "Deze maand" is niet meer een wit kader maar een zachte kolomgloed met een getinte maandletter (seizoensbalk) en een stipje (kleine balkjes)
   - Legenda: nette 2 × 2 (iPhone) of 4-in-een-rij blokjes in de kleuren van de balk, in plaats van een lopende regel die afbreekt */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), S = MV.S || (MV.S = {});
  S.cat = S.cat || { q: '', group: '', easy: false, now: false, month: 0, matrix: false };
  if (!S.cat._open25) { S.cat.matrix = true; S.cat._open25 = true; }

  const ITEMS = [['V', 'cal.sow_indoor'], ['Z', 'cal.sow_outdoor'], ['U', 'cal.transplant'], ['O', 'cal.harvest']];
  const legend = (letters) => `<ul class="lgd" role="list">${ITEMS.map(([k, key]) => `<li><i class="lg-${k}${letters ? ' lg-l' : ''}">${letters ? k : ''}</i><span>${E(t(key))}</span></li>`).join('')}</ul>`;
  function fixLegends() {
    document.querySelectorAll('#view p.legend').forEach((p) => {
      const prev = p.previousElementSibling;
      if (prev && prev.classList.contains('season')) p.outerHTML = legend(false); else if (p.querySelector('.mx-V')) p.outerHTML = legend(true);
    });
  }
  function band(season) {
    let b = season.querySelector(':scope > .season-band'); const head = season.querySelector('.season-head span.cur');
    if (!head) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('i'); b.className = 'season-band'; b.setAttribute('aria-hidden', 'true'); season.insertBefore(b, season.firstChild); }
    const sr = season.getBoundingClientRect(), hr = head.getBoundingClientRect(), rows = season.querySelectorAll('.season-row'), last = rows.length ? rows[rows.length - 1].getBoundingClientRect() : hr;
    b.style.left = (hr.left - sr.left - 3) + 'px'; b.style.width = (hr.width + 6) + 'px'; b.style.top = (hr.top - sr.top - 3) + 'px'; b.style.height = (last.bottom - hr.top + 6) + 'px';
  }
  function fixSeason() {
    document.querySelectorAll('#view .season').forEach((s) => { band(s); if (!s.dataset.ro && window.ResizeObserver) { s.dataset.ro = '1'; new ResizeObserver(() => band(s)).observe(s); } });
  }
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  MV.onRender(function () { try { fixLegends(); fixSeason(); } catch (e) { console.warn('calendar', e); } });
  window.addEventListener('resize', () => { try { fixSeason(); } catch (e) { /* ignore */ } });
})();
