/* Eden Designer offline shell (beta build only). The build fills in VERSION and PRECACHE.
   Pages: network first, the saved app shell when offline. App files: from the cache, fetched once.
   Other sites (aerial maps, climate, fonts) always go to the network and are never stored here.
   Projects live in the browser's own storage, not in this cache. */
const VERSION = "__VERSION__";
const PRECACHE = __PRECACHE__;
const SHELL = "eden-shell-" + VERSION;
const RUNTIME = "eden-runtime-v1";
const INDEX = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE.map((p) => new URL(p, self.registration.scope).href))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("eden-shell-") && k !== SHELL).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("timeout")), ms); p.then((v) => { clearTimeout(t); res(v); }, (err) => { clearTimeout(t); rej(err); }); });

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(withTimeout(fetch(req), 5000)
      .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(INDEX, copy)); } return res; })
      .catch(() => caches.match(INDEX)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(RUNTIME).then((c) => c.put(req, copy)); }
    return res;
  })));
});
