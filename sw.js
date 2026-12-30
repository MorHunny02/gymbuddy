// Hält die App auf dem Gerät bereit, damit sie auch ohne Internet startet. Daten vom Server laufen hier nie durch.
const V = 'ce0e7b13a0d3', FEST = ["./", "schrift.css?v=3360ed3c7b", "farben.css?v=c06f01c3b8", "marke.css?v=ef837f1755", "fein.css?v=4b6b58eb6f", "web.css?v=0bb56f45aa", "farben.js?v=c0d745d2a8", "uebungen.js?v=92b23e2fd5", "gym.js?v=248ae368e6", "konfig.js?v=b67d1b40e3", "konto.js?v=eb8deee15d", "app.js?v=291e1c8c25", "icon.svg", "logo.svg", "manifest.webmanifest", "symbol-180.png"];
self.addEventListener('install', (e) => e.waitUntil(caches.open('gb-' + V).then((c) => c.addAll(FEST.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('gb-') && k !== 'gb-' + V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith((async () => { const c = await caches.open('gb-' + V); try { const r = await fetch(e.request, { signal: AbortSignal.timeout(4000) }); if (r.ok) return r; throw 0; } catch { return (await c.match('./')) || fetch(e.request); } })());
  e.respondWith((async () => { const c = await caches.open('gb-' + V), d = await c.match(e.request); if (d) return d; const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; })());
});
