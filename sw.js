const CACHE = "crm-v2";
const CDN = [
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"
];
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const u of ["./", "manifest.json", "icon-192.png", "apple-touch-icon.png"]) { try { await c.add(u); } catch (_) {} }
    for (const u of CDN) { try { await c.put(u, await fetch(u, { mode: "no-cors" })); } catch (_) {} }
    self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (CDN.includes(req.url)) {   // مكتبات Firebase: من الكاش الأول عشان الدخول يشتغل أوفلاين
    e.respondWith(caches.match(req.url).then(hit => hit || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req.url, cp)); return r; })));
    return;
  }
  if (new URL(req.url).origin === location.origin) {   // الصفحة نفسها: النت الأول، وعند الانقطاع من الكاش
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(h => h || caches.match("./"))));
  }
});
