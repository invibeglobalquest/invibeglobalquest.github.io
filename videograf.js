// Videograf paneli: yalnız okur, hiçbir şey yazmaz. Her takımın şu an hangi görevde ve nerede olduğunu,
// her noktada kimin olduğunu ve sıradaki takımı gösterir; noktalara yürüyüş yol tarifi verir.
// Giriş kendi koduyla: data.json → etkinlik.videograf yalnız PBKDF2 özetini tutar (kodun kendisi hiçbir dosyada yok).
// Takım kayıtları herkese açık okunur (Firebase kuralı .read: true); bu sayfa hesap açmaz, oturum istemez.
"use strict";
GUVEN.anahtar = "kv_oturum_v"; // aynı telefondaki lider/yönetici oturumuna dokunmaz

const VG_ANAHTAR = "kv_videograf";
let TAKIMLAR = {};
let harita = null, benIsaret = null, benIzleId = null, benKonum = null;
const noktaIsaret = {}, takimIsaret = {};
let sekme = "takimlar", secili = null, cizimBekliyor = false;

// ---------- Giriş ----------
function vgAyar() { return (VERI && VERI.etkinlik && VERI.etkinlik.videograf) || null; }
// Rus klavyesinde yazılan benzer harfler Latin'e çevrilir (А→A, С→C …)
const KIRIL = { "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "У": "Y", "Х": "X" };
function vgNormal(s) { return String(s || "").toUpperCase().replace(/[АВЕКМНОРСТУХ]/g, (c) => KIRIL[c]).replace(/[\s-]+/g, ""); }
async function vgOzet(kod, a) {
  const enc = new TextEncoder();
  const anahtar = await crypto.subtle.importKey("raw", enc.encode(kod), "PBKDF2", false, ["deriveBits"]);
  const bit = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(a.tuz), iterations: a.tur || 150000, hash: "SHA-256" }, anahtar, 256);
  return Array.from(new Uint8Array(bit), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function vgDogrula(kod) {
  const a = vgAyar();
  if (!a || !a.ozet || !a.tuz || !vgNormal(kod)) return false;
  const o = await vgOzet(vgNormal(kod), a);
  if (o !== a.ozet) return false;
  try { localStorage.setItem(VG_ANAHTAR, o); } catch (e) {}
  return true;
}
// Daha önce giriş yapılmış mı (kod değişirse eski giriş geçersiz olur)
function vgOturum() {
  const a = vgAyar();
  let s = null;
  try { s = localStorage.getItem(VG_ANAHTAR); } catch (e) {}
  return !!(a && a.ozet && s === a.ozet);
}
function vgCikis() { try { localStorage.removeItem(VG_ANAHTAR); } catch (e) {} }

function pinCiz() {
  document.title = t("vgBaslik") + " · " + TL(VERI.etkinlik.ad);
  $("pinAlt").textContent = TL(VERI.etkinlik.ad);
  $("pinBaslik").textContent = t("vgBaslik");
  $("pinAciklama").textContent = t("vgPinAcik");
  $("kodEtiket").textContent = t("vgKod");
  $("pinBtn").textContent = t("giris");
  $("pinGeri").textContent = t("takimEkrani");
  dilDugmeleri($("dilKutuPin"), pinCiz);
}
function girisYap() {
  $("pinEkran").classList.add("gizli");
  $("panel").classList.remove("gizli");
  panelBaslat();
}

// ---------- Yardımcılar ----------
function kayit(n) { return TAKIMLAR[n] || {}; }
function rota(n) { return rotaAl(n, TAKIMLAR[n]); }
function noktaNo(id) { return Object.keys(VERI.istasyonlar).indexOf(id) + 1; }
function noktaYer(id) {
  if (id === VERI.baslangic.id) return TL(VERI.baslangic.ad);
  const s = VERI.istasyonlar[id];
  return t("vgNokta", { n: noktaNo(id) }) + (s && s.yer ? " · " + TL(s.yer) : "");
}
function gpsTaze(k, simdi) { return !!(k.konum && k.konum.ts && simdi - k.konum.ts < 5 * 60000); }
const ETKIN = ["yol", "bekle", "gorev", "final"];
// takımın bulunduğu ya da gittiği yer: nokta; başlamadıysa ya da finaldeyse sarnıç
function hedefId(d) { return d.faz === "baslamadi" || d.faz === "final" || d.faz === "bitti" ? VERI.baslangic.id : d.id; }
function mesafeYaz(m) { return m < 1000 ? m + " " + t("vgM") : (m / 1000).toFixed(1).replace(".", ",") + " " + t("vgKm"); }
function durumHTML(d) {
  switch (d.faz) {
    case "baslamadi": return ikon("saat") + " " + esc(t("dBaslamadi"));
    case "yol": return ikon("ok") + " " + esc(t("dYol", { x: noktaAdi(d.id) }));
    case "bekle": return ikon("saat") + " " + esc(t("dBekle", { x: noktaAdi(d.id) }));
    case "gorev": return noktaIkon(d.id) + " " + esc(t("dGorev", { x: noktaAdi(d.id) }));
    case "final": return ikon("sarnic") + " " + esc(t("dFinal"));
    default: return ikon("bayrak") + " " + esc(t("dBitti"));
  }
}
function rozet(n, sinif, ek) {
  return '<span class="vg-rozet' + (sinif ? " " + sinif : "") + '" style="' + renkStil(n) + '" title="' + esc(takimEtiket(n)) + '"><span class="t-no kucuk">' + esc(n) + "</span>" + (ek ? "<small>" + ek + "</small>" : "") + "</span>";
}
function gpsLink(k) { return "https://www.google.com/maps/search/?api=1&query=" + k.konum.lat + "," + k.konum.lng; }
// sayaç metni her saniye güncellenir; HTML'de boş bırakılır (liste gereksiz yere yeniden çizilmesin)
function sayacHTML(son, sinif) { return '<span class="t-sayac' + (sinif ? " " + sinif : "") + '" data-son="' + son + '"></span>'; }
function sayaclariGuncelle() {
  const simdi = Date.now();
  document.querySelectorAll("#panel [data-son]").forEach((e) => {
    const kalan = +e.dataset.son - simdi;
    const yazi = sureYaz(kalan);
    if (e.textContent !== yazi) e.textContent = yazi;
    e.classList.toggle("gec", kalan < 0);
    e.classList.toggle("az", kalan >= 0 && kalan < 120000);
  });
}

// ---------- Takımlar ----------
function takimKart(n, simdi) {
  const k = kayit(n), r = rota(n), d = durumHesapla(k, r, simdi);
  const hid = hedefId(d), h = nokta(hid);
  const sinif = "t-kart vg-kart" + (d.faz === "baslamadi" ? " bos" : d.faz === "bitti" ? " bitti" : d.kalan < 0 ? " gec" : "") +
    (d.faz === "gorev" ? " noktada" : "") + (secili === n ? " vurgu" : "");
  let sayac = "";
  if (ETKIN.includes(d.faz)) sayac = sayacHTML(simdi + d.kalan);
  else if (d.faz === "bitti") sayac = '<span class="t-sayac">' + sureYaz(d.toplam) + "</span>";
  const yer = d.faz === "baslamadi" ? t("vgBaslangic", { x: TL(VERI.baslangic.ad) })
    : hid === VERI.baslangic.id ? t("vgFinalYer", { x: TL(VERI.baslangic.ad) }) : noktaYer(hid);
  const alt = [];
  if (d.faz === "gorev") { const a = (k.adimlar || {})[d.id] || {}; if (a.varis) alt.push(esc(t("vgVaris", { s: saat(a.varis) }))); }
  if (d.faz === "baslamadi") alt.push(esc(t("vgIlk", { x: noktaAdi(r[0]) })));
  else if (d.faz === "yol" || d.faz === "bekle" || d.faz === "gorev") {
    const sonraki = r[d.i + 1];
    const ts = Math.max(planDilim(k.baslangic, d.i + 1)[0], simdi);
    alt.push(esc(t("vgSonra", { x: sonraki ? noktaAdi(sonraki) : t("finalN") }) + " · ~" + saat(ts)));
  }
  if (k.konum && k.konum.ts && d.faz !== "baslamadi") alt.push(ikon("konum") + " " + esc(onceYaz(k.konum.ts, simdi)));
  else if (d.faz !== "baslamadi" && d.faz !== "bitti") alt.push(esc(t("gpsYok")));
  if (benKonum) {
    const yerNokta = gpsTaze(k, simdi) && d.faz !== "bitti" ? k.konum : h;
    alt.push(esc(t("vgUzak", { m: mesafeYaz(mesafe(benKonum, yerNokta)) })));
  }
  let dug = '<a class="btn harita kucuk" target="_blank" rel="noopener" href="' + haritaLink(h.lat, h.lng) + '">' + ikon("konum") + " " + esc(t("vgNoktaya")) + "</a>";
  if (k.konum && k.konum.ts && d.faz !== "baslamadi" && d.faz !== "bitti") dug += '<a class="btn ikincil kucuk" target="_blank" rel="noopener" href="' + gpsLink(k) + '">' + ikon("ok") + " " + esc(t("vgTakimaGit")) + "</a>";
  dug += '<button type="button" class="metin-btn" data-goster="' + esc(n) + '">' + esc(t("vgHaritada")) + "</button>";
  return '<div class="' + sinif + '" data-takim="' + esc(n) + '" style="' + renkStil(n) + '">' +
    '<div class="t-ust"><span class="t-no">' + esc(n) + '</span><span class="t-ad"><b>' + esc(takimRenkAdi(n)) + "</b>" +
    (k.ad ? "<small>" + esc(k.ad) + "</small>" : "") + "</span>" + sayac + "</div>" +
    '<div class="t-durum">' + durumHTML(d) + "</div>" +
    '<div class="vg-yer">' + (hid === VERI.baslangic.id ? ikon("sarnic") : noktaIkon(hid)) + " " + esc(yer) + "</div>" +
    '<div class="bar"><i style="width:' + (100 * d.tamam / (r.length || 1)) + '%"></i></div>' +
    '<div class="t-alt">' + alt.map((x) => "<span>" + x + "</span>").join("") + "</div>" +
    '<div class="vg-dugmeler">' + dug + "</div></div>";
}
function takimlarCiz(simdi) {
  let h = "";
  takimNolari().forEach((n) => (h += takimKart(n, simdi)));
  yaz($("s-takimlar"), '<div class="takim-kartlari vg-kartlar">' + h + "</div>");
}

// ---------- Noktalar ----------
function noktalarCiz(simdi) {
  const D = {};
  takimNolari().forEach((n) => (D[n] = durumHesapla(kayit(n), rota(n), simdi)));
  const baslayan = takimNolari().map((n) => kayit(n).baslangic).filter(Boolean);
  const ortakBas = baslayan.length ? Math.min(...baslayan) : null;
  let h = "";
  Object.keys(VERI.istasyonlar).forEach((id) => {
    const s = VERI.istasyonlar[id];
    const burada = takimNolari().filter((n) => D[n].id === id && (D[n].faz === "gorev" || D[n].faz === "yol" || D[n].faz === "bekle"))
      .sort((a, b) => (D[a].faz === "gorev" ? 0 : 1) - (D[b].faz === "gorev" ? 0 : 1));
    const simdiH = burada.length ? burada.map((n) => {
      const d = D[n];
      return '<div class="vg-simdi-satir">' + rozet(n) + '<span class="vg-simdi-yazi">' + durumHTML(d) + "</span>" + sayacHTML(simdi + d.kalan) + "</div>";
    }).join("") : '<p class="soluk vg-bos">' + esc(t("vgKimseYok")) + "</p>";
    const sira = takimNolari().map((n) => ({ n, i: rota(n).indexOf(id) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
    const siraH = sira.map((x) => {
      const k = kayit(x.n), a = (k.adimlar || {})[id] || {};
      if (a.bitis) return rozet(x.n, "gecti", "✓");
      if (burada.includes(x.n)) return rozet(x.n, "simdi", "●");
      // başlamış takım: plan saati (geçtiyse «şimdi»); başlamamış takım: ortak başlangıca göre plan, yoksa sıra numarası
      if (k.baslangic) return rozet(x.n, "", "~" + saat(Math.max(planDilim(k.baslangic, x.i)[0], simdi)));
      const plan = ortakBas ? planDilim(ortakBas, x.i)[0] : 0;
      return rozet(x.n, "", plan > simdi ? "~" + saat(plan) : x.i + 1 + ".");
    }).join("");
    h += '<div class="kart vg-nokta' + (secili === "n:" + id ? " vurgu" : "") + '" data-nokta="' + esc(id) + '">' +
      '<div class="vg-n-ust"><span class="vg-n-no">' + noktaNo(id) + '</span><span class="vg-n-ikon">' + noktaIkon(id) + '</span><span class="vg-n-ad"><b>' + esc(TL(s.baslik)) + "</b><small>" + esc(TL(s.yer)) + "</small></span>" +
      (benKonum ? '<span class="vg-n-uzak">' + esc(mesafeYaz(mesafe(benKonum, s))) + "</span>" : "") + "</div>" +
      '<div class="vg-n-blok"><small class="vg-et">' + esc(t("vgSimdi")) + "</small>" + simdiH + "</div>" +
      '<div class="vg-n-blok"><small class="vg-et">' + esc(t("vgSira")) + '</small><div class="vg-sira">' + siraH + "</div></div>" +
      '<div class="vg-dugmeler"><a class="btn harita kucuk" target="_blank" rel="noopener" href="' + haritaLink(s.lat, s.lng) + '">' + ikon("konum") + " " + esc(t("vgNoktaya")) + "</a></div></div>";
  });
  // başlangıç ve final: sarnıç
  const b = VERI.baslangic;
  const grup = (baslik, liste, sinif) => liste.length ? '<div class="vg-n-blok"><small class="vg-et">' + esc(baslik) + '</small><div class="vg-sira">' + liste.map((n) => rozet(n, sinif)).join("") + "</div></div>" : "";
  const nolar = takimNolari();
  h += '<div class="kart vg-nokta vg-final" data-nokta="' + esc(b.id) + '">' +
    '<div class="vg-n-ust"><span class="vg-n-ikon">' + ikon("sarnic") + '</span><span class="vg-n-ad"><b>' + esc(t("vgFinalBaslik")) + "</b><small>" + esc(TL(b.ad)) + "</small></span>" +
    (benKonum ? '<span class="vg-n-uzak">' + esc(mesafeYaz(mesafe(benKonum, b))) + "</span>" : "") + "</div>" +
    grup(t("vgFinaleGiden"), nolar.filter((n) => D[n].faz === "final"), "simdi") +
    grup(t("vgBitiren"), nolar.filter((n) => D[n].faz === "bitti"), "gecti") +
    grup(t("vgBaslamayan"), nolar.filter((n) => D[n].faz === "baslamadi"), "") +
    '<div class="vg-dugmeler"><a class="btn harita kucuk" target="_blank" rel="noopener" href="' + haritaLink(b.lat, b.lng) + '">' + ikon("konum") + " " + esc(t("vgNoktaya")) + "</a></div></div>";
  yaz($("s-noktalar"), h);
}

// içerik değişmediyse DOM'a dokunulmaz (dokunma sırasında düğme kaybolmasın)
function yaz(kutu, h) {
  if (kutu._son === h) return;
  kutu._son = h;
  kutu.innerHTML = h;
  sayaclariGuncelle();
}
function hepsiniCiz() {
  const simdi = Date.now();
  if (sekme === "takimlar") takimlarCiz(simdi); else noktalarCiz(simdi);
  haritaGuncelle();
}
function cizimIste() {
  if (cizimBekliyor) return;
  cizimBekliyor = true;
  requestAnimationFrame(() => { cizimBekliyor = false; hepsiniCiz(); });
}

// ---------- Harita ----------
function haritaKur() {
  if (typeof window.L === "undefined" || !window.L.map) { $("harita").innerHTML = '<p class="soluk" style="padding:16px">—</p>'; return; }
  const b = VERI.baslangic;
  harita = window.L.map("harita", { scrollWheelZoom: false }).setView([b.lat, b.lng], 16);
  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(harita);
  const sinir = window.L.latLngBounds([[b.lat, b.lng]].concat(Object.values(VERI.istasyonlar).map((s) => [s.lat, s.lng])));
  harita.fitBounds(sinir, { padding: [24, 24] });
  noktaIsaretleri();
}
function noktaIsaretleri() {
  if (!harita) return;
  const Lf = window.L;
  const ekle = (id, n, html, ad) => {
    const ic = Lf.divIcon({ className: "", html: '<div class="n-isaret">' + html + "</div>", iconSize: [34, 34], iconAnchor: [17, 17] });
    if (noktaIsaret[id]) { noktaIsaret[id].setIcon(ic); noktaIsaret[id].setTooltipContent(ad); return; }
    noktaIsaret[id] = Lf.marker([n.lat, n.lng], { icon: ic, zIndexOffset: -100 }).addTo(harita).bindTooltip(ad);
    noktaIsaret[id].on("click", () => noktaGoster(id));
  };
  ekle(VERI.baslangic.id, VERI.baslangic, ikon("sarnic"), TL(VERI.baslangic.ad) + " · " + t("baslangicN") + " / " + t("finalN"));
  for (const id in VERI.istasyonlar) {
    const s = VERI.istasyonlar[id];
    ekle(id, s, noktaIkon(id) + '<span class="n-no">' + noktaNo(id) + "</span>", noktaNo(id) + ". " + TL(s.baslik) + " — " + TL(s.yer));
  }
}
function haritaGuncelle() {
  if (!harita) return;
  const Lf = window.L, simdi = Date.now();
  takimNolari().forEach((n, sira) => {
    const k = kayit(n), d = durumHesapla(k, rota(n), simdi);
    let konum = null, canli = false;
    if (d.faz !== "baslamadi" && d.faz !== "bitti") {
      if (gpsTaze(k, simdi)) { konum = [k.konum.lat, k.konum.lng]; canli = true; }
      else {
        const hedef = nokta(hedefId(d)), aci = (sira / 10) * 2 * Math.PI;
        konum = [hedef.lat + 0.00009 * Math.sin(aci), hedef.lng + 0.00012 * Math.cos(aci)];
      }
    }
    if (!konum) { if (takimIsaret[n]) { harita.removeLayer(takimIsaret[n]); delete takimIsaret[n]; } return; }
    const ic = Lf.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 15],
      html: '<div class="t-isaret' + (canli ? "" : " tahmini") + (d.kalan < 0 ? " gec" : "") + '" style="' + renkStil(n) + '">' + esc(n) + "</div>" });
    const ipucu = takimEtiket(n) + " — " + durumHTML(d).replace(/<[^>]*>/g, "").trim() + (canli ? " · " + onceYaz(k.konum.ts, simdi) : " · " + t("gpsYok"));
    if (takimIsaret[n]) takimIsaret[n].setLatLng(konum).setIcon(ic).setTooltipContent(ipucu);
    else {
      takimIsaret[n] = Lf.marker(konum, { icon: ic, zIndexOffset: 500 }).addTo(harita).bindTooltip(ipucu);
      takimIsaret[n].on("click", () => takimGoster(n, false));
    }
  });
}
// karttan «Haritada»: haritayı takıma götürür; haritadan takıma dokununca kart öne çıkar
function takimGoster(n, haritaya) {
  secili = n;
  if (sekme !== "takimlar") sekmeAc("takimlar"); else hepsiniCiz();
  if (haritaya && harita && takimIsaret[n]) {
    harita.setView(takimIsaret[n].getLatLng(), Math.max(harita.getZoom(), 17));
    takimIsaret[n].openTooltip();
    $("harita").scrollIntoView({ behavior: "smooth", block: "center" });
  } else if (haritaya && harita) {
    const d = durumHesapla(kayit(n), rota(n)), h = nokta(hedefId(d));
    harita.setView([h.lat, h.lng], Math.max(harita.getZoom(), 17));
    $("harita").scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    const kart = document.querySelector('.vg-kart[data-takim="' + n + '"]');
    if (kart) kart.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}
function noktaGoster(id) {
  secili = "n:" + id;
  if (sekme !== "noktalar") sekmeAc("noktalar"); else hepsiniCiz();
  const kart = document.querySelector('.vg-nokta[data-nokta="' + id + '"]');
  if (kart) kart.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---------- Kendi konumum (yalnız bu telefonda; hiçbir yere gönderilmez) ----------
function benDugme() {
  $("benBtn").innerHTML = ikon("konum") + " " + esc(t(benIzleId !== null ? "vgBenAcik" : "vgBen"));
  $("benBtn").classList.toggle("secili", benIzleId !== null);
}
function benAcKapa() {
  if (benIzleId !== null) {
    navigator.geolocation.clearWatch(benIzleId);
    benIzleId = null; benKonum = null;
    if (benIsaret && harita) { harita.removeLayer(benIsaret); benIsaret = null; }
    $("benDurum").textContent = "";
    benDugme(); hepsiniCiz();
    return;
  }
  if (!navigator.geolocation) { $("benDurum").textContent = t("vgKonumIzin"); return; }
  benIzleId = navigator.geolocation.watchPosition((p) => {
    const ilk = !benKonum;
    benKonum = { lat: p.coords.latitude, lng: p.coords.longitude };
    $("benDurum").textContent = "";
    if (harita) {
      const ic = window.L.divIcon({ className: "", html: '<div class="ben-isaret"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
      if (benIsaret) benIsaret.setLatLng([benKonum.lat, benKonum.lng]);
      else benIsaret = window.L.marker([benKonum.lat, benKonum.lng], { icon: ic, zIndexOffset: 900 }).addTo(harita);
      if (ilk) harita.setView([benKonum.lat, benKonum.lng], Math.max(harita.getZoom(), 16));
    }
    cizimIste();
  }, () => {
    $("benDurum").textContent = t("vgKonumIzin");
    if (benIzleId !== null) navigator.geolocation.clearWatch(benIzleId);
    benIzleId = null; benKonum = null;
    benDugme();
  }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
  benDugme();
}

// ---------- Panel ----------
function metinler() {
  document.title = t("vgBaslik") + " · " + TL(VERI.etkinlik.ad);
  $("yBaslik").textContent = t("vgBaslik");
  document.querySelectorAll(".sekme").forEach((b) => (b.textContent = t(b.dataset.sekme === "takimlar" ? "vgTakimlar" : "vgNoktalar")));
  $("cikisBtn").textContent = t("cikis");
  $("vgNot").textContent = t("vgNot");
  const u = $("dbUyari");
  u.classList.toggle("gizli", DB.var());
  u.textContent = t("dbYok");
  benDugme();
  dilDugmeleri($("dilKutu"), () => { metinler(); $("s-takimlar")._son = $("s-noktalar")._son = null; noktaIsaretleri(); hepsiniCiz(); });
}
function sekmeAc(s) {
  sekme = s;
  document.querySelectorAll(".sekme").forEach((b) => b.classList.toggle("secili", b.dataset.sekme === s));
  $("s-takimlar").classList.toggle("gizli", s !== "takimlar");
  $("s-noktalar").classList.toggle("gizli", s !== "noktalar");
  hepsiniCiz();
}
function baglantiGoster(ok) {
  const b = $("baglanti");
  b.classList.toggle("ok", !!ok);
  b.querySelector("span").textContent = DB.var() ? (ok ? t("bagli") : t("kopuk")) : t("snkYok");
}
function panelBaslat() {
  metinler();
  document.querySelectorAll(".sekme").forEach((b) => (b.onclick = () => { secili = null; sekmeAc(b.dataset.sekme); }));
  $("cikisBtn").onclick = () => { vgCikis(); location.reload(); };
  $("benBtn").onclick = benAcKapa;
  $("panel").addEventListener("click", (e) => {
    const g = e.target.closest && e.target.closest("[data-goster]");
    if (g) takimGoster(g.dataset.goster, true);
  });
  haritaKur();
  if (DB.var()) DB.izle("takimlar", (v) => { TAKIMLAR = v || {}; cizimIste(); }, baglantiGoster);
  else baglantiGoster(false);
  hepsiniCiz();
  const saatYaz = () => { $("saatSimdi").textContent = new Date().toLocaleTimeString(DIL === "tr" ? "tr-TR" : "ru-RU", { hour: "2-digit", minute: "2-digit" }); };
  saatYaz();
  setInterval(() => { saatYaz(); sayaclariGuncelle(); }, 1000);
  setInterval(hepsiniCiz, 15000);
}

(async function () {
  try { await veriYukle(); }
  catch (e) { document.body.innerHTML = '<main><div class="kart"><p>' + esc(t("veriYok")) + "</p><p><b>" + esc(e.message) + "</b></p></div></main>"; return; }
  dilDegistir(DIL);
  if (oyunKapali()) { document.body.innerHTML = kapaliKart(); return; }
  pinCiz();
  surumIzle();
  if (vgOturum()) { girisYap(); return; }
  pinFormuBagla($("pinForm"), async () => {
    let ok = false;
    try { ok = await vgDogrula($("pinGir").value); } catch (e2) { $("pinHata").textContent = t("girisHata"); return; }
    if (!ok) { $("pinHata").textContent = t("vgKodHata"); $("pinGir").select(); return; }
    girisYap();
  });
  $("pinGir").focus();
})();
