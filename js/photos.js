/* photos.js - versie 2.5: foto's klein en zonder locatiegegevens opslaan.
   Elke foto die geüpload wordt (plantfoto, profielfoto, dagboek) gaat door MV.store.savePhoto. Dat is het enige punt waar we hoeven in te grijpen:
   de foto wordt op het apparaat opnieuw gecodeerd als JPEG (max. 1024 px lange zijde, streefgrootte 140 KB; kwaliteit en afmeting zakken stapsgewijs mee).
   Opnieuw coderen via een canvas haalt ook de EXIF-gegevens weg (GPS-locatie, cameramodel) en past de draairichting toe. Alles blijft op je apparaat tot het wordt geüpload. */
(function () {
  const U = MV.util, st = () => MV.store;
  const CFG = { maxPx: 1024, minPx: 640, target: 140 * 1024, small: 60 * 1024, qualities: [0.8, 0.72, 0.64, 0.56, 0.5] };
  const P = MV.photo = { cfg: CFG, last: null };

  const load = (blob) => new Promise((res, rej) => { const url = URL.createObjectURL(blob); const img = new Image(); img.onload = () => { URL.revokeObjectURL(url); res(img); }; img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('decode')); }; img.src = url; });
  const toBlob = (c, q) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', q));

  P.shrink = async function (blob, o) {
    o = o || {}; const maxPx = o.maxPx || CFG.maxPx, target = o.target || CFG.target;
    if (!blob || !/^image\//.test(blob.type || 'image/jpeg')) return blob;
    let img; try { img = await load(blob); } catch (e) { return blob; }                    // niet te lezen: laat de originele staan
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; if (!w || !h) return blob;
    if (blob.size <= CFG.small && blob.type === 'image/jpeg' && Math.max(w, h) <= maxPx && !o.force) { P.last = { from: blob.size, to: blob.size, w, h, skipped: true }; return blob; }
    let scale = Math.min(1, maxPx / Math.max(w, h)), best = null, bw = w, bh = h;
    for (let round = 0; round < 5; round++) {
      const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale)); const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, cw, ch);
      for (const q of CFG.qualities) { const b = await toBlob(c, q); if (!best || b.size < best.size) { best = b; bw = cw; bh = ch; } if (b.size <= target) { P.last = { from: blob.size, to: b.size, w: cw, h: ch, q }; return b; } }
      if (Math.max(cw, ch) <= CFG.minPx) break; scale *= 0.82;
    }
    P.last = { from: blob.size, to: best.size, w: bw, h: bh, q: CFG.qualities[CFG.qualities.length - 1] }; return best;
  };

  // overal waar de app foto's voorbereidt (plantfoto, dagboek, scanner) gelden dezelfde, kleinere instellingen
  U.compressImage = (file, maxPx) => P.shrink(file, { maxPx: Math.min(maxPx || CFG.maxPx, CFG.maxPx), force: true });
  // en op het uploadpunt zelf (vangt ook de profielfoto en alles wat nog te groot is)
  const S = st(); const origSave = S && S.savePhoto;
  if (typeof origSave === 'function') S.savePhoto = async function (blob) { let b = blob; try { b = await P.shrink(blob); } catch (e) { b = blob; } return origSave.call(this, b); };
})();
