/* Layout-controle voor één pop-up of pagina: geeft een lijst met problemen terug. Gebruik: window.__audit('#modal .sheet', {coarse:true}) */
window.__audit = function (scopeSel, opt) {
  opt = opt || {}; const root = document.querySelector(scopeSel); const out = []; if (!root) return [['geen scope', scopeSel]];
  const R = root.getBoundingClientRect(); const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && (!e.checkVisibility || e.checkVisibility()); };
  const desc = (e) => (e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' "' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26) + '"');
  const clipR = (e) => { const r = e.getBoundingClientRect(); const sb = e.closest('.sheet-body'); if (!sb) return r; const b = sb.getBoundingClientRect(); return { left: Math.max(r.left, b.left), right: Math.min(r.right, b.right), top: Math.max(r.top, b.top), bottom: Math.min(r.bottom, b.bottom), width: 0, height: 0 }; };
  const skip = (e) => !!e.closest('.hscroll,.ph-row,[data-noaudit]'); const all = Array.prototype.slice.call(root.querySelectorAll('*')).filter(vis);
  all.forEach((e) => { if (skip(e)) return; const r = e.getBoundingClientRect(); if (r.right > R.right + 1 || r.left < R.left - 1) out.push(['buiten-beeld', desc(e)]); });
  const CLIP = 'button,.btn,.chip,.plz-chip,summary,.plz-crop,.var-opt,.plz-m,input,select,textarea';
  all.filter((e) => e.matches(CLIP)).forEach((e) => { if (e.matches('input[type=range]')) return; if (e.scrollWidth > e.clientWidth + 1 && !e.matches('select,input,textarea')) out.push(['tekst-afgekapt', desc(e)]); });
  const lines = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const tops = []; let n; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); Array.prototype.slice.call(r.getClientRects()).forEach((q) => { if (q.width > 1) tops.push(Math.round(q.top)); }); } tops.sort((a, b) => a - b); const u = []; tops.forEach((t) => { if (!u.length || t - u[u.length - 1] > 6) u.push(t); }); return u.length; };
  all.filter((e) => e.matches('.btn,.plz-chip,summary,.sheet-foot .btn,.chip')).forEach((e) => { if (lines(e) > 1) out.push(['knop-op-2-regels', desc(e)]); });
  all.filter((e) => e.matches('.plz-crop')).forEach((e) => { const nm = e.querySelector('span:last-child') || e; if (lines(nm) > 2) out.push(['gewasnaam-3-regels', desc(e)]); });
  const INT = 'button,a.btn,select,input:not([type=checkbox]):not([type=radio]),summary,.plz-chip,.plz-crop,label.plz-m,label.var-opt';
  const ints = all.filter((e) => e.matches(INT) && !skip(e));
  for (let i = 0; i < ints.length; i++) for (let j = i + 1; j < ints.length; j++) { const a = ints[i], b = ints[j]; if (a.contains(b) || b.contains(a)) continue; const x = clipR(a), y = clipR(b); const w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 3 && h > 3) out.push(['overlap', desc(a) + '  ×  ' + desc(b)]); }
  if (opt.coarse) all.filter((e) => e.matches('button,a.btn,.btn,select,input:not([type=checkbox]):not([type=radio]):not([type=range]),summary,.plz-chip,.sheet-x')).forEach((e) => { if (e.matches('.ph-mini')) return; const r = e.getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5) out.push(['te-klein-voor-vinger', desc(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)]); });
  all.filter((e) => e.matches('input[type=date]')).forEach((e) => { const p = e.parentElement.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.right > p.right + 1) out.push(['datumveld-breder-dan-vak', Math.round(r.width) + ' > ' + Math.round(p.width)]); });
  const sw = document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1; if (!sw) out.push(['pagina-scrollt-horizontaal', document.documentElement.scrollWidth + ' > ' + document.documentElement.clientWidth]);
  return out;
};
