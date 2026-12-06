// Cache only same-origin public game resources, never AI, auth, API or user data.
const VERSION = 'anandhus-world-v2';
const CORE = ['/', '/manifest.webmanifest', '/favicon.svg'];
self.addEventListener('install', event => { event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(CORE))); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('anandhus-world-') && key !== VERSION).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('Authorization')) return;
  const safe = request.mode === 'navigate' && url.pathname === '/' || /\.(js|css|ttf|woff2?|png|jpe?g|webp|svg)$/.test(url.pathname) && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/__l5e/assets-v1/'));
  if (!safe || url.pathname.includes('/api/') || url.search.includes('_server')) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === 'basic') { const copy = response.clone(); event.waitUntil(caches.open(VERSION).then(cache => cache.put(request, copy))); }
    return response;
  }).catch(async () => await caches.match(request) || (request.mode === 'navigate' ? await caches.match('/') : undefined) || new Response('Offline', { status: 503 })));
});
