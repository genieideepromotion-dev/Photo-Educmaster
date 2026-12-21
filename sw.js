const C = 'educ-v7';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === 'POST' && u.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      const fd = await r.formData();
      const c = await caches.open('partage');
      let i = Date.now();
      for (const f of fd.getAll('photos')) {
        await c.put('f' + (i++), new Response(f, { headers: { 'Content-Type': f.type || 'image/jpeg', 'X-Name': f.name || 'photo' } }));
      }
      return Response.redirect(new URL('./?partage=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (r.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') c.put(r, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
