/* util.js - hulpfuncties (geen afhankelijkheden) + testdatum (tijdreizen) */
window.MV = window.MV || {};
MV.util = (function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const pad = (n) => String(n).padStart(2, '0');
  const toISO = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromISO = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d, 12, 0, 0); };
  const addDays = (iso, n) => { const d = fromISO(iso); d.setDate(d.getDate() + Math.round(n)); return toISO(d); };
  const diffDays = (a, b) => Math.round((fromISO(a) - fromISO(b)) / 86400000);
  const maxDate = (a, b) => (a >= b ? a : b);
  // --- testdatum: een verschuiving in dagen t.o.v. echt vandaag (alleen lokaal in deze browser)
  const SIM = 'mv.simOffset';
  const realToday = () => toISO(new Date());
  const simOffset = () => parseInt(localStorage.getItem(SIM) || '0', 10) || 0;
  const today = () => { const o = simOffset(); return o ? addDays(realToday(), o) : realToday(); };
  const setSim = (days) => { if (days) localStorage.setItem(SIM, String(Math.round(days))); else localStorage.removeItem(SIM); };
  const simActive = () => simOffset() !== 0;
  const yearNow = () => +today().slice(0, 4);
  const monthNow = () => +today().slice(5, 7);
  const dayOfYear = (iso) => Math.round((fromISO(iso) - new Date(+iso.slice(0, 4), 0, 1, 12)) / 86400000);
  const fmtDate = (iso, lang, opts) => { if (!iso) return ''; return fromISO(iso).toLocaleDateString(lang || 'nl', opts || { day: 'numeric', month: 'short' }); };
  const monthName = (m, lang) => new Date(2021, m - 1, 1).toLocaleDateString(lang || 'nl', { month: 'long' });
  const monthShort = (m, lang) => new Date(2021, m - 1, 1).toLocaleDateString(lang || 'nl', { month: 'short' }).replace('.', '');
  const jparse = (s, d) => { if (s == null || s === '') return d; if (typeof s !== 'string') return s; try { return JSON.parse(s); } catch (e) { return d; } };

  function compressImage(file, maxPx = 1024, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file); const img = new Image();
      img.onload = () => {
        const r = Math.min(1, maxPx / Math.max(img.width, img.height)); const c = document.createElement('canvas');
        c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((blob) => { URL.revokeObjectURL(url); blob ? resolve(blob) : reject(new Error('compress')); }, 'image/jpeg', quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); }; img.src = url;
    });
  }
  const blobToDataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, ''); const first = text.split(/\r?\n/)[0] || '';
    const delim = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true; else if (ch === delim) { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; } else if (ch !== '\r') cur += ch;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim());
    return rows.filter((r) => r.some((c) => c !== '')).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }
  function toCSV(rows, cols) {
    const q = (v) => { v = v == null ? '' : String(v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '\uFEFF' + [cols.join(';')].concat(rows.map((r) => cols.map((c) => q(r[c])).join(';'))).join('\r\n');
  }
  function download(name, content, type) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const loadScript = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s); });
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = () => window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  return { esc, $, $$, uid, clamp, debounce, pad, toISO, fromISO, today, realToday, addDays, diffDays, maxDate, setSim, simOffset, simActive, yearNow, monthNow, dayOfYear, fmtDate, monthName, monthShort, jparse,
    compressImage, blobToDataURL, parseCSV, toCSV, download, loadScript, isIOS, isStandalone };
})();
