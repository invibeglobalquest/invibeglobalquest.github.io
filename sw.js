// Çevrimdışı destek: önce ağ (her zaman güncel), ağ yavaş/yoksa önbellek.
// Firebase ve diğer sitelere giden isteklere dokunmaz.
const SURUM = "kv-98";
const KABUK = [
  "./", "index.html", "style.css?v=24.12zzs", "ikonlar.js?v=24.12zzs", "common.js?v=24.12zzs", "app.js?v=24.12zzs", "agatha-kapak.js?v=24.12zzs", "agatha-kapak.css?v=24.12zzs", "data.json", "manifest.webmanifest",
  "medya/agatha.webp", "medya/logo-kucuk.png", "medya/logo-mini.webp", "medya/favicon.png",
  "medya/artefakt/para.webp", "medya/artefakt/inci.webp", "medya/artefakt/kupe.webp", "medya/artefakt/kolye.webp", "medya/artefakt/elmas.webp", "vendor/fonts/fonts.css?v=24.12zzs",
  "vendor/fonts/cormorant-garamond-cyrillic-600-normal.woff2",  "vendor/fonts/cormorant-garamond-cyrillic-700-normal.woff2",  "vendor/fonts/cormorant-garamond-latin-600-normal.woff2",  "vendor/fonts/cormorant-garamond-latin-700-normal.woff2",  "vendor/fonts/cormorant-garamond-latin-ext-600-normal.woff2",  "vendor/fonts/cormorant-garamond-latin-ext-700-normal.woff2",  "vendor/fonts/nunito-cyrillic-400-normal.woff2",  "vendor/fonts/nunito-cyrillic-600-normal.woff2",  "vendor/fonts/nunito-cyrillic-700-normal.woff2",  "vendor/fonts/nunito-cyrillic-800-normal.woff2",  "vendor/fonts/nunito-latin-400-normal.woff2",  "vendor/fonts/nunito-latin-600-normal.woff2",  "vendor/fonts/nunito-latin-700-normal.woff2",  "vendor/fonts/nunito-latin-800-normal.woff2",  "vendor/fonts/nunito-latin-ext-400-normal.woff2",  "vendor/fonts/nunito-latin-ext-600-normal.woff2",  "vendor/fonts/nunito-latin-ext-700-normal.woff2",  "vendor/fonts/nunito-latin-ext-800-normal.woff2",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("kv-") && k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith(".mp4") || u.pathname.endsWith(".apk") || u.pathname.endsWith("/sw.js")) return;
  // sürümlü dosyalar tam adresiyle saklanır (eski/yeni sürüm karışmaz); data.json tek kayıt
  const anahtar = u.pathname.endsWith("data.json") ? u.origin + u.pathname : u.href;
  e.respondWith(new Promise((sonuc) => {
    let bitti = false;
    const onbellek = () => caches.match(anahtar);
    const sure = setTimeout(async () => { const c = await onbellek(); if (c && !bitti) { bitti = true; sonuc(c); } }, 4000);
    fetch(e.request).then((r) => {
      // data.json yalnızca okunabiliyorsa saklanır: bozuk kayıt son sağlam kopyayı ezmez
      if (r.ok) {
        const kopya = r.clone();
        const sakla = () => caches.open(SURUM).then((c) => c.put(anahtar, kopya));
        if (anahtar === u.origin + u.pathname && u.pathname.endsWith("data.json")) r.clone().json().then(sakla, () => {});
        else sakla();
      }
      if (!bitti) { bitti = true; clearTimeout(sure); sonuc(r); }
    }).catch(async () => {
      clearTimeout(sure);
      if (!bitti) { bitti = true; sonuc((await onbellek()) || Response.error()); }
    });
  }));
});
