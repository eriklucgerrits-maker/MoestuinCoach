/* store.js - data-laag: LocalBackend (demo) of AppwriteBackend (REST, versie-onafhankelijk) + app-state */
window.MV = window.MV || {};
(function () {
  const U = MV.util; const CFG = MV.CONFIG;
  const JSON_FIELDS = { crops: ['data'], translations: ['values'], settings: ['value'], plants: ['state'], doctor_queries: ['result'], push_subs: ['sub', 'queue'] };
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); };
  const chunk = async (arr, n, fn) => { for (let i = 0; i < arr.length; i += n) await Promise.all(arr.slice(i, i + n).map(fn)); };

  const Local = {
    kind: 'local', _urls: {},
    _get(c) { try { return JSON.parse(localStorage.getItem('mv.l.' + c) || '[]'); } catch (e) { return []; } },
    _set(c, a) { localStorage.setItem('mv.l.' + c, JSON.stringify(a)); },
    async list(c, o = {}) {
      let a = this._get(c);
      if (o.where) a = a.filter((d) => Object.entries(o.where).every(([k, v]) => d[k] === v));
      if (o.orderDesc) a = a.slice().sort((x, y) => String(y[o.orderDesc]).localeCompare(String(x[o.orderDesc])));
      return o.limit ? a.slice(0, o.limit) : a;
    },
    async get(c, id) { const d = this._get(c).find((x) => x.$id === id); if (!d) { const e = new Error('not found'); e.code = 404; throw e; } return d; },
    async create(c, data, o = {}) { const a = this._get(c); const d = Object.assign({}, data, { $id: o.id || U.uid(), $createdAt: new Date().toISOString() }); a.push(d); this._set(c, a); return d; },
    async update(c, id, patch) { const a = this._get(c); const i = a.findIndex((x) => x.$id === id); if (i < 0) { const e = new Error('not found'); e.code = 404; throw e; } a[i] = Object.assign({}, a[i], patch); this._set(c, a); return a[i]; },
    async remove(c, id) { this._set(c, this._get(c).filter((x) => x.$id !== id)); },
    async currentUser() { try { return JSON.parse(localStorage.getItem('mv.l.user') || 'null'); } catch (e) { return null; } },
    async login(email, name) { const u = { $id: 'local-user', name: name || email.split('@')[0], email, labels: ['admin', 'tester'] }; localStorage.setItem('mv.l.user', JSON.stringify(u)); return u; },
    async register(email, pw, name) { return this.login(email, name); },
    async logout() { localStorage.removeItem('mv.l.user'); },
    async oauth() { throw new Error('OAuth vereist Appwrite'); },
    async finishOAuth() { return null; },
    _idb() { return new Promise((res, rej) => { const r = indexedDB.open('mv-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async putPhoto(blob) { const id = U.uid(); const db = await this._idb(); await new Promise((res, rej) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); return id; },
    async photoUrl(id) { if (this._urls[id]) return this._urls[id]; const db = await this._idb(); const blob = await new Promise((res, rej) => { const r = db.transaction('f').objectStore('f').get(id); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); if (!blob) return ''; return (this._urls[id] = URL.createObjectURL(blob)); },
    async deletePhoto(id) { const db = await this._idb(); await new Promise((res) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').delete(id); t.oncomplete = res; t.onerror = res; }); delete this._urls[id]; },
    async clearPhotos() { const db = await this._idb(); await new Promise((res) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').clear(); t.oncomplete = res; t.onerror = res; }); this._urls = {}; }
  };

  class Appwrite {
    constructor(cfg) {
      this.kind = 'appwrite'; this.ep = cfg.endpoint.replace(/\/+$/, ''); this.pid = cfg.projectId; this.db = cfg.databaseId; this.bucket = cfg.bucketId;
      this.style = cfg.apiStyle === 'documents' ? 'documents' : 'tablesdb'; this.auto = !cfg.apiStyle || cfg.apiStyle === 'auto'; this._urls = {};
    }
    async req(method, path, o = {}) {
      const headers = { 'X-Appwrite-Project': this.pid }; const fb = localStorage.getItem('cookieFallback'); if (fb) headers['X-Fallback-Cookies'] = fb;
      let body; if (o.form) body = o.form; else if (o.body) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(o.body); }
      let url = this.ep + path; if (o.query) { const p = new URLSearchParams(); o.query.forEach(([k, v]) => p.append(k, v)); url += '?' + p.toString(); }
      const res = await fetch(url, { method, headers, body, credentials: 'include' });
      const f2 = res.headers.get('X-Fallback-Cookies'); if (f2) localStorage.setItem('cookieFallback', f2);
      if (o.blob && res.ok) return res.blob();
      const txt = await res.text(); let j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = { message: txt }; }
      if (!res.ok) { const e = new Error(j.message || res.statusText); e.code = res.status; e.type = j.type; throw e; }
      return j;
    }
    _base(c) { return this.style === 'tablesdb' ? `/tablesdb/${this.db}/tables/${c}/rows` : `/databases/${this.db}/collections/${c}/documents`; }
    async detectStyle() {
      if (!this.auto) return;
      try { await this.req('GET', this._base('crops'), { query: [['queries[]', JSON.stringify({ method: 'limit', values: [1] })]] }); }
      catch (e) { if (e.code === 404 && /route|not_found/i.test(e.type || '')) this.style = 'documents'; }
      this.auto = false;
    }
    _enc(c, d) { const o = Object.assign({}, d); (JSON_FIELDS[c] || []).forEach((f) => { if (o[f] !== undefined && typeof o[f] !== 'string') o[f] = JSON.stringify(o[f]); }); Object.keys(o).forEach((k) => { if (k[0] === '$') delete o[k]; }); return o; }
    _dec(c, d) { const o = Object.assign({}, d); (JSON_FIELDS[c] || []).forEach((f) => { if (o[f] !== undefined) o[f] = U.jparse(o[f], null); }); return o; }
    _items(r) { return r.rows || r.documents || []; }
    async list(c, o = {}) {
      const q = [];
      if (o.where) Object.entries(o.where).forEach(([k, v]) => q.push(JSON.stringify({ method: 'equal', attribute: k, values: [v] })));
      if (o.orderDesc) q.push(JSON.stringify({ method: 'orderDesc', attribute: o.orderDesc }));
      q.push(JSON.stringify({ method: 'limit', values: [o.limit || 500] }));
      const r = await this.req('GET', this._base(c), { query: q.map((x) => ['queries[]', x]) }); return this._items(r).map((d) => this._dec(c, d));
    }
    async get(c, id) { return this._dec(c, await this.req('GET', this._base(c) + '/' + id)); }
    async create(c, data, o = {}) { const key = this.style === 'tablesdb' ? 'rowId' : 'documentId'; const body = { [key]: o.id || 'unique()', data: this._enc(c, data) }; if (o.perms) body.permissions = o.perms; return this._dec(c, await this.req('POST', this._base(c), { body })); }
    async update(c, id, patch) { return this._dec(c, await this.req('PATCH', this._base(c) + '/' + id, { body: { data: this._enc(c, patch) } })); }
    async remove(c, id) { await this.req('DELETE', this._base(c) + '/' + id); }
    async currentUser() { try { return await this.req('GET', '/account'); } catch (e) { return null; } }
    async login(email, password) { await this.req('POST', '/account/sessions/email', { body: { email, password } }); return this.currentUser(); }
    async register(email, password, name) { await this.req('POST', '/account', { body: { userId: 'unique()', email, password, name } }); return this.login(email, password); }
    async logout() { try { await this.req('DELETE', '/account/sessions/current'); } catch (e) { /* ignore */ } localStorage.removeItem('cookieFallback'); }
    async oauth(provider) { const here = location.origin + location.pathname; const p = new URLSearchParams({ project: this.pid, success: here, failure: here + '?authfail=1' }); location.href = `${this.ep}/account/tokens/oauth2/${provider}?${p}`; }
    async recover(email) { await this.req('POST', '/account/recovery', { body: { email, url: location.origin + location.pathname + '?recovery=1' } }); }
    async finishRecovery(userId, secret, password) { await this.req('PUT', '/account/recovery', { body: { userId, secret, password } }); }
    async finishOAuth() {
      const q = new URLSearchParams(location.search); const userId = q.get('userId'), secret = q.get('secret'); if (!userId || !secret || q.get('recovery')) return null;
      history.replaceState({}, '', location.pathname + location.hash); await this.req('POST', '/account/sessions/token', { body: { userId, secret } }); return this.currentUser();
    }
    async putPhoto(blob, userId) {
      const f = new FormData(); f.append('fileId', 'unique()'); f.append('file', blob, 'foto.jpg'); ['read', 'update', 'delete'].forEach((a, i) => f.append(`permissions[${i}]`, `${a}("user:${userId}")`));
      const r = await this.req('POST', `/storage/buckets/${this.bucket}/files`, { form: f }); return r.$id;
    }
    async photoUrl(id) { if (this._urls[id]) return this._urls[id]; try { const blob = await this.req('GET', `/storage/buckets/${this.bucket}/files/${id}/preview`, { query: [['width', '900'], ['quality', '80']], blob: true }); return (this._urls[id] = URL.createObjectURL(blob)); } catch (e) { return ''; } }
    async deletePhoto(id) { try { await this.req('DELETE', `/storage/buckets/${this.bucket}/files/${id}`); } catch (e) { /* ignore */ } delete this._urls[id]; }
    async execFunction(fid, payload) {
      const r = await this.req('POST', `/functions/${fid}/executions`, { body: { body: JSON.stringify(payload), async: false, method: 'POST', path: '/', headers: { 'content-type': 'application/json' } } });
      if (r.responseStatusCode && r.responseStatusCode >= 400) throw new Error(r.responseBody || 'function error'); return U.jparse(r.responseBody, {});
    }
  }

  const S = MV.store = {
    backend: null, user: null, isAdmin: false, isTester: false, profile: null, crops: [], plants: [], seeds: [], logs: [], settings: {}, translations: [],
    admin: { profiles: [], queries: [], plants: [] }, listeners: [], online: true, recovery: null,
    mode() { return S.backend && S.backend.kind; },
    on(fn) { S.listeners.push(fn); }, emit(what) { S.listeners.forEach((f) => f(what)); },
    labsEnabled() { return S.mode() === 'local' || S.isAdmin || S.isTester; },

    async init() {
      const a = CFG.appwrite; const q0 = new URLSearchParams(location.search);
      if (q0.get('demo') === '1') localStorage.setItem('mv.demo', '1'); if (q0.get('demo') === '0') localStorage.removeItem('mv.demo');   // ?demo=1 = losse demo-modus, raakt je echte gegevens niet
      S.backend = (a.endpoint && a.projectId && localStorage.getItem('mv.demo') !== '1') ? new Appwrite(a) : Local;
      if (S.backend.kind === 'appwrite') await S.backend.detectStyle();
      const q = new URLSearchParams(location.search); if (q.get('recovery') && q.get('userId') && q.get('secret')) S.recovery = { userId: q.get('userId'), secret: q.get('secret') };
      let u = null; try { u = (await S.backend.finishOAuth()) || (await S.backend.currentUser()); } catch (e) { console.warn('auth', e); }
      await S.loadPublic(); if (u) await S.setUser(u);
    },
    async loadPublic() {
      const b = S.backend; let crops = [];
      if (b.kind === 'local') { crops = await b.list('crops'); if (!crops.length) { crops = MV.SEED.crops.map((c) => ({ $id: c.id, slug: c.id, group: c.group, sort: c.sort, enabled: true, data: c })); Local._set('crops', crops); } }
      else { try { crops = await b.list('crops'); } catch (e) { console.warn('crops', e); S.online = false; } }
      S.crops = (crops.length ? crops.map(S.docToCrop) : MV.SEED.crops.map((c) => Object.assign({}, c))).sort((x, y) => (x.sort || 0) - (y.sort || 0));
      try { S.translations = await b.list('translations'); } catch (e) { S.translations = []; }
      MV.i18n.setOverrides(S.translations);
      try { const s = await b.list('settings'); const app = s.find((d) => d.$id === 'app'); S.settings = (app && app.value) || {}; } catch (e) { S.settings = {}; }
      S.settings = Object.assign({ frostDate: '05-15', kasDate: '04-15', languages: [{ code: 'nl', name: 'Nederlands' }, { code: 'en', name: 'English' }] }, S.settings); MV.i18n.setLanguages(S.settings.languages);
    },
    docToCrop(d) { return Object.assign({}, d.data, { id: d.$id, enabled: d.enabled !== false }); },
    cropToDoc(c) { const data = Object.assign({}, c); delete data.id; return { slug: c.id, group: c.group || '', sort: c.sort || 0, enabled: c.enabled !== false, data }; },
    crop(id) { return S.crops.find((c) => c.id === id); },
    cropName(id, lang) { const c = S.crop(id); return c ? (c.name[lang || MV.i18n.lang] || c.name.en || c.name.nl) : id; },
    async setUser(u) { S.user = u; S.isAdmin = (u.labels || []).includes('admin'); S.isTester = (u.labels || []).includes('tester'); await S.loadUserData(); },
    async loadUserData() {
      const b = S.backend, uid = S.user.$id; const w = { userId: uid };
      const [plants, seeds, logs] = await Promise.all([b.list('plants', { where: w }), b.list('seeds', { where: w }), b.list('logs', { where: w, limit: 2000 })]);
      S.plants = plants; S.seeds = seeds; S.logs = logs;
      try { S.profile = await b.get('profiles', uid); } catch (e) { S.profile = null; }
      if (S.profile) MV.i18n.setLang(S.profile.lang || CFG.defaultLang); else MV.i18n.setLang(MV.i18n.guess());
      if (S.isAdmin) S.loadAdmin();
    },
    async loadAdmin() {
      try { S.admin.profiles = await S.backend.list('profiles'); S.admin.queries = await S.backend.list('doctor_queries', { limit: 1000 }); S.admin.plants = await S.backend.list('plants', { limit: 5000 }); } catch (e) { console.warn('admin', e); }
      S.emit('admin');
    },
    async signOut() { await S.backend.logout(); S.user = null; S.isAdmin = false; S.isTester = false; S.profile = null; S.plants = []; S.seeds = []; S.logs = []; },
    ownerPerms() { const id = S.user.$id; return ['read', 'update', 'delete'].map((a) => `${a}("user:${id}")`); },
    async saveProfile(patch) {
      const uid = S.user.$id;
      const data = Object.assign({ userId: uid, name: S.user.name || '', email: S.user.email || '', lang: MV.i18n.lang, region: '', lat: 52.37, lon: 4.9, garden: 'bak', onboarded: false }, S.profile || {}, patch);
      Object.keys(data).forEach((k) => { if (k[0] === '$') delete data[k]; });
      if (S.profile) S.profile = Object.assign(S.profile, await S.backend.update('profiles', uid, data)); else S.profile = await S.backend.create('profiles', data, { id: uid, perms: S.ownerPerms() });
      if (patch.lang) MV.i18n.setLang(patch.lang); S.emit('profile'); return S.profile;
    },
    async addPlant(p) { const data = Object.assign({ userId: S.user.$id, state: { done: {}, rec: {}, finished: null, alert: null } }, p); const d = await S.backend.create('plants', data, { perms: S.ownerPerms() }); S.plants.push(d); S.emit('plants'); return d; },
    async savePlant(p, patch) { const d = await S.backend.update('plants', p.$id, patch); Object.assign(p, d); S.emit('plants'); return p; },
    async deletePlant(p) {
      for (const l of S.logs.filter((x) => x.plantId === p.$id)) { if (l.photoId) S.backend.deletePhoto(l.photoId); await S.backend.remove('logs', l.$id); }
      await S.backend.remove('plants', p.$id); S.plants = S.plants.filter((x) => x.$id !== p.$id); S.logs = S.logs.filter((x) => x.plantId !== p.$id); S.emit('plants');
    },
    async addLog(l) { const d = await S.backend.create('logs', Object.assign({ userId: S.user.$id, note: '', photoId: '', value: '' }, l), { perms: S.ownerPerms() }); S.logs.push(d); S.emit('logs'); return d; },
    async deleteLog(l) { if (l.photoId) S.backend.deletePhoto(l.photoId); await S.backend.remove('logs', l.$id); S.logs = S.logs.filter((x) => x.$id !== l.$id); S.emit('logs'); },
    logsFor(pid) { return S.logs.filter((l) => l.plantId === pid).sort((a, b) => (a.date + (a.$createdAt || '')).localeCompare(b.date + (b.$createdAt || ''))); },
    async savePhoto(blob) { return S.backend.kind === 'local' ? Local.putPhoto(blob) : S.backend.putPhoto(blob, S.user.$id); },
    async saveSeed(seed) {
      if (seed.$id) { const d = await S.backend.update('seeds', seed.$id, seed); const i = S.seeds.findIndex((x) => x.$id === seed.$id); S.seeds[i] = d; }
      else S.seeds.push(await S.backend.create('seeds', Object.assign({ userId: S.user.$id }, seed), { perms: S.ownerPerms() }));
      S.emit('seeds');
    },
    async deleteSeed(seed) { await S.backend.remove('seeds', seed.$id); S.seeds = S.seeds.filter((x) => x.$id !== seed.$id); S.emit('seeds'); },
    async logQuery(q) { try { const d = await S.backend.create('doctor_queries', Object.assign({ userId: S.user.$id }, q), { perms: S.ownerPerms() }); S.admin.queries.push(d); } catch (e) { console.warn('query log', e); } },
    // ---- testdata wissen (alleen eigen gegevens)
    counts() { return { plants: S.plants.length, logs: S.logs.length, photos: S.logs.filter((l) => l.photoId).length, seeds: S.seeds.length }; },
    async wipeData(opts) {
      opts = opts || {}; const b = S.backend; const uid = S.user.$id; const n = S.counts();
      await chunk(S.logs.slice(), 8, async (l) => { if (l.photoId) await b.deletePhoto(l.photoId); await b.remove('logs', l.$id).catch(() => {}); });
      await chunk(S.plants.slice(), 8, (p) => b.remove('plants', p.$id).catch(() => {}));
      await chunk(S.seeds.slice(), 8, (s) => b.remove('seeds', s.$id).catch(() => {}));
      try { const qs = await b.list('doctor_queries', { where: { userId: uid }, limit: 1000 }); await chunk(qs, 8, (q) => b.remove('doctor_queries', q.$id).catch(() => {})); S.admin.queries = S.admin.queries.filter((q) => q.userId !== uid); } catch (e) { /* ignore */ }
      if (b.kind === 'local') await Local.clearPhotos();
      S.plants = []; S.seeds = []; S.logs = [];
      if (opts.profile) { try { await b.remove('profiles', uid); } catch (e) { /* ignore */ } try { await b.remove('push_subs', uid); } catch (e) { /* ignore */ } S.profile = null; }
      S.emit('plants'); return n;
    },
    // ---- admin: gewassen / vertalingen / instellingen
    async saveCrop(c) {
      const doc = S.cropToDoc(c); const exists = S.crops.some((x) => x.id === c.id);
      const upd = () => S.backend.update('crops', c.id, doc), crt = () => S.backend.create('crops', doc, { id: c.id });
      try { await (exists ? upd() : crt()); } catch (e) { if (exists && e.code === 404) await crt(); else if (!exists && e.code === 409) await upd(); else throw e; }   // upsert: werkt ook als de tabel nog leeg is
      const i = S.crops.findIndex((x) => x.id === c.id); if (i >= 0) S.crops[i] = c; else S.crops.push(c);
      S.crops.sort((x, y) => (x.sort || 0) - (y.sort || 0)); S.emit('crops');
    },
    async deleteCrop(id) { await S.backend.remove('crops', id); S.crops = S.crops.filter((c) => c.id !== id); S.emit('crops'); },
    async reseedCrops() { // zet de 50 standaardgewassen terug / werk ze bij (overschrijft wijzigingen aan die 50)
      let n = 0; for (const c of MV.SEED.crops) { await S.saveCrop(Object.assign({}, c)); n++; } return n;
    },
    async saveTranslation(key, values) {
      const id = 't_' + hash(key); const ex = S.translations.find((t) => t.$id === id);
      if (ex) { await S.backend.update('translations', id, { key, values }); ex.values = values; } else S.translations.push(await S.backend.create('translations', { key, values }, { id }));
      MV.i18n.setOverrides(S.translations);
    },
    async saveSettings(patch) {
      S.settings = Object.assign({}, S.settings, patch);
      try { await S.backend.update('settings', 'app', { key: 'app', value: S.settings }); } catch (e) { await S.backend.create('settings', { key: 'app', value: S.settings }, { id: 'app' }); }
      MV.i18n.setLanguages(S.settings.languages); S.emit('settings');
    },
    async savePushSub(data) { const id = S.user.$id; const body = Object.assign({ userId: id }, data); try { await S.backend.update('push_subs', id, body); } catch (e) { await S.backend.create('push_subs', body, { id, perms: S.ownerPerms() }); } },
    resetDemo() { Object.keys(localStorage).filter((k) => k.startsWith('mv.l.') && k !== 'mv.l.user').forEach((k) => localStorage.removeItem(k)); },
    _local: Local
  };
})();
