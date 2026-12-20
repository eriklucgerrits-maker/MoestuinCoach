/* homeplan.js - versie 2.10.0: "Komende zaai- en plantmomenten" op Home als carrousel, net als "Mijn plantvriendjes".
   Wat het doet
   - Vervangt de lijst van de Zaaiplanner op Home (de sectie met data-ext="plhome", gemaakt door planner.js) door een rij kaarten die je zijwaarts kunt scrollen. Heb je nog geen plan,
     dan blijft de uitnodigingskaart zoals hij was.
   - Kleine plus-knop naast de titel (zelfde stijl als bij Mijn plantvriendjes, met een agenda-icoon): opent de planner om er nog een moment bij te zetten.
   - Slim: volgorde op urgentie (te laat eerst, dan vandaag, dan binnenkort); een statuschip (Vandaag, Morgen, Over n dagen, n dagen te laat); de knop zegt wat je gaat doen (Nu voorzaaien, Nu zaaien,
     Nu planten); bij een geadviseerd moment dat bijna verloopt staat "Nog t/m <datum>" (uit het advies van de planner); een kaart met meerdere plekken vraagt bij starten eerst op welke plek.
   - De rij loopt rond (na de laatste kaart de eerste) zodra de kaarten niet op het scherm passen; op desktop staan er pijltjes bij (niet op een telefoon).
   - Meer: opent een keuzeblad met 1 week later, Datum wijzigen, Klaar en Verwijderen (met bevestiging). Alle acties zijn die van de planner zelf; er komt geen eigen opslag bij.
   Gebruikt alleen wat planner.js openbaar maakt (MV.planner.items/save/statusOf/due/moments/harvestOf/util) en zijn acties (plzStart, plzSnooze, plzEdit, plzDone, plzAdd, plzOpen).
   Zonder planner.js doet dit bestand niets. Zonder dit bestand werkt Home als 2.9.6. */
