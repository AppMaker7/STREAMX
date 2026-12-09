const CACHE_NAME = "animeshon-shell-complete-episode-guide-v32";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=20261209-episode-cards-v29",
  "./app.js?v=20261209-complete-episode-guide-v28",
  "./manifest.json",
  "./assets/animeshon-logo-v6.svg",
  "./assets/animeshon-icon-v3.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key =>
        (key.startsWith("streamx-shell-") || key.startsWith("animora-shell-") || key.startsWith("animeshon-shell-")) &&
        key !== CACHE_NAME
      ).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match(request).then(cached => cached || caches.match("./index.html"))));
});
