const CACHE_NAME = 'kabuki-watch-log-v10-postwar-production-lookup';
const APP_FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png', './kumadori-emblem.png', './firebase-config.js', './firebase-sync.js', './firestore.rules', './kabuki-postwar-lookup/kabuki-postwar-lookup.js', './kabuki-postwar-lookup/kabuki-postwar-lookup.css'];
const NETWORK_FIRST = new Set(['/', '/index.html', '/firebase-config.js', '/firebase-sync.js', '/kabuki-postwar-lookup/kabuki-postwar-lookup.js']);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate' || NETWORK_FIRST.has(url.pathname)) {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok && response.type === 'basic') caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
      return response;
    }).catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && response.type === 'basic') caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => caches.match('./index.html'))));
});
