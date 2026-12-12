// Yönetici paneli: tüm takımları canlı izleme, harita, olay akışı, fotoğraflar, puan, konum ayarı
"use strict";
GUVEN.anahtar = "kv_oturum_y";

let TAKIMLAR = {}, KUCUK = {}, YONETIM = {};
let harita = null, noktaIsaret = {}, takimIsaret = {};
let acikTakim = null, sekme = "canli";

function takimKaydi(n) { return TAKIMLAR[n] || {}; }
function takimRota(n) { return rotaAl(n, TAKIMLAR[n]); }
function yon(n, k) { return ((YONETIM[n] || {})[k]) || {}; }
function artefaktVar(n, id) {
  const y = yon(n, id);
  if (typeof y.artefakt === "boolean") return y.artefakt;
  return !!(((takimKaydi(n).adimlar || {})[id]) || {}).artefakt;
}
function puanTop(n) {
  let p = 0;
  const y = YONETIM[n] || {};
  for (const k in y) p += +((y[k] || {}).puan || 0);
  return p;
}
function bonusArtefaktlar() { return Object.keys(VERI.yol_gorevleri).filter((b) => VERI.yol_gorevleri[b].artefakt_var); }
function artefaktSay(n) {
  if (!takimKaydi(n).baslangic) return 0;
  return takimRota(n).filter((id) => artefaktVar(n, id)).length + bonusArtefaktlar().filter((b) => yon(n, b).artefakt === true).length;
}
function artefaktToplam(n) { return takimRota(n).length + bonusArtefaktlar().length; }
function sonHareket(k) {
  let m = k.guncel || k.baslangic || 0;
  for (const id in k.adimlar || {}) m = Math.max(m, k.adimlar[id].varis || 0, k.adimlar[id].bitis || 0);
  return Math.max(m, k.final || 0);
}
function fotoSay() {
  let s = 0;
  for (const n in KUCUK) s += Object.keys(KUCUK[n] || {}).length;
  return s;
}
// Kaderle Pazarlık gibi eşyalı noktada: kaç eşya fotoğraflandı + küçük resimler (üstünde eşya adı)
function esyaPanel(n, k, id) {
  const s = VERI.istasyonlar[id];
  if (!s || !s.esyalar) return "";
  const kayit = (k.bonus || {})[id] || {}, tsler = Object.keys(kayit).sort();
  if (!tsler.length) return "";
  const turler = new Set(tsler.map((x) => (bonusOge(id, kayit[x]) || {}).id).filter(Boolean));
  return "<small>" + esc(t("esyaSayac", { n: turler.size, m: s.esyalar.length })) + '</small><div class="foto-izgara">' + tsler.map((x) => {
    const kk = "b_" + id + "_" + x, kc = (KUCUK[n] || {})[kk], o = bonusOge(id, kayit[x]);
    return kc ? '<img class="foto-mini" data-n="' + esc(n) + '" data-k="' + esc(kk) + '" src="' + kc + '" alt="' + esc(o ? TL(o.ad) : "") + '"' + (o ? ' title="' + esc(TL(o.ad)) + '"' : "") + ">" : "";
  }).join("") + "</div>";
}
function bonusBaslik(k, n) {
  const m = /^b_(.+)_(\d+)$/.exec(k);
  if (m) {
    return bonusEtiket(m[1], ((((TAKIMLAR[n] || {}).bonus) || {})[m[1]] || {})[m[2]]);
  }
  return noktaAdi(k.replace(/_tamam$/, "")) + (/_tamam$/.test(k) ? " · " + t("foto2") : "");
}

// ---------- PIN ----------
function pinCiz() {
  $("pinAlt").textContent = TL(VERI.etkinlik.ad);
  $("pinBaslik").textContent = t("pinBaslik");
  $("pinBtn").textContent = t("giris");
  $("pinGeri").textContent = t("takimEkrani");
  dilDugmeleri($("dilKutuPin"), pinCiz);
}
function girisYap() {
  $("pinEkran").classList.add("gizli");
  $("panel").classList.remove("gizli");
  panelBaslat();
}

// ---------- Panel ----------
function panelMetinleri() {
  document.title = t("yoneticiLink") + " · " + TL(VERI.etkinlik.ad);
  $("yBaslik").textContent = TL(VERI.etkinlik.ad);
  document.querySelectorAll(".sekme").forEach((b) => (b.textContent = t(b.dataset.sekme)));
  $("cikisBtn").textContent = t("cikis");
  $("akisBaslik").textContent = t("akis");
  $("konumBaslik").textContent = t("konumlar");
  $("konumAciklama").textContent = t("konumAciklama");
  $("pinNot").textContent = t(GUVEN.aktif() ? "pinNotGuvenli" : "pinNot");
  $("tumunuSilBtn").textContent = t("tumunuSifirla");
  const u = $("dbUyari");
  u.classList.toggle("gizli", DB.var());
  u.textContent = t("dbYok");
  raporMetinleri();
  dilDugmeleri($("dilKutu"), () => { panelMetinleri(); hepsiniCiz(); ayarlarCiz(); noktaIsaretleri(); if (sekme === "linkler") linklerCiz(); });
}

