// serviceWorker.js — кэширование и offline

const CACHE_NAME = "smart-dashboard-v2";
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/public/main.js",
  "/src/core/authService.js",
  "/src/core/router.js",
  "/src/core/uiContainer.js",
  "/src/modules/tasks.js",
  "/src/modules/notes.js",
  "/src/modules/tracker.js",
  "/manifest.json",
];

// Установка: кэшируем статику
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("SW: Caching static assets");
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Активация: удаляем старые кэши
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: сначала сеть, при ошибке — кэш
self.addEventListener("fetch", (e) => {
  const { request } = e;

  // API запросы не кэшируем
  if (request.url.includes("/api/")) return;

  e.respondWith(
    fetch(request)
      .then((response) => {
        // Кэшируем успешные GET-ответы
        if (request.method === "GET" && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => {
        return caches.match(request).then(
          (cached) => cached || caches.match("/offline.html")
        );
      })
  );
});

// Push уведомления
self.addEventListener("push", (e) => {
  const data = e.data ? e.data.json() : { title: "Smart Dashboard", body: "Новое уведомление!" };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
    })
  );
});
