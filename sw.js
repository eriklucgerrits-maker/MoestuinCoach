/* Service worker: offline app-shell (netwerk eerst, dus updates komen direct door) + pushmeldingen (push volgt in een latere fase).
   Privacy: adressen met een geheime code (?secret=...) uit wachtwoordherstel- of bevestigingsmails worden NOOIT opgeslagen. */
const CACHE = 'moestuin-v9';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/ext.css', 'css/ext2.css', 'css/ext3.css', 'css/ext4.css', 'css/ext5.css', 'icons/icon.svg', 'icons/icon-192.png',
  'js/util.js', 'js/config.js', 'js/seed.js', 'js/i18n.js', 'js/i18n2.js', 'js/icons.js', 'js/store.js', 'js/engine.js', 'js/weather.js', 'js/ai.js', 'js/ui.js',
  'js/views-main.js', 'js/views-tools.js', 'js/views-catalog.js', 'js/views-insights.js', 'js/views-test.js', 'js/views-account.js', 'js/views-admin.js', 'js/app.js',
  'js/version.js', 'js/i18n3.js', 'js/refresh.js', 'js/plantid.js', 'js/photofix.js', 'js/i18n4.js', 'js/i18n5.js', 'js/profile.js', 'js/share.js', 'js/tour.js', 'js/polish.js', 'js/tweaks.js',
  'js/i18n6.js', 'js/layout.js', 'js/cropicons.js', 'js/tweaks2.js', 'js/textcheck.js',
  'js/i18n7.js', 'js/langs.js', 'js/lang-pack-1.js', 'js/lang-pack-2.js', 'js/lang-pack-3.js', 'js/lang-pack-4.js', 'js/photos.js', 'js/calendar.js', 'js/guide.js', 'js/security.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (url.searchParams.has('secret')) { e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match('index.html'))); return; }   // nooit cachen
  e.respondWith(fetch(req, { cache: 'no-cache' }).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
    .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
self.addEventListener('push', (e) => { let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Moestuinvriendje', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Moestuinvriendje', { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: d.tag, data: { url: d.url || './index.html#/home' } })); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { for (const c of cs) { if ('focus' in c) return c.focus(); } return self.clients.openWindow((e.notification.data && e.notification.data.url) || './index.html#/home'); })); });
