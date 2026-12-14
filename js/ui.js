/* ui.js - herbruikbare UI-onderdelen: plantvriendje-avatar, voortgang, sheets, toasts, foto's */
window.MV = window.MV || {};
MV.ui = (function () {
  const U = MV.util; const esc = U.esc; const t = (k, p) => MV.i18n.t(k, p); const ic = (n, s, c) => MV.icon(n, s, c);

  function avatar(stage, mood, group, size) {
    size = size || 96; stage = U.clamp(stage | 0, 0, 4);
    const leaf = mood === 'attention' ? '#C8A45C' : mood === 'thirsty' ? '#A9B77E' : '#6F9A78'; const leaf2 = mood === 'attention' ? '#B8913F' : mood === 'thirsty' ? '#97A66A' : '#5C8A66'; const droop = mood === 'thirsty' ? 22 : 0;
    const h = [0, 16, 34, 48, 54][stage], pairs = [0, 1, 2, 3, 3][stage], rx = [0, 9, 11, 13, 15][stage]; let g = '';
    if (stage === 0) g += '<ellipse cx="60" cy="73" rx="14" ry="6" fill="#6B4F3A"/><ellipse cx="60" cy="66" rx="4" ry="5.4" fill="#C9A06C" transform="rotate(20 60 66)"/>';
    else {
      g += `<path d="M60 78 L60 ${78 - h}" stroke="${leaf2}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
      for (let i = 0; i < pairs; i++) { const y = 78 - h * (i + 1) / pairs + 2;
        g += `<ellipse cx="${60 - rx}" cy="${y}" rx="${rx}" ry="${rx / 2.1}" fill="${leaf}" transform="rotate(${-28 + droop} ${60 - rx / 2} ${y})"/><ellipse cx="${60 + rx}" cy="${y}" rx="${rx}" ry="${rx / 2.1}" fill="${i % 2 ? leaf2 : leaf}" transform="rotate(${28 - droop} ${60 + rx / 2} ${y})"/>`; }
      g += `<ellipse cx="60" cy="${78 - h - 4}" rx="${rx / 2.6 + 2}" ry="${rx / 1.5}" fill="${leaf}" transform="rotate(${droop ? 14 : 0} 60 ${78 - h})"/>`;
    }
    if (stage === 4) { const fr = group === 'vruchtgewas' ? ['#D9534F', 5] : group === 'fruit' ? ['#E0526B', 5] : group === 'wortelgewas' || group === 'bolgewas' ? ['#F4F0E6', 4.5] : ['#F2C14E', 4.5];
      [[46, 56], [74, 52], [64, 40]].forEach(([x, y]) => { g += `<circle cx="${x}" cy="${y}" r="${fr[1]}" fill="${fr[0]}"/><circle cx="${x - 1.4}" cy="${y - 1.4}" r="1.3" fill="#fff" opacity=".55"/>`; }); }
    const eyes = '<circle cx="50" cy="96" r="3.2" fill="#2B332D"/><circle cx="70" cy="96" r="3.2" fill="#2B332D"/><circle cx="51" cy="95" r="1" fill="#fff"/><circle cx="71" cy="95" r="1" fill="#fff"/>';
    let mouth = '<path d="M52 102 Q60 110 68 102" stroke="#2B332D" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="45" cy="102" r="3.4" fill="#E9A58B" opacity=".6"/><circle cx="75" cy="102" r="3.4" fill="#E9A58B" opacity=".6"/>'; let extra = '';
    if (mood === 'thirsty') { mouth = '<ellipse cx="60" cy="105" rx="3.2" ry="4" fill="#2B332D"/>'; extra = '<path d="M92 56 C92 56 85 65 85 70 a7 7 0 0 0 14 0 C99 65 92 56 92 56 Z" fill="#6BAED6"/><path d="M89 70 a3 3 0 0 0 3 3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>'; }
    if (mood === 'attention') { mouth = '<path d="M54 105 Q60 101 66 105" stroke="#2B332D" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M45 90 L54 92 M75 90 L66 92" stroke="#2B332D" stroke-width="2" stroke-linecap="round"/>'; extra = '<circle cx="94" cy="44" r="11" fill="#C4704F"/><text x="94" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="system-ui">!</text>'; }
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${esc(t('mood.' + mood))}"><ellipse cx="60" cy="114" rx="34" ry="4" fill="#000" opacity=".1"/>${g}<path d="M30 80 H90 L84 112 H36 Z" fill="#C4704F"/><rect x="26" y="76" width="68" height="9" rx="4" fill="#D68460"/><path d="M36 112 H84 L85 109 H35 Z" fill="#A95B3E" opacity=".35"/>${eyes}${mouth}${extra}</svg>`;
  }
  const MOODIC = { happy: 'heart', thirsty: 'drop', attention: 'alert' };
  const moodChip = (m) => `<span class="chip mood-${m}">${ic(MOODIC[m], 14)}<span>${esc(t('mood.' + m))}</span></span>`;
  function bar(p, label) { const v = Math.round(U.clamp(p, 0, 1) * 100); return `<div class="bar" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label || t('plant.growth'))}"><i style="width:${v}%"></i><span>${v}%</span></div>`; }
  function ring(p, size, inner, color) {
    const r = size / 2 - 5, c = 2 * Math.PI * r, v = U.clamp(p, 0, 1);
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${(c * v).toFixed(1)} ${c.toFixed(1)}" ${color ? `style="stroke:${color}"` : ''} transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><div class="ring-in">${inner || ''}</div></div>`;
  }
  const diffDots = (n) => `<span class="diffdots" title="${esc(t('crop.diff.' + n))}" aria-label="${esc(t('crop.diff.' + n))}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function seasonBar(c, month) {
    const rows = [['sow_indoor', 'V'], ['sow_outdoor', 'Z'], ['transplant', 'U'], ['harvest', 'O']];
    return `<div class="season" role="img" aria-label="${esc(t('crop.season'))}"><div class="season-head">${Array.from({ length: 12 }, (_, i) => `<span class="${i + 1 === month ? 'cur' : ''}">${esc(U.monthShort(i + 1, MV.i18n.lang).slice(0, 1).toUpperCase())}</span>`).join('')}</div>
      ${rows.map(([f, k]) => `<div class="season-row"><b title="${esc(t('cal.' + f))}">${ic({ V: 'sprout', Z: 'seed', U: 'plant-in', O: 'basket' }[k], 14)}</b>${Array.from({ length: 12 }, (_, i) => `<i class="${(c[f] || []).includes(i + 1) ? 'on s-' + k : ''} ${i + 1 === month ? 'cur' : ''}"></i>`).join('')}</div>`).join('')}</div>`;
  }
  const photo = (id, cls) => id ? `<img class="${cls || 'ph'}" data-photo="${esc(id)}" alt="${esc(t('plant.photo'))}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">` : '';
  function hydratePhotos(root) { U.$$('img[data-photo]', root || document).forEach(async (img) => { if (img.dataset.done) return; img.dataset.done = '1'; const u = await MV.store.backend.photoUrl(img.dataset.photo); if (u) img.src = u; }); }

  function modal(opts) {
    closeModal(); const el = document.createElement('div'); el.className = 'sheet-wrap'; el.id = 'modal';
    el.innerHTML = `<div class="sheet-bg" data-act="closeModal"></div><div class="sheet glass-strong ${opts.cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.title || '')}">
      <div class="sheet-grab" aria-hidden="true"><i></i></div><div class="sheet-head"><h2>${esc(opts.title || '')}</h2><button class="icon-btn" data-act="closeModal" aria-label="${esc(t('common.close'))}">${ic('x', 18)}</button></div>
      <div class="sheet-body">${opts.body || ''}</div>${opts.foot ? `<div class="sheet-foot">${opts.foot}</div>` : ''}</div>`;
    document.body.appendChild(el); document.body.classList.add('no-scroll');
    const sh = el.querySelector('.sheet'); let y0 = null, dy = 0;
    const start = (e) => { if (window.innerWidth >= 700) return; y0 = e.clientY; dy = 0; sh.style.transition = 'none'; };
    const move = (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sh.style.transform = `translateY(${dy}px)`; };
    const end = () => { if (y0 == null) return; y0 = null; sh.style.transition = ''; if (dy > 110) closeModal(); else sh.style.transform = ''; };
    ['.sheet-grab', '.sheet-head'].forEach((s) => { const h = el.querySelector(s); h.addEventListener('pointerdown', start); h.addEventListener('pointermove', move); h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); });
    const f = el.querySelector('input,select,textarea'); if (f && opts.focus !== false && !U.isIOS()) f.focus();
    hydratePhotos(el); return el;
  }
  function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); document.body.classList.remove('no-scroll'); }
  function toast(msg, kind) {
    let c = document.getElementById('toasts'); if (!c) { c = document.createElement('div'); c.id = 'toasts'; c.setAttribute('aria-live', 'polite'); document.body.appendChild(c); }
    const el = document.createElement('div'); el.className = 'toast glass ' + (kind || ''); el.innerHTML = (kind === 'warn' ? ic('alert', 16) : ic('check', 16)) + '<span></span>'; el.lastChild.textContent = msg; c.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3200);
  }
  function confirmDlg(msg, o) {
    o = o || {};
    return new Promise((res) => {
      const m = modal({ title: o.title || t('common.sure'), body: `<p>${esc(msg)}</p>`, focus: false, cls: 'small',
        foot: `<button class="btn tonal" data-act="closeModal" id="cf-no">${esc(t('common.cancel'))}</button><button class="btn ${o.danger ? 'danger' : ''}" id="cf-yes">${esc(o.ok || t('common.ok'))}</button>` });
      m.querySelector('#cf-yes').onclick = () => { closeModal(); res(true); };
      m.querySelectorAll('[data-act=closeModal]').forEach((b) => b.addEventListener('click', () => res(false)));
    });
  }
  const empty = (icon, title, text, cta) => `<div class="empty-card"><div class="empty-ic">${ic(icon, 30)}</div><b>${esc(title)}</b>${text ? `<p class="muted">${esc(text)}</p>` : ''}${cta || ''}</div>`;
  const logo = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#5E8F68"/><path d="M16 25V14" stroke="#F6F3EC" stroke-width="2.4" stroke-linecap="round"/><path d="M16 15c-5 0-7-3-7-6 5 0 7 2 7 6zM16 17c5 0 7-3 7-6-5 0-7 2-7 6z" fill="#F6F3EC"/></svg>';
  return { avatar, moodChip, bar, ring, diffDots, seasonBar, photo, hydratePhotos, modal, closeModal, toast, confirmDlg, empty, logo };
})();
