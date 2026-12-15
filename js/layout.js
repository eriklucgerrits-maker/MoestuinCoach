/* layout.js - versie 2.4: bovenkant van het scherm op iPhone/iPad.
   Achtergrond (zie waarom): iOS 26.1+ en iOS 27 tekenen over de "black-translucent" statusbalk van geïnstalleerde web-apps een donkere waas (scrim);
   dat is de "blur-overgang" bovenaan. Apple adviseert de meta-tag apple-mobile-web-app-status-bar-style te verwijderen: de statusbalk neemt dan de kleur van de pagina over
   en staat boven de pagina in plaats van erover. iOS leest die meta-tag bij het installeren, dus de app moet eenmalig opnieuw op het beginscherm worden gezet.
   Dit bestand: (1) houdt de theme-color gelijk aan de paginakleur, zodat de statusbalk naadloos aansluit, (2) toont in Profiel een hint zolang de geïnstalleerde app
   nog de oude instelling gebruikt (statusbalk-zone > 0 px), (3) levert de meting daarvoor. De opmaak zelf staat in css/ext4.css. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon; const root = document.documentElement;

  // ---- meting van de statusbalk-zone (leest --sat uit ext4.css; in de test te overschrijven)
  const probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:var(--sat,0px)';
  (document.body || root).appendChild(probe); document.addEventListener('DOMContentLoaded', () => { if (!probe.isConnected) document.body.appendChild(probe); });
  const sat = () => parseFloat(getComputedStyle(probe).paddingTop) || 0;
  const iosStandalone = () => (U.isIOS ? U.isIOS() : /iPad|iPhone|iPod/.test(navigator.userAgent)) && (U.isStandalone ? U.isStandalone() : navigator.standalone === true);
  const L = MV.layout = { sat, iosStandalone, needsReinstall: () => iosStandalone() && sat() > 0 && localStorage.getItem('mv.reinstall.dismiss') !== '1' };

  // ---- theme-color = exact de paginakleur (--bg), ook na een themawissel
  function syncThemeColor() {
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim(); if (!bg) return; let m = document.querySelector('meta[name=theme-color]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); } if (m.content !== bg) m.content = bg;
  }
  L.syncThemeColor = syncThemeColor; syncThemeColor();
  try { new MutationObserver(() => syncThemeColor()).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* oud toestel */ }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncThemeColor(); }); setInterval(syncThemeColor, 60000);

  // ---- hint in Profiel (alleen iPhone/iPad-app die nog de oude statusbalk-instelling heeft)
  MV.act.reinstallDismiss = () => { localStorage.setItem('mv.reinstall.dismiss', '1'); const c = document.querySelector('[data-ext=reinstall]'); if (c) c.remove(); };
  const card = () => `<section class="card ios-note" data-ext="reinstall"><div class="sec-head"><h2>${ic('info', 18)} ${E(t('ios.reinstall.t'))}</h2></div><p>${E(t('ios.reinstall.p'))}</p><div class="btn-row"><button class="btn sm" data-act="iosHelp">${E(t('ios.how'))}</button><button class="btn tonal sm" data-act="reinstallDismiss">${E(t('ios.reinstall.later'))}</button></div></section>`;
  if (MV.onRender) MV.onRender(function () {
    if ((document.body.dataset.route || '') !== 'settings' || !L.needsReinstall()) return; const page = document.querySelector('#view .page'); if (!page || page.querySelector('[data-ext=reinstall]')) return;
    const head = page.querySelector('.profile-head'); if (head) head.insertAdjacentHTML('afterend', card()); else page.insertAdjacentHTML('afterbegin', card());
  });
})();
