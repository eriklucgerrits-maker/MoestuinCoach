/* homeadd.js - versie 2.9.3: de knop "Nieuwe plant" staat als EERSTE in de rij "Mijn plantvriendjes" op Home (stond helemaal achteraan).
   Hoe het werkt (zonder je schermbestanden te kennen, gebaseerd op je screenshot):
   - de rij wordt herkend aan de opmaak: een horizontaal scrollende container waarvan de kinderen kaarten zijn met precies één link naar #/plant/…;
   - staat er al een kaart "nieuwe plant" (link naar #/start of tekst met nieuw/new/+) dan wordt die naar voren verplaatst, anders wordt er één gemaakt met dezelfde opmaak als de plantkaarten;
   - Mijn tuin: een eventuele kaart "nieuwe plant" in het raster gaat ook naar voren (de knop rechtsboven blijft zoals hij is).
   Verandert niets aan je gegevens. Zonder plantkaarten op de pagina doet dit bestand niets. */
(function () {
  const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p);
  const PLANT = 'a[href^="#/plant/"]'; const START = 'a[href^="#/start"]';
  const H = MV.homeadd = { version: '2.9.3', runs: 0 };
  const cardOf = (el) => !!el && el.nodeType === 1 && (el.matches(PLANT) || el.querySelectorAll(PLANT).length === 1);
  const addLike = (el) => !!el && el.nodeType === 1 && !cardOf(el) && (el.matches(START) || !!el.querySelector(START) || /start|new|add/i.test(el.dataset.act || '') || /(^|\s)(\+|nieuw|new|neue|nouvel|nuev)/i.test((el.textContent || '').trim()));

  // de rij met plantkaarten: horizontaal scrollbaar, kinderen zijn (vrijwel) allemaal plantkaarten
  H.scroller = function (root) {
    const all = Array.prototype.slice.call(root.querySelectorAll('*')).filter((el) => {
      const cs = getComputedStyle(el); if (cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') return false;
      const kids = Array.prototype.slice.call(el.children); const cards = kids.filter(cardOf); return cards.length >= 1 && kids.length - cards.length <= 2;
    });
    return all.filter((x) => !all.some((o) => o !== x && x.contains(o)))[0] || null;
  };
  H.make = function (ref) {
    const a = document.createElement('a'); a.href = '#/start'; a.className = ((ref && ref.className) || '') + ' ph-add'; a.setAttribute('aria-label', t('ph.add.aria')); a.dataset.ext = 'phadd';
    a.innerHTML = `<span class="ph-add-ic" aria-hidden="true">+</span><b class="ph-add-t">${E(t('ph.add'))}</b>`; return a;
  };
  H.run = function () {
    const root = document.querySelector('#view'); if (!root) return; const route = document.body.dataset.route || ''; H.runs++;
    if (route === 'home') {
      const sc = H.scroller(root); if (!sc) return; const kids = Array.prototype.slice.call(sc.children); const ref = kids.find(cardOf);
      let add = kids.find((k) => k.dataset && k.dataset.ext === 'phadd') || kids.find(addLike);
      if (!add) add = H.make(ref);
      add.dataset.ext = 'phadd'; add.classList.add('ph-add');
      if (sc.firstElementChild !== add) { sc.insertBefore(add, sc.firstElementChild); sc.scrollLeft = 0; }
      else { const lab = add.querySelector('.ph-add-t'); if (lab && add.getAttribute('aria-label')) { lab.textContent = t('ph.add'); add.setAttribute('aria-label', t('ph.add.aria')); } }
    }
    if (route === 'garden') {
      const tile = Array.prototype.slice.call(root.querySelectorAll(START)).find((a) => !a.closest('.title-row, header, .page-head') && !a.classList.contains('btn') && a.parentElement && a.parentElement.children.length > 2);
      if (tile && tile.parentElement.firstElementChild !== tile) tile.parentElement.insertBefore(tile, tile.parentElement.firstElementChild);
    }
  };
  let raf = 0; const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; try { H.run(); } catch (e) { console.warn('homeadd', e); } }); };
  try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  if (MV.onRender) MV.onRender(function () { try { H.run(); } catch (e) { console.warn('homeadd', e); } }); sched();
})();