function panelBaslat() {
  panelMetinleri();
  document.querySelectorAll(".sekme").forEach((b) => (b.onclick = () => sekmeAc(b.dataset.sekme)));
  $("cikisBtn").onclick = () => { yoneticiCikis(); location.reload(); };
  $("detayKapat").onclick = detayKapat;
  $("detay").onclick = (e) => { if (e.target.id === "detay") detayKapat(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") detayKapat(); });
  $("tumunuSilBtn").onclick = tumunuSil;
  haritaKur();
  ayarlarCiz();
  veriIzle();
  setInterval(() => { $("saatSimdi").textContent = new Date().toLocaleTimeString(DIL === "tr" ? "tr-TR" : "ru-RU"); kartlarCiz(); istatistikCiz(); }, 1000);
  setInterval(() => { akisCiz(); haritaGuncelle(); if (sekme === "siralama") siralamaCiz(); if (sekme === "rapor") raporCiz(); }, 15000);
  raporDugmeleri();
}
function sekmeAc(s) {
  sekme = s;
  document.querySelectorAll(".sekme").forEach((b) => b.classList.toggle("secili", b.dataset.sekme === s));
  ["canli", "siralama", "rapor", "linkler", "ayarlar"].forEach((x) => $("s-" + x).classList.toggle("gizli", x !== s));
  if (s === "siralama") siralamaCiz();
  if (s === "rapor") raporCiz();
  if (s === "linkler") linklerCiz();
  if (s === "ayarlar") ayarlarCiz();
  if (s === "canli" && harita) setTimeout(() => harita.invalidateSize(), 50);
}

// ---------- Veri izleme ----------
let cizimBekliyor = false;
function cizimIste() {
  if (cizimBekliyor) return;
  cizimBekliyor = true;
  requestAnimationFrame(() => { cizimBekliyor = false; hepsiniCiz(); });
}
function baglantiGoster(ok) {
  const b = $("baglanti");
  b.classList.toggle("ok", !!ok);
  b.querySelector("span").textContent = DB.var() ? (ok ? t("bagli") : t("kopuk")) : t("snkYok");
}
function veriIzle() {
  if (DB.var()) {
    DB.izle("takimlar", (v) => { TAKIMLAR = v || {}; cizimIste(); }, baglantiGoster);
    DB.izle("kucuk", (v) => { KUCUK = v || {}; cizimIste(); });
    DB.izle("yonetim", (v) => { YONETIM = v || {}; cizimIste(); });
  } else {
    // Ortak veritabanı yok: yalnızca bu cihazdaki takım (deneme için)
    const yerelOku = () => {
      let d = {}, k = {};
      try { d = JSON.parse(localStorage.getItem("kv_durum")) || {}; k = JSON.parse(localStorage.getItem("kv_kucuk")) || {}; } catch (e) {}
      TAKIMLAR = d.takim ? { [d.takim]: d } : {};
      KUCUK = d.takim ? { [d.takim]: k } : {};
      cizimIste();
    };
    yerelOku();
    setInterval(yerelOku, 3000);
    window.addEventListener("storage", yerelOku);
    baglantiGoster(false);
  }
}
function hepsiniCiz() {
  istatistikCiz();
  kartlarCiz();
  akisCiz();
  haritaGuncelle();
  if (sekme === "siralama") siralamaCiz();
  if (sekme === "rapor") raporCiz();
  const ae = document.activeElement;
  if (acikTakim && !(ae && ae.tagName === "INPUT" && $("detay").contains(ae))) detayCiz();
}

// ---------- Özet ve kartlar ----------
function istatistikCiz() {
  const nolar = takimNolari(), simdi = Date.now();
  let bas = 0, bit = 0, gec = 0;
  nolar.forEach((n) => {
    const d = durumHesapla(takimKaydi(n), takimRota(n), simdi);
    if (d.faz !== "baslamadi") bas++;
    if (d.faz === "bitti") bit++;
    if (d.kalan < 0) gec++;
  });
  const kutu = (et, de, sinif) => '<div class="ist' + (sinif ? " " + sinif : "") + '"><small>' + esc(et) + "</small><b>" + de + "</b></div>";
  $("istatistik").innerHTML = kutu(t("sBasladi"), bas + "/" + nolar.length) + kutu(t("sBitirdi"), bit) +
    kutu(t("sGecikme"), gec, gec ? "uyar" : "") + kutu(t("sFoto"), fotoSay());
}

function durumMetni(n, d, html) {
  const ad = (id) => { const s = VERI.istasyonlar[id]; return s ? TL(s.baslik) : id; };
  if (html) {
    switch (d.faz) {
      case "baslamadi": return esc(t("dBaslamadi"));
      case "yol": return ikon("ok") + " " + esc(t("dYol", { x: ad(d.id) }));
      case "bekle": return ikon("saat") + " " + esc(t("dBekle", { x: ad(d.id) }));
      case "gorev": return noktaIkon(d.id) + " " + esc(t("dGorev", { x: ad(d.id) }));
      case "final": return ikon("sarnic") + " " + esc(t("dFinal"));
      default: return ikon("bayrak") + " " + esc(t("dBitti"));
    }
  }
  switch (d.faz) {
    case "baslamadi": return t("dBaslamadi");
    case "yol": return t("dYol", { x: ad(d.id) });
    case "bekle": return t("dBekle", { x: ad(d.id) });
    case "gorev": return t("dGorev", { x: ad(d.id) });
    case "final": return t("dFinal");
    default: return t("dBitti");
  }
}

function kartlarCiz() {
  const simdi = Date.now();
  let h = "";
  takimNolari().forEach((n) => {
    const k = takimKaydi(n), r = takimRota(n), d = durumHesapla(k, r, simdi);
    let sinif = "t-kart";
    if (d.faz === "baslamadi") sinif += " bos";
    else if (d.faz === "bitti") sinif += " bitti";
    else if (d.kalan < 0) sinif += " gec";
    let sayac = "";
    if (d.faz === "yol" || d.faz === "gorev" || d.faz === "final" || d.faz === "bekle") sayac = '<span class="t-sayac' + (d.kalan < 0 ? " gec" : d.kalan < 120000 ? " az" : "") + '">' + sureYaz(d.kalan) + "</span>";
    else if (d.faz === "bitti") sayac = '<span class="t-sayac">' + sureYaz(d.toplam) + "</span>";
    const gps = k.konum && k.konum.ts ? "📍 " + onceYaz(k.konum.ts, simdi) : "";
    h += '<button type="button" class="' + sinif + '" data-takim="' + esc(n) + '" style="' + renkStil(n) + '">' +
      '<div class="t-ust"><span class="t-no">' + esc(n) + "</span><span class=\"t-ad\"><b>" + esc(takimRenkAdi(n)) + "</b>" +
      (k.ad ? "<small>" + esc(k.ad) + "</small>" : "") + "</span>" + sayac + "</div>" +
      '<div class="t-durum">' + durumMetni(n, d, true) + "</div>" +
      '<div class="bar"><i style="width:' + (100 * d.tamam / (r.length || 1)) + '%"></i></div>' +
      '<div class="t-alt"><span>' + d.tamam + "/" + r.length + "</span><span>★ " + artefaktSay(n) + "</span><span>◆ " + elmasYaz(puanTop(n)) + "</span>" +
      (gps ? "<span>" + ikon("konum") + " " + esc(gps.replace(/^📍\s*/, "")) + "</span>" : "") +
      (k.baslangic ? '<span class="sag">' + esc(onceYaz(sonHareket(k), simdi)) + "</span>" : "") + "</div></button>";
  });
  const kutu = $("takimKartlari");
  kutu.innerHTML = h;
  kutu.querySelectorAll(".t-kart").forEach((b) => (b.onclick = () => detayAc(b.dataset.takim)));
}

// ---------- Olay akışı ----------
function olaylar() {
  const L2 = [];
  for (const n in TAKIMLAR) {
    const k = TAKIMLAR[n];
    if (!k || !k.baslangic) continue;
    L2.push({ ts: k.baslangic, n, tur: "basla" });
    for (const id in k.adimlar || {}) {
      const a = k.adimlar[id];
      if (a.varis) L2.push({ ts: a.varis, n, tur: "varis", id, a });
      if (a.bitis) L2.push({ ts: a.bitis, n, tur: "bitis", id, a });
    }
    // istasyon eşyası (Kaderle Pazarlık) bonus değil: akışta «eşya fotoğrafı» yazar
    for (const b in k.bonus || {}) for (const ts in k.bonus[b] || {}) L2.push({ ts: +ts, n, tur: VERI.yol_gorevleri[b] ? "bonus" : "esya", id: b, key: "b_" + b + "_" + ts });
    if (k.final) L2.push({ ts: k.final, n, tur: "final" });
  }
  return L2.sort((a, b) => b.ts - a.ts).slice(0, 80);
}
function akisCiz() {
  const ol = olaylar(), simdi = Date.now();
  if (!ol.length) { $("akis").innerHTML = '<li class="soluk">' + esc(t("akisBos")) + "</li>"; return; }
  $("akis").innerHTML = ol.map((o) => {
    let metin = "", foto = "";
    const s = VERI.istasyonlar[o.id];
    const ad = s ? TL(s.baslik) : "";
    if (o.tur === "basla") metin = ikon("baslat") + " " + esc(t("oBasla"));
    else if (o.tur === "varis") {
      metin = ikon("konum") + " " + esc(t("oVaris", { x: ad }) + (o.a.mesafe != null ? " · " + t("uzak", { m: o.a.mesafe }) : ""));
      foto = (KUCUK[o.n] || {})[o.id] ? o.id : "";
    } else if (o.tur === "bitis") {
      const sure = o.a.varis ? " (" + dakika(o.a.bitis - o.a.varis) + ")" : "";
      metin = ikon("tamam") + " " + esc(t("oBitis", { x: ad }) + sure) + (artefaktVar(o.n, o.id) ? " " + ikon("yildiz", "altin") : "");
      foto = (KUCUK[o.n] || {})[o.id + "_tamam"] ? o.id + "_tamam" : "";
    } else if (o.tur === "bonus" || o.tur === "esya") {
      metin = ikon(o.tur === "bonus" ? "yildiz" : "foto") + " " + esc(t(o.tur === "bonus" ? "oBonus" : "oEsya", { x: bonusBaslik(o.key, o.n) }));
      foto = (KUCUK[o.n] || {})[o.key] ? o.key : "";
    } else metin = ikon("bayrak") + " " + esc(t("oFinal"));
    return '<li><span class="a-saat">' + saat(o.ts) + "<small>" + esc(onceYaz(o.ts, simdi)) + "</small></span>" +
      '<span class="t-no kucuk" style="' + renkStil(o.n) + '">' + esc(o.n) + "</span>" +
      '<span class="a-metin"><b>' + esc(takimRenkAdi(o.n)) + "</b> " + metin + "</span>" +
      (foto ? '<img class="foto-mini" data-n="' + esc(o.n) + '" data-k="' + esc(foto) + '" src="' + KUCUK[o.n][foto] + '" alt="">' : "") + "</li>";
  }).join("");
  $("akis").querySelectorAll("img[data-k]").forEach((img) => (img.onclick = () => tamFoto(img.dataset.n, img.dataset.k, img.src)));
}
async function tamFoto(n, k, kucukSrc) {
  const img = fotoGoster(kucukSrc, takimEtiket(n) + " · " + bonusBaslik(k, n));
  if (!DB.var()) return;
  try {
    const buyuk = await DB.get("foto/" + n + "/" + k);
    if (buyuk && img.src === kucukSrc) img.src = buyuk;
  } catch (e) {}
}

// ---------- Harita ----------
function haritaKur() {
  if (typeof window.L === "undefined" || !window.L.map) { $("harita").innerHTML = '<p class="soluk" style="padding:16px">Harita yüklenemedi.</p>'; return; }
  const b = VERI.baslangic;
  harita = window.L.map("harita", { scrollWheelZoom: false }).setView([b.lat, b.lng], 16);
  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: "© OpenStreetMap"
  }).addTo(harita);
  noktaIsaretleri();
  const sinir = window.L.latLngBounds([[b.lat, b.lng]].concat(Object.values(VERI.istasyonlar).map((s) => [s.lat, s.lng])));
  harita.fitBounds(sinir, { padding: [24, 24] });
}
function noktaIsaretleri() {
  if (!harita) return;
  const Lf = window.L;
  const ekle = (id, n, emoji, ad) => {
    const ikon = Lf.divIcon({ className: "", html: '<div class="n-isaret' + (n.dogrula ? " dogrula" : "") + '">' + emoji + "</div>", iconSize: [34, 34], iconAnchor: [17, 17] });
    if (noktaIsaret[id]) {
      noktaIsaret[id].setLatLng([n.lat, n.lng]).setIcon(ikon);
      noktaIsaret[id].setTooltipContent(ad);
    } else {
      const m = Lf.marker([n.lat, n.lng], { icon: ikon, zIndexOffset: -100 }).addTo(harita).bindTooltip(ad);
      noktaIsaret[id] = m;
    }
  };
  ekle(VERI.baslangic.id, VERI.baslangic, ikon("sarnic"), TL(VERI.baslangic.ad) + " · " + t("baslangicN") + " / " + t("finalN"));
  for (const id in VERI.istasyonlar) {
    const s = VERI.istasyonlar[id];
    ekle(id, s, noktaIkon(id), TL(s.baslik) + " — " + TL(s.yer) + (s.dogrula ? " ⚠ " + t("dogrula") : ""));
  }
  haritaGuncelle();
}
function haritaGuncelle() {
  if (!harita) return;
  const Lf = window.L, simdi = Date.now();
  takimNolari().forEach((n, sira) => {
    const k = takimKaydi(n), r = takimRota(n), d = durumHesapla(k, r, simdi);
    let konum = null, canli = false;
    if (d.faz !== "baslamadi") {
      if (k.konum && k.konum.ts && simdi - k.konum.ts < 5 * 60000) { konum = [k.konum.lat, k.konum.lng]; canli = true; }
      else {
        const hedef = d.faz === "final" || d.faz === "bitti" ? VERI.baslangic : nokta(d.id);
        const aci = (sira / 10) * 2 * Math.PI;
        konum = [hedef.lat + 0.00009 * Math.sin(aci), hedef.lng + 0.00012 * Math.cos(aci)];
      }
    }
    if (!konum) { if (takimIsaret[n]) { harita.removeLayer(takimIsaret[n]); delete takimIsaret[n]; } return; }
    const ikon = Lf.divIcon({
      className: "", iconSize: [30, 30], iconAnchor: [15, 15],
      html: '<div class="t-isaret' + (canli ? "" : " tahmini") + (d.kalan < 0 ? " gec" : "") + '" style="' + renkStil(n) + '">' + esc(n) + "</div>"
    });
    const ipucu = takimEtiket(n) + " — " + durumMetni(n, d) + (canli ? " · 📍 " + onceYaz(k.konum.ts, simdi) : " · " + t("gpsYok"));
    if (takimIsaret[n]) takimIsaret[n].setLatLng(konum).setIcon(ikon).setTooltipContent(ipucu);
    else {
      takimIsaret[n] = Lf.marker(konum, { icon: ikon, zIndexOffset: 500 }).addTo(harita).bindTooltip(ipucu);
      takimIsaret[n].on("click", () => detayAc(n));
    }
  });
}

