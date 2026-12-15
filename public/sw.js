const C = 'lucky9-v1';
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  const res = await fetch('/', { cache: 'reload' });
  const html = await res.clone().text();
  await c.put('/', res);
  await c.addAll(['/manifest.webmanifest', ...(html.match(/\/assets\/[^"']+/g) || [])]);
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('lucky9-') && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    const nav = r.mode === 'navigate';
    if (!nav) { const hit = await c.match(r); if (hit) return hit; }
    try {
      const res = await fetch(r);
      if (res.ok) await c.put(nav ? '/' : r, res.clone());
      return res;
    } catch { return (await c.match(nav ? '/' : r)) || Response.error(); }
  })());
});
