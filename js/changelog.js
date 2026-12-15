/* changelog.js - versie 2.7: versienummer onderin het menu + versiegeschiedenis (wat is er per versie veranderd).
   - Zijbalk (iPad liggend/desktop): knop met "Versie x.y.z" onderaan.
   - Tabbalk (iPhone/iPad staand): klein label direct ónder de zwevende tabbalk, in de ruimte boven de home-indicator (alleen op toestellen met genoeg ruimte; elders staat het versienummer in Profiel).
   - Tik = pop-up met de notities van deze versie en alle eerdere versies. Een stipje laat zien dat je de notities van de nieuwe versie nog niet hebt bekeken. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon;
  if (!MV.onRender) { const hooks = []; MV.onRender = (fn) => hooks.push(fn); const prev = MV.afterRender; MV.afterRender = function () { if (prev) prev.apply(this, arguments); hooks.forEach((h) => { try { h(); } catch (e) { console.warn('hook', e); } }); }; }
  const CL = MV.changelog = {}; const SEEN = 'mv.seenVer';
  const cur = () => (MV.VERSION && MV.VERSION.v) || '?'; const lang = () => MV.i18n.lang;
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  CL.isNew = () => get(SEEN) !== cur();
  CL.markSeen = () => { try { localStorage.setItem(SEEN, cur()); } catch (e) { /* ignore */ } document.querySelectorAll('.vchip .vdot').forEach((d) => d.remove()); };
  const newer = () => !!(MV.refresh && MV.refresh.latest && MV.refresh.compare && MV.refresh.compare(MV.refresh.latest, cur()) > 0);

  // ---- notities per taal (nl/en; de/fr/es → en)
  CL.notes = (entry) => { const n = entry && (entry[lang()] || entry.en || entry.nl); return Array.isArray(n) ? n : []; };
  CL.hasOwnLang = () => ['nl', 'en'].includes(lang());
  CL.entries = () => {
    const list = (MV.HISTORY || []).slice(); const top = list[0];
    if (!top || top.v !== cur()) { const n = (MV.VERSION && MV.VERSION.notes) || {}; list.unshift({ v: cur(), date: MV.VERSION && MV.VERSION.date, nl: n.nl || [], en: n.en || [] }); }
    return list;
  };
  const date = (iso) => { if (!iso) return ''; try { return U.fmtDate(iso, lang(), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } };
  const ul = (arr) => (arr.length ? `<ul class="cl-list">${arr.map((x) => `<li>${E(x)}</li>`).join('')}</ul>` : `<p class="muted">${E(t('cl.noNotes'))}</p>`);

  // ---- pop-up
  const statusHtml = () => (newer() ? `<div class="note mid cl-update">${ic('sparkle', 18)}<p><b>${E(t('cl.newer', { v: MV.refresh.latest }))}</b></p><button class="btn sm" data-act="refreshFull">${E(t('ver.update'))}</button></div>` : '');
  CL.html = () => {
    const [now, ...old] = CL.entries();
    return `<div class="cl">${statusHtml()}<section class="cl-now"><div class="cl-head"><span class="chip tint">${E(t('cl.current'))}</span><b>v${E(now.v)}</b><small class="muted">${E(date(now.date))}</small></div>${ul(CL.notes(now))}</section>
      ${old.length ? `<h3 class="cl-h">${E(t('cl.earlier'))}</h3><div class="cl-old">${old.map((e) => `<details class="cl-v"><summary><b>v${E(e.v)}</b><small class="muted">${E(date(e.date))}</small>${ic('chevron-d', 16)}</summary>${ul(CL.notes(e))}</details>`).join('')}</div>` : ''}
      ${CL.hasOwnLang() ? '' : `<p class="muted small">${E(t('cl.langNote'))}</p>`}</div>`;
  };
  MV.act.showChangelog = function () {
    CL.markSeen();
    MV.ui.modal({ title: t('cl.title'), cls: 'cl-sheet', body: CL.html(), foot: `<button class="btn tonal" data-act="clCheck">${ic('refresh', 16)}<span>${E(t('ver.check'))}</span></button><button class="btn" data-act="closeModal">${E(t('common.close'))}</button>` });
    CL.refreshStatus();
  };
  CL.refreshStatus = () => { const box = document.querySelector('#modal .cl'); if (!box) return; box.querySelector('.cl-update') && box.querySelector('.cl-update').remove(); const h = statusHtml(); if (h) box.insertAdjacentHTML('afterbegin', h); };
  MV.act.clCheck = async function (el) {
    if (!MV.refresh || !MV.refresh.checkUpdate) return; if (el) el.disabled = true;
    try { await MV.refresh.checkUpdate(); } finally { if (el) el.disabled = false; CL.refreshStatus(); }
  };

  // ---- ruimte onder de tabbalk meten (alleen daar passen we het label)
  const probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-bottom:var(--sab,0px)';
  (document.body || document.documentElement).appendChild(probe); document.addEventListener('DOMContentLoaded', () => { if (!probe.isConnected) document.body.appendChild(probe); measure(); });
  CL.sab = () => parseFloat(getComputedStyle(probe).paddingBottom) || 0;
  function measure() { document.documentElement.classList.toggle('has-sab', CL.sab() >= 14); }
  CL.measure = measure; window.addEventListener('resize', measure); window.addEventListener('orientationchange', measure); measure();

  // ---- label tekenen
  const chip = (cls) => `<button type="button" class="vchip ${cls}" data-ext="vchip" data-act="showChangelog" aria-label="${E(t('cl.chipAria', { v: cur() }))}"><span>${E(t('cl.chip', { v: cur() }))}</span>${CL.isNew() ? `<i class="vdot" aria-hidden="true"></i>` : ''}</button>`;
  MV.onRender(function () {
    const sb = document.querySelector('.side .side-bottom'); if (sb && !sb.querySelector('[data-ext=vchip]')) sb.insertAdjacentHTML('beforeend', chip('in-side'));
    const dock = document.querySelector('.dock'); if (dock && !dock.querySelector('[data-ext=vchip]')) dock.insertAdjacentHTML('beforeend', chip('in-dock'));
    // Profiel: knop naast "Gegevens verversen / Volledig verversen"
    const row = document.querySelector('[data-ext=ver] .btn-row'); if (row && !row.querySelector('[data-act=showChangelog]')) row.insertAdjacentHTML('beforeend', `<button class="btn tonal" data-act="showChangelog">${ic('book', 16)}<span>${E(t('cl.title'))}</span></button>`);
  });
})();
