'use strict';
/* v164: demoen er slutt (v2 er den ekte appen). Denne service workeren tar over etter demoens, sletter demoens cacher, melder seg ut og sender vinduene til appen. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^fokusdex-demo-v\d+$/.test(k)) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) try { c.navigate('../'); } catch (_) {}
})()));
