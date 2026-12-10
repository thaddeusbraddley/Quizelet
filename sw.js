// Quiz Hub service worker. Caches only the app shell (this build's files). Question packs and progress live in
// IndexedDB and are never touched here. A new version waits until the person taps "Update" in the app.
const VERSION = '1.3.0-c2a342c3';
const CACHE = 'qh-shell-' + VERSION;
const FILES = ["./","app.js","early.js","fonts-pdf/DejaVuSans-Bold.ttf","fonts-pdf/DejaVuSans-BoldOblique.ttf","fonts-pdf/DejaVuSans-Oblique.ttf","fonts-pdf/DejaVuSans.ttf","fonts-pdf/LICENSE-DejaVu.txt","fonts/LICENSE-Rajdhani.txt","fonts/inter-greek-wght-normal.woff2","fonts/inter-latin-ext-wght-normal.woff2","fonts/inter-latin-wght-normal.woff2","fonts/orbitron.woff2","fonts/rajdhani-devanagari-500-normal.woff2","fonts/rajdhani-devanagari-600-normal.woff2","fonts/rajdhani-devanagari-700-normal.woff2","fonts/rajdhani-latin-500-normal.woff2","fonts/rajdhani-latin-600-normal.woff2","fonts/rajdhani-latin-700-normal.woff2","fonts/source-serif-4-greek-wght-normal.woff2","fonts/source-serif-4-latin-ext-wght-normal.woff2","fonts/source-serif-4-latin-wght-normal.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","index.html","manifest.webmanifest","pdf.js","styles.css"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('qh-shell-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', (event) => { if (event.data === 'skip-waiting') self.skipWaiting(); });
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // images, audio and anything external go straight to the network
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let hit = await cache.match(req, { ignoreSearch: true });
    if (!hit && req.mode === 'navigate') hit = await cache.match(new URL('index.html', self.registration.scope).href);
    if (hit) return hit;
    try { return await fetch(req); } catch { return new Response('Offline', { status: 503, statusText: 'Offline' }); }
  })());
});