(function () {
  if (!window.MV || !MV.planner) return;
  const Pl = MV.planner; const U = MV.util || {}; const E = U.esc || ((s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const t = (k, p) => MV.i18n.t(k, p); const ic = (n, s) => (MV.icon ? MV.icon(n, s) : ''); const st = () => MV.store; const lang = () => (MV.i18n && MV.i18n.lang) || 'nl';
  const HP = (MV.homeplan = { version: '2.10.0', runs: 0, jumps: 0, MAX: 12, W: 0 });
  const D = () => Pl.util; const today = () => D().today();
  const fmt = (s) => { try { const d = D().parse(s); const y = +s.slice(0, 4) !== +today().slice(0, 4); return new Intl.DateTimeFormat(lang(), y ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }).format(d); } catch (e) { return s; } };
  const cropOf = (id) => (st() && st().crop ? st().crop(id) : null) || (((st() && st().crops) || []).find((c) => c.id === id)) || null;
  const cname = (c, id) => (c ? (MV.helpers && MV.helpers.cname ? MV.helpers.cname(c) : (c.name && (c.name[lang()] || c.name.en || c.name.nl))) || c.id : id || '');
  const cicon = (c) => (MV.cropIcon && c ? MV.cropIcon(c, 30) : `<span class="em">${E((c && c.emoji) || '🌱')}</span>`);
  const RANK = { overdue: 0, today: 1, soon: 2, later: 2 };

  // ------------------------------------------------------------------ de kaarten
  HP.list = function (T) {
    T = T || today(); const out = [];
    Pl.items().forEach((it) => { const s = Pl.statusOf(it, T); if (RANK[s.code] == null) return; const c = cropOf(it.c); out.push({ it, s, c, name: cname(c, it.c) }); });
    out.sort((a, b) => RANK[a.s.code] - RANK[b.s.code] || (a.it.d < b.it.d ? -1 : a.it.d > b.it.d ? 1 : 0) || a.name.localeCompare(b.name, lang()));
    return out.slice(0, HP.MAX);
  };
  HP.label = function (s) {
    if (s.code === 'today') return t('pl.status.today');
    if (s.code === 'overdue') return s.n === 1 ? t('pm.late1') : t('pm.late', { n: s.n });
    return s.n === 1 ? t('pl.status.tomorrow') : t('pl.status.in', { n: s.n });
  };
  // het geadviseerde venster van dit moment: "Nog t/m …" als het binnen twee weken afloopt (alleen als het moment in het advies van de planner zit)
  HP.until = function (it, c, T) {
    if (!c || typeof Pl.moments !== 'function') return null; let end = null;
    try { it.p.forEach((pl) => { Pl.moments(c, pl, T).forEach((m) => { if (m.kind === it.k && it.d >= m.winStart && it.d <= m.winEnd && (!end || m.winEnd > end)) end = m.winEnd; }); }); } catch (e) { return null; }
    if (!end) return null; const left = D().diff(end, T); return left >= 0 && left <= 14 ? end : null;
  };
  const cardHtml = (x, T) => {
    const { it, s, c, name } = x; const places = it.p.map((p) => t('pl.place.' + p)).join(' · '); const urgent = s.code === 'today' || s.code === 'overdue'; const end = HP.until(it, c, T);
    return `<article class="pm-card pm-${s.code}" data-id="${E(it.i)}" role="listitem"><div class="pm-top"><span class="pm-ic" aria-hidden="true">${cicon(c)}</span><b class="pm-name">${E(name)}</b></div>`
      + `<span class="chip pm-chip ${urgent ? 'pm-hot' : ''}">${E(HP.label(s))}</span><div class="pm-date">${E(fmt(it.d))}</div><div class="pm-sub">${E(t('pl.kind.' + it.k))} · ${E(places)}</div>`
      + (end ? `<div class="pm-until">${E(t('pm.until', { d: fmt(end) }))}</div>` : '')
      + `<div class="pm-acts"><button type="button" class="btn sm pm-go ${urgent ? '' : 'tonal'}" data-act="plzStart" data-id="${E(it.i)}">${E(t('pm.go.' + it.k))}</button>`
      + `<button type="button" class="btn plain sm pm-more" data-act="pmMore" data-id="${E(it.i)}" aria-label="${E(t('pm.more.aria', { crop: name }))}">${E(t('pl.act.more'))}</button></div></article>`;
  };
  const MINI = `<svg class="pm-mini-cal" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="4" y="5.5" width="16" height="14.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"/><path d="M12 12.8v4.4M9.8 15h4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`;
  const ARROW = (dir) => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="${dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
  HP.sectionHtml = function (list, T) {
    const due = Pl.due(T).length > 0;
    return `<section class="sec pm-sec" data-ext="plhome" data-hp="1"><div class="sec-head"><div class="pm-title-wrap"><h2>${E(t(due ? 'pl.home.due' : 'pl.home.next'))}</h2>`
      + `<button type="button" class="pm-mini" data-act="plzAdd" data-ext="pmadd" aria-label="${E(t('pm.add.aria'))}" title="${E(t('pm.add.aria'))}">${MINI}<span class="pm-mini-plus" aria-hidden="true">+</span></button></div>`
      + `<button type="button" class="btn plain sm" data-act="plzOpen">${E(t('pl.act.open'))}</button></div>`
      + `<div class="pm-wrap"><button type="button" class="pm-arrow pm-prev" data-act="pmScroll" data-dir="-1" aria-label="${E(t('pm.prev.aria'))}">${ARROW(-1)}</button>`
      + `<div class="pm-row" role="list">${list.map((x) => cardHtml(x, T)).join('')}</div>`
      + `<button type="button" class="pm-arrow pm-next" data-act="pmScroll" data-dir="1" aria-label="${E(t('pm.next.aria'))}">${ARROW(1)}</button></div></section>`;
  };

  // ------------------------------------------------------------------ rondlopen (zelfde techniek als Mijn plantvriendjes)
  const unloop = (sc) => { sc.querySelectorAll('[data-clone]').forEach((c) => c.remove()); if (sc._pmScroll) { sc.removeEventListener('scroll', sc._pmScroll); sc._pmScroll = null; } HP.W = 0; sc.parentElement && sc.parentElement.classList.remove('pm-looping'); };
  HP.loop = function (sc) {
    unloop(sc); const orig = Array.prototype.slice.call(sc.children).filter((k) => !(k.dataset && k.dataset.clone)); const wrap = sc.parentElement;
    if (orig.length < 2) { wrap.classList.add('pm-fit'); return false; }
    const first = orig[0], last = orig[orig.length - 1]; const natural = last.offsetLeft + last.offsetWidth - first.offsetLeft;
    if (natural <= sc.clientWidth + 8) { wrap.classList.add('pm-fit'); return false; }   // alles past al: niet rondlopen, geen pijltjes
    wrap.classList.remove('pm-fit');
    const mk = (src) => { const c = src.cloneNode(true); c.dataset.clone = '1'; c.setAttribute('aria-hidden', 'true'); c.removeAttribute('role'); c.querySelectorAll('button,a').forEach((x) => x.setAttribute('tabindex', '-1')); return c; };
    const before = orig.map(mk), after = orig.map(mk); before.forEach((c) => sc.insertBefore(c, first)); after.forEach((c) => sc.appendChild(c));
    const W = after[0].offsetLeft - first.offsetLeft; if (!(W > sc.clientWidth)) { unloop(sc); wrap.classList.add('pm-fit'); return false; }
    HP.W = W; wrap.classList.add('pm-looping'); sc.style.scrollBehavior = 'auto'; sc.scrollLeft = W;
    let busy = false; const fn = () => {
      if (busy) return; const s = sc.scrollLeft; let d = 0; if (s < W * 0.5) d = W; else if (s >= W * 1.5) d = -W; if (!d) return;
      busy = true; const snap = sc.style.scrollSnapType; sc.style.scrollSnapType = 'none'; sc.style.scrollBehavior = 'auto'; sc.scrollLeft += d; HP.jumps++;
      requestAnimationFrame(() => { sc.style.scrollSnapType = snap; busy = false; });
    };
    sc._pmScroll = fn; sc.addEventListener('scroll', fn, { passive: true }); return true;
  };
  MV.act = MV.act || {};
  MV.act.pmScroll = (el) => {
    const sc = el.closest('.pm-wrap') && el.closest('.pm-wrap').querySelector('.pm-row'); if (!sc) return; const dir = +el.dataset.dir || 1; const card = sc.querySelector('.pm-card'); const step = (card ? card.getBoundingClientRect().width + 12 : 240) * 2;
    const W = HP.W; const s = sc.scrollLeft; let target = s + dir * step;
    if (W) { if (target < W * 0.5) { sc.scrollLeft = s + W; target += W; } else if (target >= W * 1.5) { sc.scrollLeft = s - W; target -= W; } }
    sc.scrollTo({ left: target, behavior: 'smooth' });
  };

  // ------------------------------------------------------------------ Meer: keuzeblad
  const confirmDlg = (msg, o) => { const u = MV.ui; if (u && typeof u.confirmDlg === 'function') return Promise.resolve(u.confirmDlg(msg, o)); return Promise.resolve(window.confirm(msg)); };
  MV.act.pmMore = (el) => {
    const it = Pl.items().find((x) => x.i === el.dataset.id); if (!it) return; const c = cropOf(it.c); const name = cname(c, it.c); const places = it.p.map((p) => t('pl.place.' + p)).join(' · ');
    const row = (a, lab, cls) => `<button type="button" class="row link-row ${cls || ''}" data-act="pmDo" data-do="${a}" data-id="${E(it.i)}"><span class="row-main"><b>${E(lab)}</b></span></button>`;
    MV.ui.modal({ title: name, cls: 'plz-sheet pm-sheet', body: `<p class="muted">${E(t('pl.kind.' + it.k))} · ${E(places)} · ${E(fmt(it.d))}</p><div class="group">${row('snooze', t('pl.act.snooze'))}${row('edit', t('pl.act.edit'))}${row('done', t('pl.act.done'))}${row('del', t('pl.act.del'), 'pm-danger')}</div>`, foot: `<button class="btn tonal" data-act="closeModal">${E(t('common.close'))}</button>` });
  };
  MV.act.pmDo = async (el) => {
    const id = el.dataset.id, a = el.dataset.do, fake = { dataset: { id } };
    if (a === 'snooze') { MV.ui.closeModal(); return MV.act.plzSnooze && MV.act.plzSnooze(fake); }
    if (a === 'done') { MV.ui.closeModal(); return MV.act.plzDone && MV.act.plzDone(fake); }
    if (a === 'edit') return MV.act.plzEdit && MV.act.plzEdit(fake);   // opent het datumscherm van de planner; na opslaan sluit het (er staat dan geen overzicht open)
    if (a === 'del') {
      MV.ui.closeModal(); if (!(await confirmDlg(t('pm.del.ask'), { danger: true, ok: t('pm.del.ok') }))) return;
      await Pl.save(Pl.items().filter((x) => x.i !== id)); if (MV.ui.toast) MV.ui.toast(t('pl.toast.deleted')); if (MV.render) MV.render({ keepScroll: true });
    }
  };

  // ------------------------------------------------------------------ in de pagina zetten
  let raf = 0, obs = null;
  const sigOf = (list, T) => list.map((x) => x.it.i + ':' + x.it.d + ':' + x.s.code + ':' + (x.s.n || 0) + ':' + x.it.p.join('')).join(',') + '|' + lang() + '|' + T + '|' + Math.round(window.innerWidth / 24);
  HP.run = function () {
    HP.runs++; const route = document.body.dataset.route || ''; if (route !== 'home') return; const page = document.querySelector('#view .page'); if (!page) return;
    const sec = page.querySelector('[data-ext=plhome]'); if (!sec || sec.querySelector('.plz-invite') || sec.classList.contains('plz-invite')) return;
    const T = today(); const list = HP.list(T); if (!list.length) return; const sig = sigOf(list, T);
    if (sec.dataset.hp === '1') { if (sec.dataset.sig === sig) return; }
    if (obs) obs.disconnect();
    try {
      const tpl = document.createElement('template'); tpl.innerHTML = HP.sectionHtml(list, T).trim(); const node = tpl.content.firstElementChild; node.dataset.sig = sig; sec.replaceWith(node);
      HP.loop(node.querySelector('.pm-row'));
    } finally { if (obs) obs.observe(document.body, { childList: true, subtree: true }); }
  };
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; try { HP.run(); } catch (e) { console.warn('homeplan', e); } }); };
  try { obs = new MutationObserver(sched); obs.observe(document.body, { childList: true, subtree: true }); } catch (e) { /* oud toestel */ }
  window.addEventListener('resize', () => { const s = document.querySelector('[data-ext=plhome][data-hp]'); if (s) { delete s.dataset.sig; sched(); } });
  if (MV.onRender) MV.onRender(function () { HP.run(); }); sched();
})();
