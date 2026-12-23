// Macht die Web-App offline nutzbar. Online wird immer die neueste Fassung geladen.
const CACHE = "tetris-v1";
const DATEIEN = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // Nur eigene alte Stände löschen: andere Apps unter derselben Adresse haben eigene Caches
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith("tetris-") && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}))));
});