// ---------- Takım detayı ----------
function detayAc(n) {
  acikTakim = n;
  detayCiz();
  $("detay").classList.add("acik");
  $("detay").setAttribute("aria-hidden", "false");
}
function detayKapat() {
  acikTakim = null;
  $("detay").classList.remove("acik");
  $("detay").setAttribute("aria-hidden", "true");
}
function puanGirdi(n, k) {
  const p = yon(n, k).puan || 0;
  return '<label class="puan-girdi"><span>' + esc(t("elmasGir")) + '</span><input type="number" inputmode="numeric" step="1" data-n="' + esc(n) + '" data-k="' + esc(k) + '" value="' + p + '"></label>';
}
function detayCiz() {
  const n = acikTakim;
  if (!n) return;
  const k = takimKaydi(n), r = takimRota(n), simdi = Date.now(), d = durumHesapla(k, r, simdi);
  // geri alınabilecek tek işaret: son yapılan (final, mevcut noktanın varışı ya da önceki noktanın bitişi)
  let geri = null;
  if (k.final) geri = { tur: "final" };
  else if (d.faz === "gorev") geri = { tur: "varis", id: d.id };
  else if (d.tamam > 0) geri = { tur: "bitis", id: r[d.tamam - 1] };
  const geriBtn = (tur, id) => geri && geri.tur === tur && (tur === "final" || geri.id === id)
    ? '<button type="button" class="geri-al" data-n="' + esc(n) + '" data-id="' + esc(id || "") + '" data-tur="' + tur + '">' + esc(t("geriAl")) + "</button>" : "";
  $("detayBaslik").innerHTML = '<span class="t-no" style="' + renkStil(n) + '">' + esc(n) + "</span> " + esc(takimRenkTamAd(n, k.ad));
  let h = '<p class="t-durum">' + durumMetni(n, d, true) + "</p>";
  h += '<div class="ozet-kart kart"><div><small>' + esc(t("baslangicN")) + "</small><b>" + saat(k.baslangic) + "</b></div>" +
    "<div><small>" + esc(t("sure")) + "</small><b>" + (k.baslangic ? sureYaz((k.final || simdi) - k.baslangic) : "—") + "</b></div>" +
    "<div><small>★</small><b>" + artefaktSay(n) + "/" + artefaktToplam(n) + "</b></div>" +
    "<div><small>" + esc(t("puan")) + "</small><b>" + elmasYaz(puanTop(n)) + "</b></div></div>";
  if (k.konum && k.konum.ts) {
    h += '<p class="soluk">📍 GPS ' + saat(k.konum.ts) + " (" + esc(onceYaz(k.konum.ts, simdi)) + "), ±" + (k.konum.acc ?? "?") + ' m · <a target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + k.konum.lat + "," + k.konum.lng + '">' + esc(t("haritadaAc")) + "</a></p>";
  }
  h += '<div class="d-liste">';
  let onceki = k.baslangic;
  r.forEach((id, i) => {
    const s = VERI.istasyonlar[id], a = (k.adimlar || {})[id] || {};
    const [pb, ps] = k.baslangic ? planDilim(k.baslangic, i) : [null, null];
    const kc = (KUCUK[n] || {})[id], kt = (KUCUK[n] || {})[id + "_tamam"]; // kc: yalnız eski kayıtlarda (varış fotoğrafı)
    const yolSure = a.varis && onceki ? a.varis - onceki : null;
    const gorevSure = a.bitis && a.varis ? a.bitis - a.varis : null;
    const yolGec = yolSure != null && yolSure > noktaMs(), gorevGec = !!(a.bitis && onceki && a.bitis - onceki > noktaMs());
    const art = artefaktVar(n, id);
    h += '<div class="d-satir' + (a.bitis ? " tamam" : i === d.i ? " aktif" : "") + '">' +
      (kc ? '<img class="foto-mini" data-n="' + esc(n) + '" data-k="' + esc(id) + '" src="' + kc + '" alt="" title="' + esc(t("foto1")) + '">' : "") +
      (!kc && !kt ? '<span class="foto-mini bos">' + (i + 1) + "</span>" : "") +
      (kt ? '<img class="foto-mini odul" data-n="' + esc(n) + '" data-k="' + esc(id + "_tamam") + '" src="' + KUCUK[n][id + "_tamam"] + '" alt="" title="' + esc(t("foto2")) + '">' : "") +
      '<div class="d-bilgi"><b>' + (i + 1) + ". " + noktaIkon(id) + " " + esc(TL(s.baslik)) + "</b>" +
      "<small>" + esc(t("kPlan")) + " " + saat(pb) + "–" + saat(ps) + " · " + esc(t("kVaris")) + " " + saat(a.varis) +
      (yolSure != null ? ' <span class="' + (yolGec ? "kirmizi-yazi" : "") + '">(' + esc(t("kYol")) + " " + dakika(yolSure) + ")</span>" : "") +
      " · " + esc(t("kBitis")) + " " + saat(a.bitis) +
      (gorevSure != null ? ' <span class="' + (gorevGec ? "kirmizi-yazi" : "") + '">(' + esc(t("kGorev")) + " " + dakika(gorevSure) + ")</span>" : "") +
      (a.mesafe != null ? ' · <span class="' + (a.mesafe > 150 ? "kirmizi-yazi" : "") + '">📍 ' + a.mesafe + " m</span>" : "") + "</small>" + esyaPanel(n, k, id) + "</div>" +
      '<div class="d-islem">' + geriBtn("bitis", id) + geriBtn("varis", id) + '<button type="button" class="yildiz' + (art ? " var" : "") + '" data-n="' + esc(n) + '" data-k="' + esc(id) + '" data-v="' + (art ? 1 : 0) + '" title="' + esc(TL(s.artefakt)) + '" aria-label="' + esc(t("artefakt")) + '">' + (art ? "★" : "☆") + "</button>" +
      puanGirdi(n, id) + "</div></div>";
    if (a.bitis) onceki = a.bitis;
  });
  h += "</div>";
  // Yol görevleri
  h += '<h3 class="kucuk-baslik">' + esc(t("yolGorevleri")) + "</h3>";
  for (const b in VERI.yol_gorevleri) {
    const g = VERI.yol_gorevleri[b], tsler = Object.keys(((k.bonus || {})[b]) || {}).sort();
    const art = yon(n, b).artefakt === true;
    // kedi türleri: kaç tür bulundu (her tür bir kez sayılır); fotoğrafın üstünde tür adı
    const kayit = (k.bonus || {})[b] || {}, turler = new Set(tsler.map((x) => (bonusOge(b, kayit[x]) || {}).id).filter(Boolean));
    const ozet = (g.kediler ? t("kediBulundu", { n: turler.size, m: g.kediler.length }) + " · " : "") + t("fotoSayisi", { n: tsler.length });
    h += '<div class="d-satir bonus"><div class="d-bilgi"><b>' + noktaIkon(b) + " " + esc(TL(g.baslik)) + "</b><small>" + esc(ozet) + "</small>" +
      '<div class="foto-izgara">' + tsler.map((x) => {
        const kk = "b_" + b + "_" + x, kc = (KUCUK[n] || {})[kk], o = bonusOge(b, kayit[x]);
        return kc ? '<img class="foto-mini" data-n="' + esc(n) + '" data-k="' + esc(kk) + '" src="' + kc + '" alt="' + esc(o ? TL(o.ad) : "") + '"' + (o ? ' title="' + esc(TL(o.ad)) + '"' : "") + ">" : "";
      }).join("") + "</div></div>" +
      '<div class="d-islem">' + (g.artefakt_var ? '<button type="button" class="yildiz' + (art ? " var" : "") + '" data-n="' + esc(n) + '" data-k="' + esc(b) + '" data-v="' + (art ? 1 : 0) + '" title="' + esc(TL(g.artefakt)) + '">' + (art ? "★" : "☆") + "</button>" : "") +
      puanGirdi(n, b) + "</div></div>";
  }
  if (k.final) h += '<p class="t-durum">' + ikon("bayrak") + " " + esc(t("oFinal")) + " · " + saat(k.final) + " " + geriBtn("final") + "</p>";
  // takımın oyun raporu (takıma gönderilebilir link; takım linki gibi herkese açık)
  if (k.baslangic) h += '<a class="btn ikincil kucuk" target="_blank" rel="noopener" href="rapor.html?t=' + encodeURIComponent(n) + "&dil=" + DIL + '">' + ikon("rapor") + " " + esc(t("raporBtn")) + "</a>";
  h += '<button type="button" class="btn kirmizi kucuk" id="sifirlaBtn">' + esc(t("sifirla")) + "</button>";
  const ic = $("detayIc");
  ic.innerHTML = h;
  ic.querySelectorAll("img[data-k]").forEach((img) => (img.onclick = () => tamFoto(img.dataset.n, img.dataset.k, img.src)));
  ic.querySelectorAll(".yildiz").forEach((b) => (b.onclick = () => yonetimYaz(b.dataset.n, b.dataset.k, "artefakt", b.dataset.v !== "1")));
  ic.querySelectorAll(".geri-al").forEach((b) => (b.onclick = () => geriAl(b.dataset.n, b.dataset.id, b.dataset.tur)));
  ic.querySelectorAll(".puan-girdi input").forEach((inp) => (inp.onchange = () => {
    const v = parseInt(inp.value, 10);
    yonetimYaz(inp.dataset.n, inp.dataset.k, "puan", isFinite(v) ? v : 0);
    inp.blur();
  }));
  $("sifirlaBtn").onclick = () => takimSifirla(n);
}
// Liderin yanlışlıkla bastığı son işareti geri alır; lider telefonu 20 sn içinde güncellenir
async function geriAl(n, id, tur) {
  if (!confirm(t("geriAlOnay", { n, x: tur === "final" ? t("oFinal") : noktaAdi(id) }))) return;
  const p = { duzeltme: Date.now() };
  if (tur === "final") p.final = null;
  else if (tur === "bitis") { p["adimlar/" + id + "/bitis"] = null; p["adimlar/" + id + "/artefakt"] = null; p["adimlar/" + id + "/foto2"] = null; }
  else p["adimlar/" + id] = null;
  if (!DB.var()) {
    const d = TAKIMLAR[n] || {};
    if (tur === "final") delete d.final;
    else if (tur === "bitis") { delete d.adimlar[id].bitis; delete d.adimlar[id].artefakt; }
    else delete d.adimlar[id];
    try { localStorage.setItem("kv_durum", JSON.stringify(d)); } catch (e) {}
    hepsiniCiz();
    return;
  }
  try {
    await DB.patch("takimlar/" + n, p);
    const k = tur === "varis" ? id : tur === "bitis" ? id + "_tamam" : null;
    if (k) await Promise.all([DB.sil("kucuk/" + n + "/" + k), DB.sil("foto/" + n + "/" + k)]).catch(() => {});
  } catch (e) { alert(t("kopuk")); }
  if (document.activeElement) document.activeElement.blur();
  detayCiz();
}
async function yonetimYaz(n, k, alan, deger) {
  YONETIM[n] = YONETIM[n] || {};
  YONETIM[n][k] = Object.assign({}, YONETIM[n][k], { [alan]: deger });
  hepsiniCiz();
  detayCiz();
  if (!DB.var()) return;
  try { await DB.put("yonetim/" + n + "/" + k + "/" + alan, deger); } catch (e) { alert(t("kopuk")); }
}
async function takimSifirla(n) {
  if (!confirm(t("sifirlaOnay", { n }))) return;
  if (DB.var()) {
    try { await Promise.all(["takimlar", "kucuk", "foto", "yonetim"].map((p) => DB.sil(p + "/" + n))); }
    catch (e) { alert(t("kopuk")); return; }
  } else {
    try { localStorage.removeItem("kv_durum"); localStorage.removeItem("kv_kucuk"); } catch (e) {}
  }
  delete TAKIMLAR[n]; delete KUCUK[n]; delete YONETIM[n];
  detayKapat();
  hepsiniCiz();
}
async function tumunuSil() {
  if (!confirm(t("tumunuOnay"))) return;
  if (DB.var()) {
    try { await Promise.all(["takimlar", "kucuk", "foto", "yonetim"].map((p) => DB.sil(p))); }
    catch (e) { alert(t("kopuk")); return; }
  }
  TAKIMLAR = {}; KUCUK = {}; YONETIM = {};
  hepsiniCiz();
}

