// Keeps the game on the device. The page itself is asked for anew each time, so updates arrive at once.
const CACHE = 'marsiks-e167e6e918';
const FILES = ['./index.html', './game-e167e6e918.bin', './logo-180.png', './manifest.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('marsiks-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    const old = () => caches.match('./index.html');
    const late = new Promise((r) => setTimeout(r, 4000)).then(old);
    const fresh = fetch(e.request, { cache: 'no-cache' }).then((r) => (r.ok ? r : old().then((o) => o ?? r))).catch(old);
    e.respondWith(Promise.race([fresh, late]).then((r) => r ?? fresh));
  } else e.respondWith(caches.match(e.request).then((r) => r ?? fetch(e.request)));
});
