self.addEventListener('install', () => {
  console.log('Service Worker instalado');
});

self.addEventListener('activate', () => {
  console.log('Service Worker activo');
});

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET') {
    event.respondWith(fetch(event.request));
  }
});