// ---------- Sıralama ----------
function siralamaCiz() {
  const simdi = Date.now();
  const satir = takimNolari().map((n) => {
    const k = takimKaydi(n), r = takimRota(n), d = durumHesapla(k, r, simdi);
    return { n, k, d, r, art: artefaktSay(n), puan: puanTop(n), sure: d.faz === "bitti" ? d.toplam : Infinity };
  });
  satir.sort((a, b) => b.art - a.art || b.puan - a.puan || a.sure - b.sure || b.d.tamam - a.d.tamam || a.n - b.n);
  let h = "<thead><tr><th>" + esc(t("sira")) + "</th><th>" + esc(t("takim")) + "</th><th>★</th><th>" + esc(t("puan")) + "</th><th>" + esc(t("tamamNokta")) + "</th><th>" + esc(t("sure")) + "</th></tr></thead><tbody>";
  satir.forEach((s, i) => {
    const sure = s.d.faz === "bitti" ? sureYaz(s.d.toplam) + " " + ikon("bayrak") : s.k.baslangic ? sureYaz(simdi - s.k.baslangic) : "—";
    h += '<tr data-takim="' + esc(s.n) + '"><td>' + (i + 1) + '</td><td><span class="t-no kucuk" style="' + renkStil(s.n) + '">' + esc(s.n) + "</span> " + esc(takimRenkTamAd(s.n, s.k.ad)) +
      '</td><td class="sayi">' + s.art + '</td><td class="sayi">' + elmasYaz(s.puan) + '</td><td class="sayi">' + s.d.tamam + "/" + s.r.length + '</td><td class="sayi">' + sure + "</td></tr>";
  });
  $("siraTablo").innerHTML = h + "</tbody>";
  $("raporLink").innerHTML = ikon("rapor") + " " + esc(t("raporTum"));
  $("raporLink").href = "rapor.html?dil=" + DIL;
  $("siraTablo").querySelectorAll("tr[data-takim]").forEach((tr) => (tr.onclick = () => detayAc(tr.dataset.takim)));
}

