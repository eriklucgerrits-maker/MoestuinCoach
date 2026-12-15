/* Zelfde code als de Appwrite-klasse in js/store.js (req, login, register, logout, currentUser, finishOAuth); alleen om security.js tegen een nagebootste server te testen. */
(function () {
  class Appwrite {
    constructor(cfg) { this.kind = 'appwrite'; this.ep = cfg.endpoint.replace(/\/+$/, ''); this.pid = cfg.projectId; this._urls = {}; }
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
    async currentUser() { try { return await this.req('GET', '/account'); } catch (e) { return null; } }
    async login(email, password) { await this.req('POST', '/account/sessions/email', { body: { email, password } }); return this.currentUser(); }
    async register(email, password, name) { await this.req('POST', '/account', { body: { userId: 'unique()', email, password, name } }); return this.login(email, password); }
    async logout() { try { await this.req('DELETE', '/account/sessions/current'); } catch (e) { /* ignore */ } localStorage.removeItem('cookieFallback'); }
    async finishOAuth() {
      const q = new URLSearchParams(location.search); const userId = q.get('userId'), secret = q.get('secret'); if (!userId || !secret || q.get('recovery')) return null;
      history.replaceState({}, '', location.pathname + location.hash); await this.req('POST', '/account/sessions/token', { body: { userId, secret } }); return this.currentUser();
    }
  }
  window.__AppwriteLike = Appwrite;
})();
