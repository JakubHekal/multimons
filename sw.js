// MULTIMONS service worker: network-first, cache fallback (offline play after first visit).
const CACHE = "multimons-v4";
const CORE = [
  "./index.html",
  "./css/style.css?v=12",
  "./js/questions/aleksandrenko.js?v=12",
  "./js/questions/smisek.js?v=12",
  "./js/questions/plesinger.js?v=12",
  "./js/questions/filipenska.js?v=12",
  "./js/questions/plots.js?v=12",
  "./js/questions/exam.js?v=12",
  "./js/questions/index.js?v=12",
  "./js/data.js?v=12",
  "./js/app.js?v=12",
  "./assets/fonts/jersey15-latin.woff2",
  "./assets/fonts/jersey15-latin-ext.woff2",
  "./assets/sprites/datminek1.png",
  "./assets/icons/app-192.png",
  "./assets/icons/app-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // network-first: always try fresh files (so new deploys show up), fall back to cache when offline
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error()))
    )
  );
});