// ---------- Rapor: bütün oyunun raporu (özet, sıralama, istasyonlar, süre matrisi, bonuslar, olay akışı; PDF / Excel / ZIP) ----------
function raporMetinleri() {
  if (!$("rpAcik")) return;
  $("rpAcik").textContent = RP.rt("acik");
  $("rpPdf").innerHTML = ikon("rapor") + " " + esc(RP.rt("pdf"));
  $("rpPdf").href = "rapor.html?dil=" + DIL;
  $("rpExcel").innerHTML = ikon("indir") + " " + esc(RP.rt("excel"));
  $("rpZip").innerHTML = ikon("indir") + " " + esc(RP.rt("zip"));
  $("rpZipNot").textContent = RP.rt("zipNot");
  $("rpOzetBaslik").textContent = RP.rt("ozet");
  $("rpSiraBaslik").textContent = t("siralama");
  $("rpIstBaslik").textContent = RP.rt("istasyonlar");
  $("rpMatrisBaslik").textContent = RP.rt("matris");
  $("rpIstAcik").textContent = RP.rt("istAcik", { dk: noktaDk() });
  $("rpMatrisAcik").textContent = RP.rt("matrisAcik", { dk: noktaDk() });
  $("rpBonusBaslik").textContent = t("yolGorevleri");
  $("rpAkisBaslik").textContent = RP.rt("akisTum");
}
let raporMesgul = false;
function raporDugmeleri() {
  const durum = (s, hata) => { $("rpDurum").textContent = s; $("rpDurum").classList.toggle("hata", !!hata); };
  $("rpExcel").onclick = () => {
    try { RP.excelIndir(); durum(RP.rt("excelHazir")); } catch (e) { durum(RP.rt("hata", { x: e.message }), true); }
  };
  $("rpZip").onclick = async () => {
    if (raporMesgul) return;
    raporMesgul = true;
    $("rpZip").disabled = $("rpExcel").disabled = true;
    try { await RP.hepsiniIndir((s) => durum(s)); } catch (e) { durum(RP.rt("hata", { x: e.message }), true); }
    raporMesgul = false;
    $("rpZip").disabled = $("rpExcel").disabled = false;
  };
}
function raporCiz() {
  const G = RP.genel(), simdi = Date.now();
  const kutu = (et, de) => '<div class="ist"><small>' + esc(et) + "</small><b>" + de + "</b></div>";
  const rozet = (n) => '<span class="t-no kucuk" style="' + renkStil(n) + '">' + esc(n) + "</span>";
  const dkY = (ms) => (ms == null ? "—" : RP.dk(ms) + " " + esc(t("dk")));
  $("rpGenel").innerHTML = (G.basladi ? "" : '<p class="soluk rp-bos">' + esc(RP.rt("bos")) + "</p>") +
    kutu(t("sBasladi"), G.basladi + "/" + G.takim) + kutu(t("sBitirdi"), G.bitti + "/" + G.takim) +
    kutu(RP.rt("ilkBas"), saat(G.ilk)) + kutu(RP.rt("sonFinal"), saat(G.son)) +
    kutu(RP.rt("enHizliTakim"), G.enHizli ? rozet(G.enHizli.n) + " " + sureYaz(G.enHizli.sure) : "—") + kutu(RP.rt("ortSure"), G.ortSure != null ? sureYaz(G.ortSure) : "—") +
    kutu(RP.rt("toplamArt"), G.art + (G.artToplam ? "<small>/" + G.artToplam + "</small>" : "")) + kutu(RP.rt("toplamElmas"), elmasYaz(G.elmas)) + kutu(t("sFoto"), G.foto);

  // sıralama
  let h = "<thead><tr><th>" + esc(t("sira")) + "</th><th>" + esc(t("takim")) + "</th><th>★</th><th>" + esc(t("puan")) + "</th><th>" + esc(t("tamamNokta")) + "</th><th>" + esc(t("raporBaslangic")) +
    "</th><th>" + esc(t("raporBitis")) + "</th><th>" + esc(t("toplamSure")) + "</th><th>" + esc(RP.rt("foto")) + "</th></tr></thead><tbody>";
  RP.sirali().forEach((s, i) => {
    const sure = s.sure != null ? sureYaz(s.sure) + " " + ikon("bayrak") : s.k.baslangic ? sureYaz(simdi - s.k.baslangic) : "—";
    h += '<tr data-takim="' + esc(s.n) + '"><td>' + (i + 1) + "</td><td>" + rozet(s.n) + " " + esc(takimRenkTamAd(s.n, s.k.ad)) + '</td><td class="sayi">' + s.art +
      '</td><td class="sayi">' + elmasYaz(s.puan) + '</td><td class="sayi">' + s.d.tamam + "/" + s.r.length + '</td><td class="sayi">' + saat(s.k.baslangic) +
      '</td><td class="sayi">' + saat(s.k.final) + '</td><td class="sayi">' + sure + '</td><td class="sayi">' + s.foto + "</td></tr>";
  });
  $("rpSira").innerHTML = h + "</tbody>";

  // istasyonlar
  const I = RP.istasyonlar();
  h = "<thead><tr><th>" + esc(RP.rt("nokta")) + "</th><th>" + esc(RP.rt("bitti")) + "</th><th>" + esc(RP.rt("ort")) + "</th><th>" + esc(RP.rt("enHizli")) + "</th><th>" + esc(RP.rt("enYavas")) +
    "</th><th>★</th><th>" + esc(t("puan")) + "</th><th>" + esc(RP.rt("foto")) + "</th></tr></thead><tbody>";
  I.forEach((x) => {
    h += "<tr><td>" + noktaIkon(x.id) + " " + esc(noktaAdi(x.id)) + '</td><td class="sayi">' + x.bitti + "/" + x.takim + '</td><td class="sayi">' + dkY(x.ort) +
      '</td><td class="sayi">' + (x.enHizli ? rozet(x.enHizli.n) + " " + dkY(x.enHizli.ms) : "—") + '</td><td class="sayi">' + (x.enYavas ? rozet(x.enYavas.n) + " " + dkY(x.enYavas.ms) : "—") +
      '</td><td class="sayi">' + x.art + '</td><td class="sayi">' + elmasYaz(x.elmas) + '</td><td class="sayi">' + x.foto + "</td></tr>";
  });
  $("rpIst").innerHTML = h + "</tbody>";

  // süre matrisi: satır istasyon, sütun takım
  const nolar = takimNolari();
  h = "<thead><tr><th>" + esc(RP.rt("nokta")) + "</th>" + nolar.map((n) => "<th>" + rozet(n) + "</th>").join("") + "<th>" + esc(RP.rt("ort")) + "</th></tr></thead><tbody>";
  I.forEach((x) => {
    h += "<tr><td>" + noktaIkon(x.id) + " " + esc(noktaAdi(x.id)) + "</td>" + nolar.map((n) => {
      const a = x.hucre[n];
      if (!a) return "<td></td>";
      if (a.topMs == null) return '<td class="bos">' + (a.varis ? "…" : "") + "</td>";
      return '<td class="' + (a.gec ? "gec" : "") + '" title="' + esc(takimEtiket(n) + " · " + t("kVaris") + " " + saat(a.varis) + " · " + t("kBitis") + " " + saat(a.bitis) + (a.gorevMs != null ? " · " + t("kGorev") + " " + RP.dk(a.gorevMs) + " " + t("dk") : "")) + '">' + RP.dk(a.topMs) +
        (a.art ? ' <i class="yz">★</i>' : "") + (a.elmas ? ' <i class="el">◆</i>' : "") + "</td>";
    }).join("") + '<td class="ort">' + (x.ort != null ? RP.dk(x.ort) : "—") + "</td></tr>";
  });
  $("rpMatris").innerHTML = h + "</tbody>";

  // bonuslar: satır takım, sütun görev
  const B = RP.bonuslar(), bidler = Object.keys(VERI.yol_gorevleri);
  h = "<thead><tr><th>" + esc(t("takim")) + "</th>" + bidler.map((b) => "<th>" + noktaIkon(b) + " " + esc(TL(VERI.yol_gorevleri[b].baslik)) + "</th>").join("") + "</tr></thead><tbody>";
  nolar.filter((n) => takimKaydi(n).baslangic).forEach((n) => {
    h += '<tr data-takim="' + esc(n) + '"><td>' + rozet(n) + " " + esc(takimRenkAdi(n)) + "</td>" + bidler.map((b) => {
      const x = B.find((y) => y.n === n && y.b === b);
      if (!x || (!x.foto && !x.art && !x.elmas)) return '<td class="sayi soluk">—</td>';
      return '<td class="sayi"' + (x.turler.length ? ' title="' + esc(x.turler.map((o) => TL(o.ad)).join(", ")) + '"' : "") + ">" + ikon("foto") + " " + x.foto +
        (x.turSay ? " · " + esc(x.turSay) : "") + (x.art ? ' <i class="yz">★</i>' : "") + (x.elmas ? " · ◆ " + elmasYaz(x.elmas) : "") + "</td>";
    }).join("") + "</tr>";
  });
  $("rpBonus").innerHTML = h + "</tbody>";

  // olay akışı (açılınca çizilir; açık kalır)
  if ($("rpAkisKutu").open) akisTabloCiz();
  else $("rpAkisKutu").ontoggle = () => { if ($("rpAkisKutu").open) akisTabloCiz(); };
  ["rpSira", "rpBonus"].forEach((id) => $(id).querySelectorAll("tr[data-takim]").forEach((tr) => (tr.onclick = () => detayAc(tr.dataset.takim))));
}
function akisTabloCiz() {
  const L = RP.akis();
  $("rpAkis").innerHTML = "<thead><tr><th>" + esc(RP.rt("saat")) + "</th><th>" + esc(t("takim")) + "</th><th>" + esc(RP.rt("olay")) + "</th><th>" + esc(RP.rt("ayrinti")) + "</th></tr></thead><tbody>" +
    (L.length ? L.map((o) => "<tr><td>" + saat(o.ts) + '</td><td><span class="t-no kucuk" style="' + renkStil(o.n) + '">' + esc(o.n) + "</span> " + esc(takimRenkAdi(o.n)) + "</td><td>" + esc(o.olay) + "</td><td>" + esc(o.ayrinti) + "</td></tr>").join("")
      : '<tr><td colspan="4" class="soluk">' + esc(t("akisBos")) + "</td></tr>") + "</tbody>";
}

