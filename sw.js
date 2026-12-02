const cacheName = "gravity-bubble-v13";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((name) => name !== cacheName).map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// Network first, so edits show up on refresh and the cache still works offline.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(cacheName)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(request).then((saved) => saved || caches.match("./index.html")))
  );
});
