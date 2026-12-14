const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'tools.js', 'updater.js', 'icon.svg', 'manifest.webmanifest'];

async function newestCache() {
  const keys = await caches.keys();
  const app = keys.filter(k => k.startsWith('app-')).sort();
  return app.length ? app[app.length - 1] : 'app-shell';
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open('app-shell').then(c => c.addAll(SHELL).catch(() => { })));
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'CACHE_BUILD') {
    const keep = 'app-' + e.data.build;
    e.waitUntil(caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('app-') && k !== keep).map(k => caches.delete(k)))
    ));
  }
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith((async () => {
    const name = await newestCache();
    const cache = await caches.open(name);
    if (req.mode === 'navigate') {
      const hit = await cache.match('index.html');
      if (hit) return hit;
      try { return await fetch(req); } catch { return (await caches.match('index.html')) || Response.error(); }
    }
    const hit = await cache.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.status === 200) cache.put(req, res.clone());
      return res;
    } catch {
      return (await caches.match(req)) || Response.error();
    }
  })());
});
