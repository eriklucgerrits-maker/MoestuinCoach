/* photofix.js - versie 2.3.1: foto's tonen zonder "image transformations".
   Appwrite Cloud Free blokkeert het /preview-adres (HTTP 403 "storage_image_transformations_blocked"). Daardoor werd een geüploade
   foto (profielfoto, plantfoto's, timelapse) wel opgeslagen maar niet getoond. Het /view-adres geeft het originele bestand en werkt op elk plan.
   De app verkleint foto's al vóór het uploaden (profielfoto 320 px, plantfoto's max. 1024 px), dus /view is licht genoeg.
   Dit bestand haakt zich op het moment dat de Appwrite-verbinding wordt aangemaakt; het raakt je gegevens niet aan. */
(function () {
  const S = MV.store; if (!S) return;
  const cache = {};

  function patch(b) {
    if (!b || b.kind !== 'appwrite' || b._viewPatched) return;
    b._viewPatched = true; b._urls = b._urls || cache;
    b.photoUrl = async function (id) {
      if (!id) return '';
      if (this._urls[id]) return this._urls[id];
      try {
        const blob = await this.req('GET', `/storage/buckets/${this.bucket}/files/${encodeURIComponent(id)}/view`, { blob: true });
        return (this._urls[id] = URL.createObjectURL(blob));
      } catch (e) { MV.photoFix.lastError = { id, code: e && e.code, type: e && e.type, message: e && e.message }; console.warn('foto ophalen mislukt', id, e && e.code, e && e.type); return ''; }
    };
  }
  MV.photoFix = { version: '2.3.1', lastError: null, patch };

  // de verbinding wordt pas bij het opstarten aangemaakt (store.init) → patchen op het moment van toekennen, vóór de eerste foto wordt opgehaald
  let current = S.backend;
  try {
    Object.defineProperty(S, 'backend', { configurable: true, enumerable: true, get() { return current; }, set(v) { current = v; patch(v); } });
  } catch (e) { /* ongebruikelijk: dan patchen we bij de eerste render hieronder */ }
  patch(current);
  if (MV.onRender) MV.onRender(() => patch(S.backend));
})();