// ---------- Linkler (QR) ----------
function siteKok() { return (VERI.etkinlik.site_url || location.origin + location.pathname.replace(/[^/]*$/, "")).replace(/\/?$/, "/"); }
function qrSvg(metin) {
  if (typeof qrcode !== "function") return "";
  const q = qrcode(0, "M");
  q.addData(metin);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}
function linkKart(baslik, alt, link, ek, renkNo) {
  return '<div class="kart link-kart"><div class="qr" aria-hidden="true">' + qrSvg(link) + '</div><div class="link-bilgi">' +
    "<h3>" + (renkNo ? '<span class="t-no kucuk" style="' + renkStil(renkNo) + '">' + esc(renkNo) + "</span> " : "") + esc(baslik) + "</h3>" +
    (alt ? '<p class="soluk">' + esc(alt) + "</p>" : "") + (ek || "") +
    "<code>" + esc(link) + '</code><button type="button" class="metin-btn kopyala" data-link="' + esc(link) + '">' + esc(t("kopyala")) + "</button></div></div>";
}
function linklerCiz() {
  const kok = siteKok(), kodlar = VERI.lider_kodlari || {};
  let h = '<div class="link-ust"><p class="soluk">' + esc(t("linkAcik")) + '</p><a class="btn ikincil kucuk" href="ekran.html" target="_blank" rel="noopener">' + ikon("ekran") + " " + esc(t("ekranLink")) + '</a><a class="btn ikincil kucuk" href="baski.html">' + esc(t("baskiPaketi")) + '</a><button type="button" class="btn ana kucuk" id="yazdirBtn">' + esc(t("yazdir")) + "</button></div>";
  h += '<h2 class="bolum-baslik">' + esc(t("ortakLink")) + "</h2>";
  h += '<div class="link-izgara">' + linkKart(TL(VERI.etkinlik.ad), t("ortakAcik"), kok) + linkKart(t("vgBaslik"), t("vgLinkAcik"), kok + "videograf.html") + "</div>";
  h += '<h2 class="bolum-baslik sayfa-kir">' + esc(t("liderLinkleri")) + '</h2><p class="uyari-yazi">⚠ ' + esc(t("liderUyari")) + '</p><div class="link-izgara">';
  takimNolari().forEach((n) => {
    if (!kodlar[n]) return;
    const link = kok + "?t=" + encodeURIComponent(n) + "&k=" + encodeURIComponent(kodlar[n]);
    h += linkKart(takimRenkAdi(n) + " · " + t("liderLink"), t("ilkNokta", { x: noktaAdi(VERI.rotalar[n][0]) }), link,
      "<p>" + esc(t("kod")) + ': <b class="kod">' + esc(kodlar[n]) + "</b></p>", n);
  });
  h += "</div>";
  h += '<div id="tadimCevap"></div>';
  const s = $("s-linkler");
  s.innerHTML = h;
  tadimYukle().then((m) => { const k = $("tadimCevap"); if (k) k.innerHTML = tadimCevapHTML(m); });
  $("yazdirBtn").onclick = () => window.print();
  s.querySelectorAll(".kopyala").forEach((b) => (b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.link); }
    catch (e) { prompt(t("kopyala"), b.dataset.link); return; }
    b.textContent = t("kopyalandi");
    setTimeout(() => (b.textContent = t("kopyala")), 1600);
  }));
}

