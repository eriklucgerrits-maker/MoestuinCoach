/* tweaks3.js - versie 2.7: de kaart "Scan een plant" staat niet meer op Home (de Planten scanner staat al in de zijbalk en als ronde knop onder de tabbalk). */
(function () {
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  MV.onRender(function () {
    if ((document.body.dataset.route || '') !== 'home') return;
    document.querySelectorAll('#view a.sos:not(.small)[href^="#/doctor"]').forEach((a) => a.remove());   // CSS (ext6.css) verbergt hem al vóór deze regel draait: geen flits
  });
})();
