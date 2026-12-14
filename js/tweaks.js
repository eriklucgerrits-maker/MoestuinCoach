/* tweaks.js - versie 2.3:
   1) Plantendokter → Planten scanner (alleen herkenning; het tabblad "Wat is er mis?" is verborgen)
   2) Uitloggen bovenaan in Profiel, onder naam en e-mailadres
   3) Doorgaan met Google / Apple weg van het inlogscherm
   Alles is terug te zetten met de drie vlaggen hieronder (true = weer tonen). */
(function () {
  const SHOW_HEALTH = false;   // true = tabblad "Wat is er mis?" (foto-diagnose) weer tonen
  const SHOW_OAUTH = false;    // true = knoppen "Doorgaan met Google/Apple" weer tonen (alleen als je OAuth in Appwrite hebt ingesteld)
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon;

  // hook na elke render (normaal geleverd door refresh.js/profile.js; deze terugval alleen voor het geval beide ontbreken)
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }

  const root = document.documentElement; root.classList.toggle('no-health', !SHOW_HEALTH); root.classList.toggle('no-oauth', !SHOW_OAUTH);

  // ------------------------------------------------------------ 1. Planten scanner: altijd het herken-tabblad
  if (!SHOW_HEALTH) {
    const orig = MV.views && MV.views.doctor;
    if (typeof orig === 'function') MV.views.doctor = function (arg) { if (MV.S && MV.S.doc) MV.S.doc.tab = 'identify'; return orig.call(this, arg); };
    MV.act.docTab = function () { /* tabblad verborgen */ };
    MV.act.idDiagnose = function () { /* knop "Controleer de gezondheid" verborgen */ };
  }
  const scanStory = (d) => {   // Testlab-checklist: het oude verhaal "Plantendokter" past niet meer
    if (d.dataset.scan) return; d.dataset.scan = '1';
    const b = d.querySelector('.row-main b'), s = d.querySelector('.row-main small'), ol = d.querySelector('ol'), ok = d.querySelector('p.ok');
    if (b) b.textContent = t('lab.story.scan.t'); if (s) s.textContent = t('lab.story.scan.who');
    if (ol) ol.innerHTML = [1, 2, 3].map((i) => `<li>${E(t('lab.story.scan.s' + i))}</li>`).join('');
    if (ok) { const svg = ok.querySelector('svg'); ok.innerHTML = (svg ? svg.outerHTML + ' ' : '') + E(t('lab.story.scan.ok')); }
  };

  // ------------------------------------------------------------ 2. uitloggen bovenaan Profiel   3. social login weg
  MV.onRender(function () {
    const route = document.body.dataset.route || '';

    if (!SHOW_OAUTH) document.querySelectorAll('.auth-card .social').forEach((s) => { const p = s.previousElementSibling; if (p && p.classList.contains('or')) p.remove(); s.remove(); });

    if (!SHOW_HEALTH) {
      document.querySelectorAll('#view a.sos.small[href^="#/doctor?plant="]').forEach((a) => a.remove());   // "Noodhulp voor deze plant" = foto-diagnose
      if (route === 'testlab') { const a = document.querySelector('#view details.story a[href="#/doctor"]'); const d = a && a.closest('details.story'); if (d) scanStory(d); }
    }

    if (route === 'settings') {
      const info = document.querySelector('#view .profile-head .pers-info') || document.querySelector('#view .profile-head > div:last-child');
      if (info && !info.querySelector('[data-ext=logout]')) {
        // één rij onder naam en e-mail: [Aanpassen] [Uitloggen] (de bestaande Aanpassen-knop wordt hierheen verplaatst; zonder die knop alleen Uitloggen)
        const row = document.createElement('div'); row.className = 'pers-actions';
        const edit = document.querySelector('#view .pers-head > [data-act=editProfile]'); if (edit) row.appendChild(edit);
        row.insertAdjacentHTML('beforeend', `<button class="btn tonal sm logout-btn" type="button" data-ext="logout" data-act="logout">${ic('logout', 16)}<span>${E(t('auth.logout'))}</span></button>`);
        info.appendChild(row);
        document.querySelectorAll('#view .group button.row[data-act=logout]').forEach((r) => r.remove());   // de oude rij onderin; alleen weghalen als de nieuwe knop er is
      }
    }
  });
})();
