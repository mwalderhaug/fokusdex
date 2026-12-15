'use strict';
/* v164: demoen er slutt (v2 er den ekte appen). Denne service workeren tar over etter demoens, sletter demoens cacher og sender vinduene til appen.
   Den blir stående uten fetch, så demo/ alltid hentes fra nettet (index.html sender videre). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^fokusdex-demo-v\d+$/.test(k)) await caches.delete(k);
  try { await self.clients.claim(); } catch (_) {}
  for (const c of await self.clients.matchAll({ type: 'window' })) try { await c.navigate(new URL('../', self.location).href); } catch (_) {}
})()));