// Tadım cevapları (materyal.json → tadim): yalnız yönetici panelinde ve koordinatörün baskı kartında; oyuncu uygulaması bilmez
let TADIM = null;
async function tadimYukle() {
  if (TADIM) return TADIM;
  try { const r = await fetch("materyal.json?t=" + Date.now()); TADIM = (await r.json()).tadim || []; }
  catch (e) { return []; }
  return TADIM;
}
function tadimCevapHTML(m) {
  if (!m.length) return "";
  const z = VERI.istasyonlar.ziyafet || {};
  return '<h2 class="bolum-baslik sayfa-kir">' + esc(t("tadimY", { n: m.length })) + "</h2>" +
    '<p class="uyari-yazi">⚠ ' + esc(t("tadimUyari")) + "</p>" + (z.kosul ? '<p class="soluk">' + esc(TL(z.kosul)) + "</p>" : "") +
    '<div class="kart"><ol class="tadim-liste">' + m.map((u) => "<li>" +
      (u.foto ? '<a class="tadim-foto" href="' + esc(u.foto) + '" target="_blank" rel="noopener"><img src="' + esc(u.foto) + '" alt="" loading="lazy" decoding="async"></a>' : "") +
      "<div><b>" + esc(TL(u.ad)) + "</b><small>" + esc(TL(u.icerik)) + "</small></div></li>").join("") + "</ol></div>";
}

