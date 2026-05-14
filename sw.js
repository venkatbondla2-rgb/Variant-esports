const CACHE_NAME = "variant-cache-v1";

const urlsToCache = [
  "/",
  "/index.html",
  "/games/snake.html",
  "/games/whack.html",
  "/games/memory.html",
  "/games/higher-lower.html",
  "/images/variant-logo.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});