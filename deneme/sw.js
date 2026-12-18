// Çevrimdışı destek: önce ağ (her zaman güncel), ağ yavaş/yoksa önbellek.
// Başka sitelere giden isteklere ve ses/video dosyalarına dokunmaz (videolar büyük; tarayıcı kendi önbelleğini kullanır).
const SURUM = "gz-12";
const KABUK = [
  "./", "index.html", "style.css?v=gz-12", "gizem.css?v=gz-12", "ikonlar.js?v=gz-12", "common.js?v=gz-12", "app.js?v=gz-12", "gizem.js?v=gz-12", "kilit.js?v=gz-12", "gazete.css?v=gz-12", "gazete.js?v=gz-12", "medya/m/h1.bin", "medya/m/h2.bin", "medya/m/h3.bin", "medya/m/h4.bin", "medya/m/h5.bin", "medya/m/h6.bin", "medya/m/h7.bin", "medya/m/h8.bin", "medya/m/h9.bin", "medya/m/h10.bin", "medya/m/h11.bin", "vendor/fonts/old-standard-tt-cyrillic-400-italic.woff2", "vendor/fonts/old-standard-tt-cyrillic-400-normal.woff2", "vendor/fonts/old-standard-tt-cyrillic-700-normal.woff2", "vendor/fonts/old-standard-tt-latin-400-italic.woff2", "vendor/fonts/old-standard-tt-latin-400-normal.woff2", "vendor/fonts/old-standard-tt-latin-700-normal.woff2", "vendor/fonts/old-standard-tt-latin-ext-400-italic.woff2", "vendor/fonts/old-standard-tt-latin-ext-400-normal.woff2", "vendor/fonts/old-standard-tt-latin-ext-700-normal.woff2", "vendor/fonts/oswald-cyrillic-700-normal.woff2", "vendor/fonts/oswald-latin-700-normal.woff2", "vendor/fonts/oswald-latin-ext-700-normal.woff2", "vendor/fonts/playfair-display-cyrillic-900-normal.woff2", "vendor/fonts/playfair-display-latin-900-normal.woff2", "vendor/fonts/playfair-display-latin-ext-900-normal.woff2", "vendor/fonts/unifrakturmaguntia-latin-400-normal.woff2", "veri.json", "ekran.html", "medya/m/g1.bin", "medya/m/g2.bin", "medya/m/g3.bin", "manifest.webmanifest", "medya/logo-kucuk.png", "medya/logo-mini.webp", "medya/favicon.png", "medya/ikon-192.png", "vendor/fonts/fonts.css?v=gz-12", "vendor/fonts/cormorant-garamond-cyrillic-600-normal.woff2", "vendor/fonts/cormorant-garamond-cyrillic-700-normal.woff2", "vendor/fonts/cormorant-garamond-latin-600-normal.woff2", "vendor/fonts/cormorant-garamond-latin-700-normal.woff2", "vendor/fonts/cormorant-garamond-latin-ext-600-normal.woff2", "vendor/fonts/cormorant-garamond-latin-ext-700-normal.woff2", "vendor/fonts/ibm-plex-mono-cyrillic-400-normal.woff2", "vendor/fonts/ibm-plex-mono-cyrillic-500-normal.woff2", "vendor/fonts/ibm-plex-mono-latin-400-normal.woff2", "vendor/fonts/ibm-plex-mono-latin-500-normal.woff2", "vendor/fonts/ibm-plex-mono-latin-ext-400-normal.woff2", "vendor/fonts/ibm-plex-mono-latin-ext-500-normal.woff2", "vendor/fonts/nunito-cyrillic-400-normal.woff2", "vendor/fonts/nunito-cyrillic-600-normal.woff2", "vendor/fonts/nunito-cyrillic-700-normal.woff2", "vendor/fonts/nunito-cyrillic-800-normal.woff2", "vendor/fonts/nunito-latin-400-normal.woff2", "vendor/fonts/nunito-latin-600-normal.woff2", "vendor/fonts/nunito-latin-700-normal.woff2", "vendor/fonts/nunito-latin-800-normal.woff2", "vendor/fonts/nunito-latin-ext-400-normal.woff2", "vendor/fonts/nunito-latin-ext-600-normal.woff2", "vendor/fonts/nunito-latin-ext-700-normal.woff2", "vendor/fonts/nunito-latin-ext-800-normal.woff2",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("gz-") && k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith(".mp4") || u.pathname.endsWith(".m4a") || u.pathname.endsWith(".mp3") || (u.pathname.endsWith(".bin") && !/\/[gh]\d+\.bin$/.test(u.pathname)) || u.pathname.endsWith(".apk") || u.pathname.endsWith("/sw.js")) return;
  // sürümlü dosyalar tam adresiyle saklanır (eski/yeni sürüm karışmaz); veri.json tek kayıt
  const anahtar = u.pathname.endsWith("veri.json") ? u.origin + u.pathname : u.href;
  e.respondWith(new Promise((sonuc) => {
    let bitti = false;
    const onbellek = () => caches.match(anahtar);
    const sure = setTimeout(async () => { const c = await onbellek(); if (c && !bitti) { bitti = true; sonuc(c); } }, 4000);
    fetch(e.request).then((r) => {
      // veri.json yalnızca okunabiliyorsa saklanır: bozuk kayıt son sağlam kopyayı ezmez
      if (r.ok) {
        const kopya = r.clone();
        const sakla = () => caches.open(SURUM).then((c) => c.put(anahtar, kopya));
        if (anahtar === u.origin + u.pathname && u.pathname.endsWith("veri.json")) r.clone().json().then(sakla, () => {});
        else sakla();
      }
      if (!bitti) { bitti = true; clearTimeout(sure); sonuc(r); }
    }).catch(async () => {
      clearTimeout(sure);
      if (!bitti) { bitti = true; sonuc((await onbellek()) || Response.error()); }
    });
  }));
});
