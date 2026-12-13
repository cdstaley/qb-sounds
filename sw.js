// Offline cache: everything the app needs, including all built-in sounds.
// Bump VERSION on every publish so phones pick up the new sounds/page.
const VERSION = 'qb-sounds-v6';

const fresh = (u) => new Request(u, { cache: 'reload' });

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const core = ['./', 'index.html', 'manifest.json', 'sounds.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
    await cache.addAll(core.map(fresh));
    const list = await (await fetch(fresh('sounds.json'))).json();
    await cache.addAll(list.flatMap((s) => (s.file ? [s.file] : []).concat(s.clips || [])).map(fresh));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch { return (await cache.match('index.html')) || Response.error(); }
  })());
});
