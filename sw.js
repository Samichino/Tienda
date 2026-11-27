const V = "mi-tienda-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const mismo = u.origin === location.origin;
  const cdn = /(^|\.)gstatic\.com$|^cdn\.jsdelivr\.net$/.test(u.host);
  if (!mismo && !cdn) return;
  if (mismo) {
    e.respondWith(
      fetch(r, { cache: "no-cache" }).then(res => {
        const cp = res.clone();
        caches.open(V).then(c => c.put(r, cp));
        return res;
      }).catch(() => caches.match(r).then(x => x || caches.match("./index.html")))
    );
  } else {
    e.respondWith(
      caches.match(r).then(x => x || fetch(r).then(res => {
        const cp = res.clone();
        caches.open(V).then(c => c.put(r, cp));
        return res;
      }))
    );
  }
});