// ---------- Ayarlar: güvenlik ----------
// Firebase → Realtime Database → Rules için tam metin. davet.js → DAVET_KURALLARI ile birebir aynı olmalı
// (hangi panelden kopyalanırsa kopyalansın davet dalı da, üyenin kedi fotoğrafı izni de kaybolmasın).
function kurallarMetni() {
  const a = GUVEN.alan(), Y = "auth != null && auth.token.email == 'yonetici@" + a + "'";
  const T = "auth != null && (auth.token.email == 'takim' + $n + '@" + a + "' || auth.token.email == 'yonetici@" + a + "')";
  // Lider olmayan oyuncu (giriş yapmadan) yalnız kedi bonusuna fotoğraf ekler: takım başlamış olmalı, yalnız yeni kayıt
  // (aynısını yeniden göndermek serbest, silmek/değiştirmek yok), tür adı ve resim boyutu sınırlı
  const bas = "root.child('takimlar/' + $n + '/baslangic').exists()", yeni = "(!data.exists() || data.val() == newData.val())";
  const UK = bas + " && $ts.matches(/^[0-9]+$/) && $ts.length == 13 && newData.isString() && newData.val().matches(/^[a-z0-9_]+$/) && newData.val().length <= 30 && " + yeni;
  const UR = (sinir) => bas + " && $k.matches(/^b_kedi_[0-9]+$/) && $k.length == 20 && newData.isString() && newData.val().beginsWith('data:image/') && newData.val().length < " + sinir + " && " + yeni;
  // Okuma açık: izleyiciler hesap açmaz (Firebase aynı IP'den saatte 100 yeni hesap sınırı); yazma ve kodlar korumalı
  return JSON.stringify({ rules: {
    // yönetici her şeye (tümünü sıfırla dahil), lider yalnızca kendi takımına yazar
    takimlar: { ".read": true, ".write": Y, "$n": { ".write": T, bonus: { kedi: { "$ts": { ".write": UK } } } } },
    kucuk: { ".read": true, ".write": Y, "$n": { ".write": T, "$k": { ".write": UR(300000) } } },
    foto: { ".read": true, ".write": Y, "$n": { ".write": T, "$k": { ".write": UR(4000000) } } },
    yonetim: { ".read": true, ".write": Y },
    ayarlar: { ".read": true, ".write": Y },
    gizli: { ".read": Y, ".write": Y },
    davet: {
      ".read": Y, ".write": Y,
      ayar: { ".read": true },
      girisler: {
        "$id": {
          ".write": "!data.exists() && newData.exists() && root.child('davet/ayar/kapali').val() != true",
          ".validate": "newData.hasChildren(['ad', 'zaman']) && newData.child('zaman').val() == now",
          ad: { ".validate": "newData.isString() && newData.val().length >= 3 && newData.val().length <= 80" },
          zaman: { ".validate": "newData.isNumber()" },
          cihaz: { ".validate": "newData.isString() && newData.val().length <= 40" },
          kaynak: { ".validate": "newData.isString() && newData.val().length <= 20" },
          "$diger": { ".validate": false }
        }
      }
    }
  } }, null, 2);
}
function guvenlikCiz(mesaj) {
  const k = $("guvenlikKutu");
  if (!k) return;
  let h = "<h3>" + ikon("kalkan") + " " + esc(t("guvenlik")) + "</h3>";
  // güvenli modda da kuralların güncel tam metni kopyalanabilir (kurallar değişince Firebase'e yeniden yapıştırılır)
  if (GUVEN.aktif() && !GUVEN.kurulum) h += '<p class="yesil-yazi">' + esc(t("guvenliMod")) + "</p>" +
    '<details class="kurallar-ac"><summary>' + esc(t("kurallarGoster")) + '</summary><p class="soluk">' + esc(t("kurallarNot")) + "</p>" +
    '<textarea id="kurallarAlan" class="kurallar" readonly rows="14">' + esc(kurallarMetni()) + '</textarea><button type="button" class="btn ikincil kucuk" id="kurallarBtn">' + esc(t("kurallarKopyala")) + "</button></details>";
  else {
    h += '<p class="soluk">' + esc(t("acikMod")) + "</p>";
    if (GUVEN.key() && VERI.lider_kodlari && VERI.etkinlik.yonetici_pin) h += '<button type="button" class="btn ana kucuk" id="kurulumBtn">' + esc(t("kurulumBtn")) + "</button>";
    else h += '<p class="soluk">Firebase Authentication açılıp Web API anahtarı data.json\'a (firebase_api_key) eklenince kurulum düğmesi görünür.</p>';
  }
  if (mesaj) h += mesaj;
  k.innerHTML = h;
  const b = $("kurulumBtn");
  if (b) b.onclick = guvenlikKurulumu;
  const kb = $("kurallarBtn");
  if (kb) kb.onclick = async () => { try { await navigator.clipboard.writeText(kurallarMetni()); kb.textContent = t("kopyalandi"); } catch (e) { $("kurallarAlan").select(); } };
}
async function guvenlikKurulumu() {
  if (!confirm(t("kurulumBtn") + "?")) return;
  $("kurulumBtn").disabled = true;
  const satirlar = [];
  GUVEN.kurulum = true;
  try {
    const hesaplar = [["yonetici", null, VERI.etkinlik.yonetici_pin]].concat(takimNolari().map((n) => ["lider", n, VERI.lider_kodlari[n]]));
    for (const [rol, n, deger] of hesaplar) {
      const e = GUVEN.eposta(rol, n);
      try { await GUVEN.kayit(e, GUVEN.sifre(rol, deger)); satirlar.push(e + " ✓"); }
      catch (err) { satirlar.push(e + (/EMAIL_EXISTS/.test(err.kod) ? " ✓ (var)" : " ✗ " + err.kod)); }
    }
    await GUVEN.giris(GUVEN.eposta("yonetici"), GUVEN.sifre("yonetici", VERI.etkinlik.yonetici_pin));
    await DB.put("gizli/kodlar", VERI.lider_kodlari);
    satirlar.push("gizli/kodlar ✓");
    guvenlikCiz('<p class="yesil-yazi">' + esc(t("kurulumTamam")) + '</p><pre class="kurulum-log">' + esc(satirlar.join("\n")) + "</pre>" +
      '<textarea id="kurallarAlan" class="kurallar" readonly rows="14">' + esc(kurallarMetni()) + '</textarea><button type="button" class="btn ikincil kucuk" id="kurallarBtn">' + esc(t("kurallarKopyala")) + "</button>");
  } catch (e) {
    guvenlikCiz('<p class="kirmizi-yazi">' + esc(t("girisHata")) + " (" + esc(e.kod || e.message) + ')</p><pre class="kurulum-log">' + esc(satirlar.join("\n")) + "</pre>");
  } finally {
    GUVEN.kurulum = false;
  }
}

// ---------- Ayarlar: konumlar (kilitli, yalnız görüntüleme) ----------
// Koordinatlar yalnız data.json'dan gelir; panelden değiştirilemez (yanlışlıkla basılmasın diye düğme yok).
function ayarlarCiz() {
  if (!$("guvenlikKutu").innerHTML) guvenlikCiz();
  const idler = [VERI.baslangic.id].concat(Object.keys(VERI.istasyonlar));
  $("konumListe").innerHTML = idler.map((id) => {
    const n = nokta(id), bas = id === VERI.baslangic.id;
    return '<div class="kart konum-satir kilitli" data-id="' + esc(id) + '"><div class="konum-ad"><b>' + (bas ? ikon("sarnic") + " " + esc(TL(n.ad)) : noktaIkon(id) + " " + esc(TL(n.baslik))) + "</b>" +
      "<small>" + (bas ? esc(t("baslangicN")) + " / " + esc(t("finalN")) : esc(TL(n.yer))) + "</small></div>" +
      '<div class="konum-kilit"><span class="konum-deger">🔒 ' + n.lat + ", " + n.lng + "</span>" +
      '<a class="metin-btn" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + n.lat + "," + n.lng + '">' + esc(t("haritadaAc")) + "</a></div></div>";
  }).join("");
}

// ---------- Başlat ----------
(async function () {
  try { await veriYukle(); }
  catch (e) { document.body.innerHTML = '<main><div class="kart"><p>' + esc(t("veriYok")) + "</p><p><b>" + esc(e.message) + "</b></p></div></main>"; return; }
  dilDegistir(DIL);
  if (VERI_SORUN) {
    const u = $("veriUyari");
    u.innerHTML = "<b>⚠ İçerik dosyasında (data.json) hata var.</b> " +
      (VERI_SORUN.yedek ? "Telefonlar son sağlam sürümle çalışmaya devam ediyor; düzeltilene kadar yeni değişiklikler görünmez." : "Eksik bölümler telefonlarda boş görünebilir.") +
      "<ul>" + VERI_SORUN.hatalar.slice(0, 8).map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
    u.classList.remove("gizli");
  }
  pinCiz();
  surumIzle();
  if (await yoneticiOturumu()) { girisYap(); return; }
  pinFormuBagla($("pinForm"), async () => {
    let ok = false;
    try { ok = await yoneticiDogrula($("pinGir").value); } catch (e2) { $("pinHata").textContent = t("girisHata"); return; }
    if (!ok) { $("pinHata").textContent = t("pinHata"); $("pinGir").select(); return; }
    girisYap();
  });
  $("pinGir").focus();
})();
