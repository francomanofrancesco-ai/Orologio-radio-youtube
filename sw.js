var CACHE_NAME = "orologio-radio-1628stabile";
var APP_FILES = [
  "./",
  "./index.html",
  "./natale-r101.html",
  "./manifest.json",
  "./version.json"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        return name === CACHE_NAME ? null : caches.delete(name);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") { return; }
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) { return; }

  event.respondWith(
    fetch(event.request, {cache: "no-store"}).then(function (response) {
      var copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        cache.put(event.request, copy);
      });
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        if (cached) { return cached; }
        if (event.request.mode === "navigate") {
          return caches.match("./natale-r101.html");
        }
        return cached;
      });
    })
  );
});
