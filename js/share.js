/* share.js - voortgang delen als plaatje: native deelmenu (WhatsApp, Instagram, Berichten...), opslaan, of bericht met link via sociale netwerken.
   De afbeelding wordt op je eigen apparaat getekend; niets wordt verstuurd tot jij zelf op een knop tikt. */
(function () {
  const U = MV.util, E = U.esc, t = (k, p) => MV.i18n.t(k, p), ic = MV.icon, UI = MV.ui, st = () => MV.store, P = MV.prefs;
  const SH = MV.share = { state: null };
  const W = 1080, H = 1350; const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",sans-serif';
  const OPT_DEFAULT = { name: true, photo: true, plants: false };
  const appUrl = () => location.origin + location.pathname;

  // ------------------------------------------------------------ cijfers
  SH.stats = function () {
    const s = st(); const plants = s.plants || []; const logs = s.logs || []; const act = plants.filter((p) => !(p.state && p.state.finished)); const today = U.today();
    const days = {}; logs.forEach((l) => { if (l.date) days[l.date] = 1; }); let streak = 0, d = days[today] ? today : U.addDays(today, -1); while (days[d]) { streak++; d = U.addDays(d, -1); }
    const starts = plants.map((p) => p.startDate).filter(Boolean).sort();
    const calc = (p) => { try { return MV.helpers.calc(p); } catch (e) { return { stage: 1, mood: 'happy', progress: 0 }; } };
    const best = act.slice().sort((a, b) => (calc(b).progress || 0) - (calc(a).progress || 0))[0] || plants[0] || null;
    return { active: act.length, total: plants.length, harvests: logs.filter((l) => l.type === 'harvest_entry').length, streak,
      tasks: logs.filter((l) => !['note', 'photo', 'doctor', 'harvest_entry'].includes(l.type)).length, daysGardening: starts.length ? Math.max(0, U.diffDays(today, starts[0])) : 0, best, names: act.map((p) => p.name), calc };
  };
  SH.plantInfo = function (p) {
    const c = st().crop(p.cropId) || {}; const r = MV.helpers.calc(p); const name = c.name ? (c.name[MV.i18n.lang] || c.name.en || c.name.nl) : '';
    return { plant: p, crop: c, cropName: name, calc: r, day: Math.max(0, U.diffDays(U.today(), p.startDate)), pct: Math.round((r.progress || 0) * 100), phase: t('phase.' + r.phase), harvest: r.harvestDue ? U.fmtDate(r.harvestDue, MV.i18n.lang, { day: 'numeric', month: 'short' }) : '–' };
  };
  SH.text = function (ctx) {
    if (ctx.kind === 'plant') { const i = SH.plantInfo(ctx.plant); return t('sh.text.plant', { name: ctx.plant.name, crop: i.cropName, day: i.day }); }
    const s = SH.stats(); return t('sh.text.garden', { plants: s.active, harvests: s.harvests, streak: s.streak });
  };

  // ------------------------------------------------------------ tekenen
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const svgImg = (svg) => loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')));
  function fit(g, text, maxW) { if (g.measureText(text).width <= maxW) return text; let s = text; while (s.length > 1 && g.measureText(s + '…').width > maxW) s = s.slice(0, -1); return s + '…'; }

  SH.draw = async function (canvas, ctx, opts) {
    canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'); const plant = ctx.kind === 'plant';
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1E3B2A'); bg.addColorStop(0.55, '#356E47'); bg.addColorStop(1, '#7FB48A'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.07)'; [[950, 120, 260], [100, 1250, 320], [980, 1000, 160]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    // kop: logo + naam
    rr(g, 72, 72, 76, 76, 22); g.fillStyle = '#5E8F68'; g.fill(); g.strokeStyle = '#F6F3EC'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 130); g.lineTo(110, 96); g.stroke();
    g.fillStyle = '#F6F3EC'; g.beginPath(); g.ellipse(94, 98, 18, 9, -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(126, 94, 18, 9, 0.5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `800 42px ${FONT}`; g.textBaseline = 'alphabetic'; g.fillText('Moestuinvriendje', 170, 125);
    // paneel
    rr(g, 60, 200, 960, 1040, 56); g.fillStyle = 'rgba(255,255,255,.94)'; g.fill();
    // mascotte
    let stage = 2, mood = 'happy', group = 'vruchtgewas', title = '', sub = '', cells = [], names = '';
    const S = SH.stats();
    if (plant) { const i = SH.plantInfo(ctx.plant); stage = i.calc.stage; mood = i.calc.mood; group = i.crop.group; title = ctx.plant.name; sub = i.cropName;
      cells = [[String(i.day), t('sh.card.day')], [i.pct + '%', t('sh.card.growth')], [i.phase, t('sh.card.phase')], [i.harvest, t('sh.card.harvest')]]; }
    else { if (S.best) { const c = S.calc(S.best); stage = c.stage; mood = c.mood; const cr = st().crop(S.best.cropId); group = cr && cr.group; }
      title = opts.name ? (st().profile && st().profile.name) || (st().user && st().user.name) || t('sh.card.default') : t('sh.card.default'); sub = opts.name ? P.get('tagline', '') : '';
      cells = [[String(S.active), t('sh.card.plants')], [String(S.harvests), t('sh.card.harvests')], [String(S.streak), t('sh.card.streak')], [String(S.tasks), t('sh.card.tasks')]];
      if (opts.plants && S.names.length) names = S.names.slice(0, 6).join(' · '); }
    const mas = await svgImg(UI.avatar(stage, mood, group, 340)); if (mas) g.drawImage(mas, (W - 340) / 2, 236, 340, 340);
    // profielfoto (cirkel rechtsonder van de mascotte)
    if (!plant && opts.photo && P.avatarUrl) { const im = await loadImg(P.avatarUrl); if (im) { const cx = 735, cy = 520, r = 66; g.save(); g.beginPath(); g.arc(cx, cy, r + 8, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); const s = Math.min(im.width, im.height); g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, cx - r, cy - r, r * 2, r * 2); g.restore(); } }
    g.textAlign = 'center'; g.fillStyle = '#17301F'; g.font = `800 62px ${FONT}`; g.fillText(fit(g, title, 860), W / 2, 668);
    if (sub) { g.fillStyle = '#566A5B'; g.font = `500 36px ${FONT}`; g.fillText(fit(g, sub, 860), W / 2, 722); }
    // cijfers 2 x 2
    cells.forEach(([big, label], i) => {
      const x = 100 + (i % 2) * 450, y = 770 + Math.floor(i / 2) * 190; rr(g, x, y, 430, 170, 36); g.fillStyle = '#EAF1E8'; g.fill();
      g.textAlign = 'left'; g.fillStyle = '#2B5E3D'; g.font = `800 ${big.length > 7 ? 56 : 84}px ${FONT}`; g.fillText(fit(g, big, 380), x + 34, y + 98); g.fillStyle = '#566A5B'; g.font = `600 32px ${FONT}`; g.fillText(label, x + 34, y + 146);
    });
    if (names) { g.textAlign = 'center'; g.fillStyle = '#566A5B'; g.font = `500 32px ${FONT}`; g.fillText(fit(g, names, 860), W / 2, 1190); }
    // voet
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.fillText('#Moestuinvriendje', W / 2, 1294); g.fillStyle = 'rgba(255,255,255,.82)'; g.font = `500 28px ${FONT}`; g.fillText(t('sh.card.tag'), W / 2, 1332);
    g.textAlign = 'left'; return canvas;
  };
  const toBlob = (canvas) => new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'));

  // ------------------------------------------------------------ sheet
  function curOpts() { return Object.assign({}, OPT_DEFAULT, (P.data && P.data.share) || {}, SH.state ? SH.state.opts : {}); }
  async function redraw() { const c = document.getElementById('sh-canvas'); if (!c || !SH.state) return; try { await SH.draw(c, SH.state.ctx, curOpts()); } catch (e) { console.warn('draw', e); } }
  function open(ctx) {
    SH.state = { ctx, opts: Object.assign({}, OPT_DEFAULT, (P.data && P.data.share) || {}) }; const plant = ctx.kind === 'plant'; const o = SH.state.opts; const hasPhoto = !!P.avatarUrl;
    const chk = (k, label, dis) => `<label class="chk sh-opt ${dis ? 'off' : ''}"><input type="checkbox" data-change="shOpt" data-k="${k}" ${o[k] ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${E(label)}</label>`;
    UI.modal({ title: t(plant ? 'sh.titlePlant' : 'sh.title'), cls: 'wide', body: `<div class="sh-wrap"><canvas id="sh-canvas" class="sh-canvas" width="${W}" height="${H}" aria-label="${E(t('sh.title'))}"></canvas>
      <div class="sh-side">${plant ? '' : `<b class="lbl">${E(t('sh.show'))}</b><div class="sh-opts">${chk('name', t('sh.name'))}${chk('photo', t('sh.photo'), !hasPhoto)}${chk('plants', t('sh.plants'))}</div>`}
      <div class="btn-row sh-main"><button class="btn" data-act="shNative">${ic('share', 18)}<span>${E(t('sh.native'))}</span></button><button class="btn tonal" data-act="shSave">${ic('download', 16)}<span>${E(t('sh.save'))}</span></button></div>
      <b class="lbl">${E(t('sh.links'))}</b><div class="sh-links">${[['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['x', 'X'], ['linkedin', 'LinkedIn'], ['mail', 'E-mail']].map(([n, l]) => `<button class="chip crop" data-act="shLink" data-net="${n}">${E(l)}</button>`).join('')}<button class="chip crop" data-act="shCopy">${ic('book', 13)}<span>${E(t('sh.copy'))}</span></button></div>
      <small class="muted">${E(t('sh.noImage'))}</small><small class="muted">${E(t('sh.insta'))}</small><small class="muted">${E(t('sh.privacy'))}</small></div></div>` });
    redraw();
  }
  MV.act.shareGarden = () => open({ kind: 'garden' });
  MV.act.sharePlant = (el) => { const p = (st().plants || []).find((x) => x.$id === el.dataset.plant); if (p) open({ kind: 'plant', plant: p }); };
  MV.chg.shOpt = async (el) => { if (!SH.state) return; SH.state.opts[el.dataset.k] = el.checked; await P.save({ share: Object.assign({}, (P.data && P.data.share) || {}, SH.state.opts) }); redraw(); };

  async function currentBlob() { const c = document.getElementById('sh-canvas'); if (!c) throw new Error('canvas'); await SH.draw(c, SH.state.ctx, curOpts()); return toBlob(c); }
  MV.act.shNative = async () => {
    if (!SH.state) return; const text = SH.text(SH.state.ctx) + ' ' + appUrl();
    try {
      const blob = await currentBlob(); const file = new File([blob], 'moestuinvriendje.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text, title: t('sh.subject') });
      else if (navigator.share) await navigator.share({ text, title: t('sh.subject') });
      else { U.download('moestuinvriendje.png', blob); UI.toast(t('sh.savedHint')); }
    } catch (e) { if (e && e.name !== 'AbortError') { console.warn(e); UI.toast(t('sh.failed'), 'warn'); } }
  };
  MV.act.shSave = async () => { try { const blob = await currentBlob(); U.download('moestuinvriendje.png', blob, 'image/png'); UI.toast(t('sh.saved')); } catch (e) { console.warn(e); UI.toast(t('sh.failed'), 'warn'); } };
  SH.link = function (net, text, url) {
    const q = encodeURIComponent; const full = text + ' ' + url;
    return { whatsapp: 'https://wa.me/?text=' + q(full), facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + q(url) + '&quote=' + q(text), x: 'https://twitter.com/intent/tweet?text=' + q(text) + '&url=' + q(url),
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + q(url), mail: 'mailto:?subject=' + q(t('sh.subject')) + '&body=' + q(full) }[net] || '';
  };
  MV.act.shLink = (el) => { if (!SH.state) return; const href = SH.link(el.dataset.net, SH.text(SH.state.ctx), appUrl()); if (!href) return; if (el.dataset.net === 'mail') location.href = href; else window.open(href, '_blank', 'noopener'); };
  MV.act.shCopy = async () => { if (!SH.state) return; const text = SH.text(SH.state.ctx) + ' ' + appUrl(); try { await navigator.clipboard.writeText(text); UI.toast(t('sh.copied')); } catch (e) { UI.toast(t('sh.failed'), 'warn'); } };

  // ------------------------------------------------------------ knoppen in Inzicht en op de plantpagina
  MV.onRender(function () {
    const r = document.body.dataset.route || '';
    if (r === 'insights' && (st().plants || []).length) { const row = document.querySelector('#view .page.insights .title-row'); if (row && !row.querySelector('[data-ext=shbtn]')) row.insertAdjacentHTML('beforeend', `<button class="btn tonal sm" data-ext="shbtn" data-act="shareGarden">${ic('share', 16)}<span>${E(t('sh.btn'))}</span></button>`); }
    if (r === 'plant') { const m = /#\/plant\/([^/?]+)/.exec(location.hash); const tt = document.querySelector('#view .ph-title'); if (m && tt && !tt.querySelector('[data-ext=shbtn]')) tt.insertAdjacentHTML('beforeend', `<button class="icon-btn" data-ext="shbtn" data-act="sharePlant" data-plant="${E(m[1])}" aria-label="${E(t('sh.titlePlant'))}">${ic('share', 18)}</button>`); }
  });
})();
