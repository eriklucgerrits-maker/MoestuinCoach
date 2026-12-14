/* Zelfde code als MV.store (store.js 2.x): Appwrite-verbinding via REST. Alleen om photofix en de profielfoto tegen een nagebootste server te testen.
   De methodes req / putPhoto / photoUrl (oud: /preview) / deletePhoto zijn letterlijk overgenomen uit store.js. */
(function () {
  const U = MV.util;
  class Appwrite {
    constructor(cfg) { this.kind = 'appwrite'; this.ep = cfg.endpoint.replace(/\/+$/, ''); this.pid = cfg.projectId; this.db = cfg.databaseId; this.bucket = cfg.bucketId; this._urls = {}; }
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
    async putPhoto(blob, userId) {
      const f = new FormData(); f.append('fileId', 'unique()'); f.append('file', blob, 'foto.jpg'); ['read', 'update', 'delete'].forEach((a, i) => f.append(`permissions[${i}]`, `${a}("user:${userId}")`));
      const r = await this.req('POST', `/storage/buckets/${this.bucket}/files`, { form: f }); return r.$id;
    }
    async photoUrl(id) { if (this._urls[id]) return this._urls[id]; try { const blob = await this.req('GET', `/storage/buckets/${this.bucket}/files/${id}/preview`, { query: [['width', '900'], ['quality', '80']], blob: true }); return (this._urls[id] = URL.createObjectURL(blob)); } catch (e) { return ''; } }
    async deletePhoto(id) { try { await this.req('DELETE', `/storage/buckets/${this.bucket}/files/${id}`); } catch (e) { /* ignore */ } delete this._urls[id]; }
  }
  window.__AppwriteLike = Appwrite;
  const S = MV.store;
  S.savePhoto = async function (blob) { return S.backend.putPhoto(blob, S.user.$id); };   // zoals store.js (niet-lokale tak)
  S.backend = new Appwrite({ endpoint: 'http://localhost:8766/v1', projectId: 'test', databaseId: 'moestuin', bucketId: window.__bucket || 'photos' });
})();
