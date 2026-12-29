/* Service Worker — Μαθηματική Πρόκληση */
const CACHE_NAME = 'math-game-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './mouse.jpg',
  './cat.jpg',
  './dog.jpg',
  './fox.jpg',
  './wolf.jpg',
  './lion.jpg',
  './tiger.jpg',
  './bear.jpg',
  './rhino.jpg',
  './elephant.jpg'
];

/* Εγκατάσταση — κατεβάζει όλα τα assets */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

/* Ενεργοποίηση — καθαρίζει παλιές εκδόσεις */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

/* Fetch — σερβίρει από cache, αλλιώς δίκτυο */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone);
          });
        }
        return response;
      }).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});