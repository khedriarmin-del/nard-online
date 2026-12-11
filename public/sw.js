const CACHE_NAME = 'nard-cache-v24'; // هر بار تغییر بزرگی دادی این عدد رو زیاد کن
const urlsToCache = ['/', '/index.html'];

self.addEventListener('install', event => {
  self.skipWaiting(); // نصب فوری نسخه جدید
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache)));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(cacheNames.map(cacheName => {
        if (cacheName !== CACHE_NAME) return caches.delete(cacheName);
      }));
    }).then(() => self.clients.claim())
  );
});

// استراتژی Network First (اول سرور، بعد کش)
self.addEventListener('fetch', event => {
  // برای فایل‌های اصلی بازی
  if (event.request.mode === 'navigate' || event.request.url.includes('index.html')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
          return response;
        })
        .catch(() => caches.match(event.request)) // اگر اینترنت قطع بود، از کش بیار
    );
  } else {
    // برای بقیه فایل‌ها (مثل عکس‌ها و سوکت)
    event.respondWith(caches.match(event.request).then(response => response || fetch(event.request)));
  }
});
