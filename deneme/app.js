// Takım ekranı: lider (kodlu link) noktaları işaretler, diğer üyeler yalnızca izler
"use strict";

const A_DURUM = "gz_durum", A_KUYRUK = "gz_kuyruk", A_KUCUK = "gz_kucuk";
function oku(a, bos) { try { return JSON.parse(localStorage.getItem(a)) || bos; } catch (e) { return bos; } }
function yaz(a, v) { try { localStorage.setItem(a, JSON.stringify(v)); return true; } catch (e) { return false; } }

let durum = oku(A_DURUM, {});
let kucukler = oku(A_KUCUK, {});   // fotoğraf anahtarı -> küçük resim (data URL)
let kuyruk = oku(A_KUYRUK, []);    // sunucuya gidecek yazmalar
let yonetim = {};                  // yöneticinin verdiği puan / artefakt düzeltmeleri
let sonKonum = null;
let zamanlayici = null, yoklamaZ = null;
let sonFaz = "";

function durumYaz() { yaz(A_DURUM, durum); }
function kucukYaz() {
  if (!yaz(A_KUCUK, kucukler)) { /* depolama dolu: yalnızca bellekte kalır */ }
}
function rota() { return rotaAl(durum.takim, durum); }
function lider() { return durum.rol === "lider"; }
function etiketli(ad, metin) { return ikon(ad) + '<span class="et">' + esc(metin) + "</span>"; }

// ---------- Sunucu kuyruğu (internet kesilirse sonra gönderir) ----------
// İki hat: küçük kayıtlar (varış, tamamlandı, konum) ve büyük fotoğraflar ayrı ayrı gider;
// zayıf şebekede yavaş yüklenen bir fotoğraf, sıradaki noktanın kaydını bekletmez.
const hat = { kucuk: false, buyuk: false };
let isleniyor = false;
let yazmaNo = 0; // her yerel kayıtta artar: yoklama sürerken yapılan kayıt, eski sunucu cevabıyla ezilmesin
// uye: lider olmayan oyuncunun kedi fotoğrafı ({ b: bonus, ts }); güvenli modda yalnız bunları gönderebilir
function kuyrukEkle(m, yol, govde, buyuk, isaret, uye) {
  if (!DB.var()) return;
  yazmaNo++;
  const k = { m, yol, govde, buyuk: !!buyuk, isaret };
  if (uye) k.uye = uye;
  kuyruk.push(k);
  kuyrukYaz();
  kuyrukIsle();
}
function kuyrukYaz() {
  if (!yaz(A_KUYRUK, kuyruk)) yaz(A_KUYRUK, kuyruk.filter((k) => !k.buyuk));
}
function kuyrukIsle() { hatIsle(false); hatIsle(true); }
function kuyruktanCikar(k) {
  const i = kuyruk.indexOf(k);
  if (i >= 0) { kuyruk.splice(i, 1); kuyrukYaz(); }
}
// iki istek aynı yeri etkiliyor mu (aynı yol ya da biri ötekinin üst dalı)
function yolCakisir(a, b) { return a === b || a.startsWith(b + "/") || b.startsWith(a + "/"); }
// güvenli modda oturumu olan lider her şeyi gönderir (kod yeniden girilince bekleyenler gider);
// lider olmayan oyuncu yalnız kendi kedi fotoğraflarını (veritabanı kuralları buna izin verir)
function gonderebilir(x) { return !GUVEN.aktif() || (lider() && liderOturumuVar(durum.takim)) || !!x.uye; }
async function hatIsle(buyuk) {
  const ad = buyuk ? "buyuk" : "kucuk";
  const uygun = (x) => !!x.buyuk === buyuk && gonderebilir(x);
  if (hat[ad] || !DB.var() || !kuyruk.some(uygun)) return senkronGoster();
  hat[ad] = true;
  isleniyor = true;
  senkronGoster();
  let k = null;
  try {
    while ((k = kuyruk.find(uygun))) {
      // Öbür hatta daha önce sıraya girmiş ve aynı yeri etkileyen istek varsa önce o gitsin:
      // ör. Başlat'taki "eski fotoğrafları sil" isteği, yeni fotoğraftan sonra gidip onu silmesin.
      const sira = kuyruk.indexOf(k);
      if (kuyruk.slice(0, sira).some((x) => !!x.buyuk !== buyuk && yolCakisir(x.yol, k.yol))) { k = null; break; }
      await DB.istek(k.m, k.yol, k.govde, buyuk ? 90000 : 20000);
      if (k.isaret === "basla" && durum.oturum === k.govde.oturum) { durum.sunucuda = true; durumYaz(); }
      kuyruktanCikar(k);
      senkronGoster();
      // bu istek öbür hattın beklediği istek olabilir: öbür hattı uyandır
      setTimeout(() => hatIsle(!buyuk), 0);
    }
  } catch (e) {
    // izin hatası (güvenli modda yetkisiz yazma) kuyruğu tıkamasın
    if (/HTTP 40[13]/.test(e.message || "")) { kuyruktanCikar(k); if (k && k.uye) uyeFotoGeriAl(k.uye); setTimeout(() => hatIsle(buyuk), 100); }
    else setTimeout(() => hatIsle(buyuk), 8000);
  } finally {
    hat[ad] = false;
    isleniyor = hat.kucuk || hat.buyuk;
    senkronGoster();
  }
}
// Üyenin kedi fotoğrafını sunucu kabul etmedi (ör. Firebase kuralları güncellenmemiş): telefondan da geri alınır, üyeye söylenir
const geriAlinan = new Set();
function uyeFotoGeriAl(u) {
  kuyruk = kuyruk.filter((x) => !(x.uye && x.uye.b === u.b && x.uye.ts === u.ts));
  kuyrukYaz();
  delete kucukler["b_" + u.b + "_" + u.ts];
  kucukYaz();
  const kayit = (durum.bonus || {})[u.b];
  if (kayit) { delete kayit[u.ts]; durumYaz(); }
  if (durum.baslangic) yerindeCiz();
  if (!geriAlinan.has(u.ts)) { geriAlinan.add(u.ts); alert(t("uyeFotoRed")); }
}
// Üyenin gönderilmeyi bekleyen kedi fotoğrafları: sunucudan gelen kayda eklenir (yenilemede kaybolmasın)
function bekleyenUyeBonus(n, bonus) {
  kuyruk.forEach((x) => {
    const m = x.uye && /^takimlar\/([^/]+)\/bonus\/([^/]+)\/(\d+)$/.exec(x.yol);
    if (m && m[1] === String(n)) (bonus[m[2]] = bonus[m[2]] || {})[m[3]] = x.govde;
  });
  return bonus;
}
window.addEventListener("online", kuyrukIsle);
function senkronGoster() {
  const e = $("ustSenkron");
  if (!e) return;
  if (!lider()) e.textContent = kuyruk.length ? "⟳ " + t("snkBekliyor", { n: kuyruk.length }) : (sonYenileme ? t("guncellendi", { x: saat(sonYenileme) }) : t("izleme"));
  else if (!DB.var()) e.textContent = t("snkYok");
  else if (kuyruk.length) e.textContent = "⟳ " + t("snkBekliyor", { n: kuyruk.length });
  else e.textContent = "✓ " + t("snkTamam");
}
function takimYolu(alt) { return "takimlar/" + durum.takim + (alt ? "/" + alt : ""); }

// ---------- Ekranlar ----------
function goster(ad) {
  ["giris", "hazir", "oyun", "bitis"].forEach((b) => $(b).classList.toggle("gizli", b !== ad));
  const ustVar = ad === "oyun" || ad === "bitis";
  $("ust").classList.toggle("gizli", !ustVar);
  $("ilerleme").classList.toggle("gizli", !ustVar);
}
function ekranAc() {
  clearInterval(zamanlayici);
  // gizli ekranlarda eski içerik kalmasın (aynı kimlikli düğmeler yanlış yere bağlanıyordu)
  ["giris", "hazir", "oyun", "bitis"].forEach((b) => { $(b).innerHTML = ""; });
  document.title = TL(VERI.etkinlik.ad) + " · Invibe Global";
  if (tekOyuncu() && !durum.takim) { durum = { takim: tekOyuncu().takim, rol: "lider", konumPaylas: true }; durumYaz(); }
  takimRengiUygula(tekOyuncu() ? null : durum.takim);
  if (!durum.takim) { girisCiz(); goster("giris"); return; }
  if (!durum.baslangic) { hazirCiz(); goster("hazir"); return; }
  const d = durumHesapla(durum, rota());
  if (d.faz === "bitti") { bitisCiz(); goster("bitis"); fvOtomatik(); }
  else { oyunCiz(); goster("oyun"); if (d.faz === "final") fvOnYukle(); }
  ustCiz();
  tik();
  zamanlayici = setInterval(tik, 1000);
}
function yenidenCiz() { ekranAc(); }
// takımın yağmurluk rengi: kapaktaki çizgi, üst şerit ve rozet bu renkle
function takimRengiUygula(n) {
  const st = document.documentElement.style;
  if (!n) { st.removeProperty("--takim"); st.removeProperty("--takim-yazi"); delete document.documentElement.dataset.takim; return; }
  const c = takimRenk(n);
  st.setProperty("--takim", c.hex);
  st.setProperty("--takim-yazi", c.yazi);
  document.documentElement.dataset.takim = n;
}
function takimRozet(n) { return '<span class="takim-rozet" style="' + renkStil(n) + '">' + esc(n) + "</span>"; }
function aktifeKaydir(yumusak) {
  const k = $("aktifKart");
  if (k) k.scrollIntoView({ behavior: yumusak ? "smooth" : "auto", block: "start" });
}
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-geri]"); if (b) geriGit(); });

function geriDugme() { return '<button type="button" class="hero-geri" data-geri="1">' + ikon("ok", "ters") + "<span>" + esc(t("geri")) + "</span></button>"; }
// Geri ve RU/TR kapağın altında: iPhone'da tam ekranda üst köşeler saat/pil satırının altında kalıp dokunulamıyordu
function heroHTML(baslik, sayi, geri, renkli) {
  return '<div class="hero"><div class="marka">' + musteriLogo() + '<img src="medya/logo-mini.webp" alt="Invibe Global" width="64" height="60"></div>' + kemerSVG() +
    '<p class="hero-ust">' + esc(TL(VERI.etkinlik.alt)) + "</p>" +
    '<h1 class="hero-baslik">' + esc(baslik) + (sayi ? ' <span class="sayi">' + esc(sayi) + "</span>" : "") + '</h1><div class="altin-cizgi' + (renkli ? " takim-cizgi" : "") + '"></div>' +
    '<div class="hero-alt">' + (geri ? geriDugme() : "<span></span>") + '<div class="dil" id="dilKutu"></div></div></div>';
}

function kapaliCiz() {
  const s = $("giris");
  ["hazir", "oyun", "bitis"].forEach((id) => $(id).classList.add("gizli"));
  $("ust").classList.add("gizli");
  s.classList.remove("gizli");
  let h = heroHTML(TL(VERI.etkinlik.ad));
  h += '<div class="kart kapali-kart"><h2>' + ikon("bayrak") + " " + esc(t("kapaliBaslik")) + "</h2><p>" + esc(t("kapaliMetin")) + "</p>" +
    (siteSurumu() ? "" : '<a class="btn ana" href="referanslar/?dil=' + DIL + '">' + ikon("yildiz") + " " + esc(t("refLink")) + "</a>") +
    '<p class="kapali-yaz">' + esc(t("kapaliYaz")) + "</p>" +
    '<a class="btn ikincil" href="' + ILETISIM_TELEGRAM + '" target="_blank" rel="noopener">' + esc(t("kapaliTelegram")) + "</a></div>";
  if (!siteSurumu()) h += '<p class="alt-link"><a href="yonetici.html">' + ikon("kilit") + " " + esc(t("yoneticiLink")) + "</a></p>";
  h += markaAlt();
  s.innerHTML = h;
  dilDugmeleri($("dilKutu"), kapaliCiz);
  document.title = TL(VERI.etkinlik.ad) + " · Invibe Global";
}

function girisCiz() {
  const s = $("giris");
  let h = heroHTML(TL(VERI.etkinlik.ad));
  const site = siteSurumu();
  h += '<p class="not ikonlu">' + ikon(site ? "oyun" : "goz") + "<span>" + esc(t(site ? "siteNot" : "izleAcik")) + "</span></p>";
  h += '<h2 class="bolum-baslik">' + esc(t("takimSec")) + '</h2><div class="takimlar">';
  takimNolari().forEach((n) => {
    const ilk = VERI.rotalar[n][0];
    h += '<button type="button" class="takim-btn" data-takim="' + esc(n) + '" style="' + renkStil(n) + '"><span class="tb-ust"><span class="tb-ad">' + takimRozet(n) + "<b>" + esc(takimRenkAdi(n)) +
      "</b></span>" + noktaIkon(ilk) + "</span><small>" + esc(t("ilkNokta", { x: noktaAdi(ilk) })) + "</small></button>";
  });
  h += "</div>";
  if (site) {
    h += '<div id="yuklemeKart"></div>' + markaAlt();
    s.innerHTML = h;
    yuklemeKartiGuncelle();
    dilDugmeleri($("dilKutu"), yenidenCiz);
    s.querySelectorAll(".takim-btn").forEach((b) => (b.onclick = () => liderGiris(b.dataset.takim)));
    return;
  }
  h += '<div class="kart lider-kart"><h3>' + ikon("yildiz") + " " + esc(t("liderMisin")) + '</h3><p class="soluk">' + esc(t("liderAcik")) + "</p>" +
    '<button type="button" class="btn ikincil kucuk" id="liderAcBtn">' + esc(t("kodGir")) + "</button>" +
    '<form id="liderForm" hidden><label class="alan">' + esc(t("takim")) + '<select id="liderTakim">' +
    takimNolari().map((n) => '<option value="' + esc(n) + '">' + esc(takimEtiket(n)) + "</option>").join("") + "</select></label>" +
    '<label class="alan">' + esc(t("kod")) + '<input id="liderKod" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>' +
    '<p class="hata" id="liderHata" role="alert"></p><button type="submit" class="btn ana">' + esc(t("liderOl")) + "</button></form></div>";
  h += '<div id="yuklemeKart"></div>';
  h += '<p class="alt-link"><a href="referanslar/?dil=' + DIL + '">' + ikon("yildiz") + " " + esc(t("refLink")) + "</a></p>";
  h += '<p class="alt-link"><a href="yonetici.html">' + ikon("kilit") + " " + esc(t("yoneticiLink")) + "</a></p>";
  h += '<p class="alt-link"><a href="videograf.html">' + ikon("video") + " " + esc(t("vgLink")) + "</a></p>" + markaAlt();
  s.innerHTML = h;
  yuklemeKartiGuncelle();
  dilDugmeleri($("dilKutu"), yenidenCiz);
  s.querySelectorAll(".takim-btn").forEach((b) => (b.onclick = () => izleyiciSec(b.dataset.takim)));
  $("liderAcBtn").onclick = () => { $("liderForm").hidden = false; $("liderAcBtn").hidden = true; $("liderKod").focus(); };
  $("liderForm").onsubmit = async (e) => {
    e.preventDefault();
    const n = $("liderTakim").value;
    let ok = false;
    try { ok = await liderDogrula(n, $("liderKod").value); } catch (e2) { $("liderHata").textContent = t("girisHata"); return; }
    if (!ok) { $("liderHata").textContent = t("kodHata"); return; }
    liderGiris(n);
  };
}

// ---------- Uygulama olarak yükleme (PWA): Android Chrome'da düğme, iPhone Safari'de ipucu ----------
let yuklemeIstegi = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); yuklemeIstegi = e; yuklemeKartiGuncelle(); });
window.addEventListener("appinstalled", () => { yuklemeIstegi = null; yuklemeKartiGuncelle(); });
const APK_YOLU = "android/1001-kolonna.apk";
function uygulamaModu() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true || /^android-app:/.test(document.referrer); }
function androidCihaz() { return /Android/i.test(navigator.userAgent); }
function iosCihaz() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
function yuklemeKartiGuncelle() {
  const k = $("yuklemeKart");
  if (!k) return;
  const kart = (ic) => '<div class="kart yukle-kart"><h3>' + ikon("indir") + " " + esc(t("yukleBaslik")) + "</h3>" + ic + "</div>";
  const apk = androidCihaz() && !siteSurumu() ? '<p class="apk-link"><a href="' + APK_YOLU + '" download>' + esc(t("yukleApk")) + "</a></p>" : "";
  if (uygulamaModu()) k.innerHTML = "";
  else if (yuklemeIstegi) {
    k.innerHTML = kart('<p class="soluk">' + esc(t("yukleAcik")) + '</p><button type="button" class="btn ikincil kucuk" id="yukleBtn">' + esc(t("yukleBtn")) + "</button>" + apk);
    $("yukleBtn").onclick = async () => {
      const e = yuklemeIstegi;
      yuklemeIstegi = null;
      try { await e.prompt(); await e.userChoice; } catch (x) {}
      yuklemeKartiGuncelle();
    };
  } else if (iosCihaz()) k.innerHTML = kart('<p class="soluk">' + esc(t("yukleIos")) + "</p>");
  else if (androidCihaz()) k.innerHTML = kart('<p class="soluk">' + esc(t("yukleApkNot")) + "</p>" + apk);
  else k.innerHTML = "";
}

// Takım üyesi: yalnızca izler (sunucudan okur)
// ---------- Bu cihazda liderlik hatırlanır (Geri'ye basmak liderliği düşürmez) ----------
const A_LIDERLER = "gz_liderler", A_YEDEK = "gz_lider_yedek";
function liderler() { const l = oku(A_LIDERLER, []); return Array.isArray(l) ? l : []; }
// Güvenli modda lider sayılmak için o takımın Firebase oturumu gerekir
function liderOturumuVar(n) {
  if (!GUVEN.aktif()) return true;
  const o = GUVEN.oku();
  return !!o && o.email === GUVEN.eposta("lider", n);
}
function liderMi(n) { return liderler().includes(String(n)) && liderOturumuVar(n); }
function liderHatirla(n) { const l = liderler(); if (!l.includes(String(n))) { l.push(String(n)); yaz(A_LIDERLER, l); } }
function liderUnut(n) { yaz(A_LIDERLER, liderler().filter((x) => x !== String(n))); try { localStorage.removeItem(A_YEDEK); } catch (e) {} }
// Geri: seçim ekranına dön; lider ilerlemesi saklanır, aynı takım seçilince kaldığı yerden devam eder
function geriGit() {
  if (lider() && durum.takim) yaz(A_YEDEK, { durum, kucukler });
  sifirlaYerel(false);
}
function izleyiciSec(n) {
  if (liderMi(n)) { liderGiris(n); return; }
  durum = { takim: n, rol: "izleyici" };
  kucukler = {};
  sonYenileme = 0;
  kucukYaz();
  durumYaz();
  ekranAc();
  window.scrollTo(0, 0);
  izleyiciYenile();
}
// Takım lideri: kodu doğru girildiyse işaretleme yetkisi
async function liderGiris(n) {
  liderHatirla(n);
  if (durum.takim === n && lider()) { ekranAc(); return; }
  const yedek = oku(A_YEDEK, null);
  if (yedek && yedek.durum && yedek.durum.takim === n && yedek.durum.rol === "lider") {
    durum = yedek.durum;
    kucukler = yedek.kucukler || {};
    try { localStorage.removeItem(A_YEDEK); } catch (e) {}
    durumYaz(); kucukYaz();
    konumBaslat();
    ekranAc();
    window.scrollTo(0, 0);
    yokla();
    kuyrukIsle();
    return;
  }
  let k = null;
  if (DB.var()) { try { k = await DB.get("takimlar/" + n); } catch (e) {} }
  if (k && k.baslangic) { await sunucudanAl(n, k); return; }
  durum = { takim: n, rol: "lider", konumPaylas: true };
  kucukler = {};
  kucukYaz();
  durumYaz();
  ekranAc();
  window.scrollTo(0, 0);
}
async function sunucudanAl(n, k) {
  durum = {
    takim: n, rol: "lider", oturum: k.oturum || null, duzeltme: k.duzeltme || 0, ad: k.ad || "", rota: Array.isArray(k.rota) ? k.rota : undefined,
    baslangic: k.baslangic, adimlar: k.adimlar || {}, final: k.final || null, bonus: k.bonus || {}, konumPaylas: true, sunucuda: true
  };
  sunucuFinal = !!k.final;
  try { kucukler = (await DB.get("kucuk/" + n)) || {}; } catch (e) { kucukler = {}; }
  kucukYaz();
  durumYaz();
  konumBaslat();
  ekranAc();
  ekranAcikTut();
  window.scrollTo(0, 0);
}

function hazirCiz() {
  if (gizemModu()) return gzHazirCiz();
  const s = $("hazir"), r = rota();
  let h = heroHTML(takimEtiket(durum.takim), null, true, true);
  h += '<div class="kart hikaye-kart"><p>' + esc(TL(VERI.giris_hikaye)) + "</p>" + dinleBtn(TL(VERI.giris_hikaye)) + "</div>";
  // Başlamadan önce önizleme: noktaya dokununca hikâyesi ve görevi açılır (konum bağlantısı oyun başlayınca)
  h += '<h2 class="bolum-baslik">' + esc(t("rota")) + '</h2><p class="soluk onizleme-not">' + esc(t("onizlemeNot")) + '</p><div class="rota-liste">';
  h += '<p class="rota-uc"><span class="no">◆</span><span>' + esc(t("baslangicN")) + ": " + esc(TL(VERI.baslangic.ad)) + "</span></p>";
  r.forEach((id, i) => { h += onizlemeSatir(id, i + 1, VERI.istasyonlar[id], noktaDetayHTML(id, true)); });
  h += '<p class="rota-uc"><span class="no">◆</span><span>' + esc(t("finalN")) + ": " + esc(TL(VERI.baslangic.ad)) + "</span></p></div>";
  h += '<p class="not ikonlu">' + ikon("saat") + "<span>" + esc(t("kurallar", { d: noktaDk() })) + "</span></p>";
  let bonusOn = '<h2 class="bolum-baslik">' + esc(t("yolGorevleri")) + '</h2><p class="soluk">' + esc(t("yolGorevAcik")) + '</p><div class="rota-liste">';
  for (const bid in VERI.yol_gorevleri) bonusOn += onizlemeSatir(bid, "", VERI.yol_gorevleri[bid], yolGorevOnizleme(VERI.yol_gorevleri[bid]));
  bonusOn += "</div>";
  if (!lider()) {
    h += '<div class="kart bekle-kart ikonlu">' + ikon("oyun") + "<span>" + esc(t("bekleniyor")) + "</span></div>" + izleBantHTML();
    h += bonusOn + '<button type="button" class="btn ikincil kucuk" id="degistirBtn">' + esc(t("degistir")) + "</button>";
    s.innerHTML = h;
    dilDugmeleri($("dilKutu"), yerindeCiz);
    dinleBagla(s);
    satirlariBagla(s);
    fotoBagla(s);
    $("degistirBtn").onclick = takimDegistir;
    return;
  }
  const site = siteSurumu();
  if (!site) h += '<div class="izle-bant lider">' + ikon("yildiz") + " " + esc(t("liderBant")) + "</div>";
  h += '<label class="alan">' + esc(t("takimAdi")) + '<input id="takimAdi" maxlength="40" autocomplete="off" value="' + esc(durum.ad || "") + '"></label>';
  // site sürümünde konum yalnız bu telefonda (hedefe uzaklık); kimseye gönderilmez, onay kutusu gerekmez
  if (!site) h += '<label class="onay"><input type="checkbox" id="konumPaylas"' + (durum.konumPaylas !== false ? " checked" : "") + "> " + esc(t("konumPaylas")) + "</label>";
  h += '<button type="button" class="btn ana" id="baslaBtn">' + etiketli("baslat", t("basla")) + "</button>";
  h += bonusOn + '<button type="button" class="btn ikincil kucuk" id="degistirBtn">' + esc(t(site ? "degistir" : "liderCikis")) + "</button>";
  s.innerHTML = h;
  dilDugmeleri($("dilKutu"), () => { durum.ad = $("takimAdi").value; yerindeCiz(); });
  dinleBagla(s);
  satirlariBagla(s);
  fotoBagla(s);
  $("baslaBtn").onclick = baslat;
  $("degistirBtn").onclick = takimDegistir;
}

async function baslat() {
  if (!lider()) return;
  if (!confirm(t("baslaOnay"))) return;
  sesAc();
  // takım başka bir lider telefonunda zaten başladıysa yeniden başlatma: kaldığı yerden devam
  // (yeniden başlatmak takımın kaydını ve fotoğraflarını silerdi; sunucuya ulaşılamazsa eskisi gibi başlar)
  const n = durum.takim, ad = $("takimAdi").value.trim(), konumPaylas = $("konumPaylas") ? $("konumPaylas").checked : true;
  if (DB.var()) {
    const btn = $("baslaBtn");
    if (btn) btn.disabled = true;
    let k = null;
    try { k = await DB.istek("GET", "takimlar/" + n, undefined, 6000); } catch (e) {} // zayıf şebekede uzun bekletmesin
    if (durum.takim !== n || !lider() || durum.baslangic) return;
    if (k && k.baslangic) { await sunucudanAl(n, k); alert(t("zatenBasladi")); return; }
  }
  const simdi = Date.now();
  durum.ad = ad;
  durum.konumPaylas = konumPaylas;
  durum.oturum = simdi.toString(36) + Math.random().toString(36).slice(2, 7);
  durum.baslangic = simdi;
  durum.adimlar = {};
  durum.bonus = {};
  durum.final = null;
  sunucuFinal = false;
  durum.rota = VERI.rotalar[durum.takim].slice();
  kucukler = {};
  kucukYaz();
  durumYaz();
  durum.sunucuda = false;
  kuyrukEkle("PUT", takimYolu(), { oturum: durum.oturum, ad: durum.ad, rota: durum.rota, baslangic: simdi, guncel: simdi }, false, "basla");
  kuyrukEkle("DELETE", "kucuk/" + durum.takim);
  kuyrukEkle("DELETE", "foto/" + durum.takim);
  if (!GUVEN.aktif()) kuyrukEkle("DELETE", "yonetim/" + durum.takim);
  konumBaslat();
  ekranAc();
  ekranAcikTut();
  window.scrollTo(0, 0);
}

function takimDegistir() {
  if (lider() && !confirm(t(DB.var() ? "liderCikisOnay" : "degistirOnay"))) return;
  if (lider()) liderUnut(durum.takim);
  sifirlaYerel(false);
}
// kuyrukSil=false: gönderilmemiş kayıtlar yine de sunucuya gider
function sifirlaYerel(kuyrukSil) {
  clearInterval(zamanlayici);
  konumDurdur();
  sunucuFinal = false;
  durum = {};
  kucukler = {};
  if (kuyrukSil) kuyruk = [];
  yonetim = {};
  sonYenileme = 0;
  durumYaz(); kucukYaz(); kuyrukYaz();
  if (typeof gzSifirla === "function") gzSifirla();
  ekranAc();
  window.scrollTo(0, 0);
}

// ---------- Oyun ekranı ----------
function fotoIkili(id) {
  const f = (k, et) => kucukler[k] ? '<figure><img class="foto-orta" data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt=""><figcaption>' + esc(et) + "</figcaption></figure>" : "";
  const h = f(id, t("foto1")) + f(id + "_tamam", t("foto2"));
  return h ? '<div class="foto-ikili">' + h + "</div>" : "";
}
function ustCiz() {
  $("geriBtn").setAttribute("aria-label", t("geri"));
  $("geriBtn").onclick = geriGit;
  // çok dar ekranda (≈320 px) "Команда" yerine "№": takım numarası kesilmesin
  // renk noktası + «1 · Жёлтая» (dar üst şeritte kısa; tam ad kapakta); çok dar ekranda yalnız «№1»
  $("ustTakim").innerHTML = '<span class="ust-renk" aria-hidden="true"></span>' + (lider() ? "★ " : "") + '<span class="ust-et">' + esc(durum.takim) + " · " + esc(TL(takimRenk(durum.takim))) + '</span><span class="ust-kisa">№' + esc(durum.takim) + "</span>" + (durum.ad ? " · " + esc(durum.ad) : "");
  $("ustToplamE").textContent = t("toplam");
  if (tekOyuncu()) {
    $("ustTakim").innerHTML = '<span class="ust-et">' + esc(TL(tekOyuncu().ad)) + '</span><span class="ust-kisa">' + esc(TL(tekOyuncu().ad)) + "</span>";
    $("geriBtn").hidden = true;
  }
  senkronGoster();
}

// esya_gorev (Kaderle Pazarlık): görevin «5 eşya alın: …» maddesi uygulamada kısa giriş + eşyalar alt madde olarak yazılır
// (basılı kart data.json'daki tam cümleyi kullanır, değişmez)
function gorevListesi(n) {
  const e = n.esyalar && n.esya_gorev;
  return '<ul class="gorev-liste">' + TL(n.gorev).map((g, i) => "<li>" + (e && i === e.sira
    ? esc(TL(e)) + '<ul class="gorev-alt">' + n.esyalar.map((x) => '<li><span class="gorev-alt-emoji" aria-hidden="true">' + esc(x.emoji || "") + "</span>" + esc(TL(x.ad)) + "</li>").join("") + "</ul>"
    : esc(g)) + "</li>").join("") + "</ul>";
}
// görev fotoğrafı (ör. eski fotoğraf, Gülhane farkları); dokununca büyür
// Artefaktın fotoğrafı (elsiz, şeffaf zemin): data.json → istasyonlar.<id>.artefakt_gorsel; elmas: etkinlik.elmas_gorsel
function artResim(src, alt, sinif) {
  // .bin: şifreli görsel; gizem.js anahtarla çözüp src'ye koyar
  return src ? '<img class="' + sinif + '" data-art ' + (/\.bin$/.test(src) ? 'data-gz-src="' : 'src="') + esc(src) + '" alt="' + esc(alt || "") + '" decoding="async">' : "";
}
function elmasResim(sinif) { return artResim((VERI.etkinlik || {}).elmas_gorsel, "", sinif || "elmas-mini"); }
// görsel inmezse (çevrimdışı, eksik dosya) kırık resim yerine hiçbir şey görünmesin
document.addEventListener("error", (e) => { const x = e.target; if (x && x.tagName === "IMG" && x.hasAttribute("data-art")) x.remove(); }, true);
function artefaktKutu(id, n) {
  const src = n.artefakt_gorsel, kazandi = !!(durum.baslangic && artefaktVar(id));
  if (!src) return '<div class="artefakt-kutu">' + ikon("yildiz") + "<span><b>" + esc(t("artefakt")) + ":</b> " + esc(TL(n.artefakt)) + "</span></div>";
  return '<div class="artefakt-kutu gorselli' + (kazandi ? " kazanildi" : "") + '"><span class="art-cerceve">' + artResim(src, TL(n.artefakt), "art-gorsel") + "</span>" +
    "<span>" + (kazandi ? '<b class="art-kazandi">' + ikon("tamam") + " " + esc(t("kazandiniz")) + "</b>" : "<b>" + esc(t("artefakt")) + ":</b>") +
    '<span class="art-ad">' + esc(TL(n.artefakt)) + "</span></span></div>";
}
function gorselHTML(n) {
  if (!n.gorsel) return "";
  // gorsel_oran: fotoğrafın en/boy oranı (ör. geniş açılı dükkân fotoğrafı "2000 / 873"); yoksa 4:3 çerçeve
  const oran = /^\d+(\.\d+)? \/ \d+(\.\d+)?$/.test(n.gorsel_oran || "") ? ' style="aspect-ratio: ' + n.gorsel_oran + '"' : "";
  return '<figure class="gorev-gorsel"><button type="button" class="gorsel-btn"' + oran + ' data-gorsel="' + esc(n.gorsel) + '" data-baslik="' + esc(TL(n.baslik)) + '" aria-label="' + esc(t("gorselBuyut")) + '">' +
    '<img src="' + esc(n.gorsel) + '" alt="" loading="lazy" decoding="async"><span class="gorsel-ikon">' + ikon("goz") + "</span></button>" +
    "<figcaption>" + esc(n.gorsel_not ? TL(n.gorsel_not) : t("gorselBuyut")) + "</figcaption></figure>";
}
// Görevin parçası olan Instagram paylaşımı (data.json → paylas): kural, hazır yazı (kopyala), hesabı açan düğme.
// Düğmeye basınca yazı panoya kopyalanır ve Instagram'da hesap açılır; paylaşım uygulamada kaydedilmez, koordinatör kontrol eder.
function paylasHTML(n) {
  const p = n.paylas;
  if (!p || !p.url) return "";
  const yazi = TL(p.yazi) || "@" + p.hesap;
  return '<div class="paylas-kutu" role="note"><div class="paylas-bas">' + ikon("instagram") + "<b>" + esc(TL(p.baslik)) + "</b></div>" +
    "<p>" + esc(TL(p.kural)) + "</p>" +
    '<p class="paylas-etiket">' + esc(t("instaYazi")) + "</p>" +
    '<div class="paylas-yazi"><span>' + esc(yazi) + '</span><button type="button" class="metin-btn" data-kopya="' + esc(yazi) + '">' + esc(t("kopyala")) + "</button></div>" +
    '<a class="btn paylas-btn" target="_blank" rel="noopener" href="' + esc(p.url) + '" data-kopya-ac="' + esc(yazi) + '">' + ikon("instagram") + " " + esc(t("instaAc", { h: p.hesap })) + "</a></div>";
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-kopya], [data-kopya-ac]");
  if (!b) return;
  const metin = b.dataset.kopya !== undefined ? b.dataset.kopya : b.dataset.kopyaAc;
  try { if (navigator.clipboard) navigator.clipboard.writeText(metin).catch(() => {}); } catch (err) {}
  if (b.dataset.kopya !== undefined) {
    b.textContent = t("kopyalandi");
    setTimeout(() => (b.textContent = t("kopyala")), 1800);
  }
});
// onizleme: oyun başlamadan inceleme (konum bağlantısı yok)
function noktaDetayHTML(id, onizleme) {
  const n = VERI.istasyonlar[id];
  let h = onizleme ? "" : '<a class="btn harita" target="_blank" rel="noopener" href="' + haritaLink(n.lat, n.lng) + '">' + etiketli("konum", t("konumaGit")) + "</a>";
  h += '<details class="hikaye"><summary>' + esc(t("hikaye")) + "</summary><p>" + esc(TL(n.hikaye)) + "</p>" + dinleBtn(TL(n.hikaye)) + "</details>";
  h += '<h3 class="kucuk-baslik">' + esc(t("gorevB")) + "</h3>" + gorevListesi(n);
  h += tarifHTML(n) + nasilHTML(n) + alfabeHTML(n) + cumleHTML(n) + ipucuHTML(id, n, onizleme) + esyaHTML(id, n, onizleme);
  h += gorselHTML(n);
  h += paylasHTML(n);
  if (n.kosul) h += '<p class="kosul">' + esc(TL(n.kosul)) + "</p>";
  h += tadimHTML(id);
  h += artefaktKutu(id, n);
  // başlamadan önce düğme yok: oyun başlayınca nerede ne çıkacağı yazılır
  if (onizleme) h += '<p class="onizleme-adim">' + ikon("foto") + "<span>" + esc(t("onizlemeAdim", { v: t("varisBtn"), f: t("odulFoto") })) + "</span></p>";
  return h;
}
// Baharat tarifi: takıma verilen basılı kartın aynısı (data.json → istasyonlar.baharat.baharatlar; baski.js aynı listeyi basar).
// Türkçe ad Rusça ekranda da yazar (oyuncular baharatçıya Türkçe adı söyler). ✓ kutuları yalnız bu telefonda tutulur
// (tartılanları işaretlemek için; sunucuya gitmez).
function tarifAnahtar() { return "gz_tarif_" + (durum.takim || "0"); }
function tarifIsaretleri() { try { return JSON.parse(localStorage.getItem(tarifAnahtar())) || {}; } catch (e) { return {}; } }
function tarifHTML(n) {
  const L = n.baharatlar;
  if (!Array.isArray(L) || !L.length) return "";
  const top = L.reduce((x, b) => x + (+b.g || 0), 0), g = t("gramK"), is = tarifIsaretleri();
  return '<div class="alfabe-kutu tarif-kutu"><h3 class="kucuk-baslik">' + esc(t("tarifB", { n: L.length })) + '</h3><p class="alfabe-not">' + esc(t("tarifNot", { g: top })) + "</p>" +
    '<table class="tarif-tablo"><thead><tr><th>№</th><th>' + esc(t("tarifBaharat")) + '</th><th class="g">' + esc(t("tarifGram")) + '</th><th class="k">✓</th></tr></thead><tbody>' +
    L.map((b, i) => {
      const ad = DIL === "tr" ? b.tr : b.ru, diger = DIL === "tr" ? b.ru : b.tr;
      return "<tr" + (is[i] ? ' class="tartildi"' : "") + '><td class="no">' + (i + 1) + "</td><td><b>" + esc(ad) + "</b><small" + (DIL === "tr" ? "" : ' lang="tr"') + ">" + esc(diger) + "</small></td>" +
        '<td class="g">' + esc(b.g + "\u00a0" + g) + '</td><td class="k"><button type="button" class="tarif-isaret" data-tarif="' + i + '" aria-pressed="' + !!is[i] + '" aria-label="' + esc(t("tarifIsaret", { x: ad })) + '">' + (is[i] ? "✓" : "") + "</button></td></tr>";
    }).join("") +
    '<tr class="toplam"><td></td><td><b>' + esc(t("tarifToplam")) + '</b></td><td class="g">' + esc(top + "\u00a0" + g) + "</td><td></td></tr></tbody></table></div>";
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-tarif]");
  if (!b) return;
  const is = tarifIsaretleri(), i = b.dataset.tarif;
  if (is[i]) delete is[i]; else is[i] = 1;
  try { localStorage.setItem(tarifAnahtar(), JSON.stringify(is)); } catch (e2) {}
  b.textContent = is[i] ? "✓" : "";
  b.setAttribute("aria-pressed", !!is[i]);
  b.closest("tr").classList.toggle("tartildi", !!is[i]);
});
// Kaderle Pazarlık: alınan her eşyanın kendi fotoğrafı (data.json → istasyonlar.X.esyalar; kayıt bonus/X/<zaman> = eşya id,
// kedi bonusuyla aynı yapı). Fotoğrafı lider ekler, «Noktaya vardık»tan sonra (nokta bitince de eklenir/değiştirilir).
// Önizlemede yalnız liste ve not; üyede eklenen fotoğraflar görünür.
function esyaHTML(id, n, onizleme) {
  if (!n.esyalar || !n.esyalar.length) return "";
  const kayit = onizleme ? {} : (durum.bonus || {})[id] || {}, a = onizleme ? {} : (durum.adimlar || {})[id] || {};
  const son = {}; // eşya → en son fotoğrafın zamanı
  Object.keys(kayit).sort().forEach((x) => { const o = bonusOge(id, kayit[x]); if (o) son[o.id] = x; });
  const say = Object.keys(son).length, m = n.esyalar.length, dugme = !onizleme && lider() && !!a.varis;
  let h = '<div class="esya-kutu"><h3 class="kucuk-baslik">' + esc(t("esyaB")) + "</h3>";
  if (!onizleme) h += '<p class="esya-sayac' + (say === m ? " tamam" : "") + '">' + (say === m ? ikon("tamam") + " " : "") + esc(t("esyaSayac", { n: say, m })) + "</p>";
  const not = onizleme ? "esyaNotOnizleme" : !lider() ? "esyaNotUye" : !a.varis ? "esyaNotVaris" : "";
  if (not) h += '<p class="bonus-not">' + ikon("foto") + "<span>" + esc(t(not, { f: t("fotoEkle"), v: t("varisBtn") })) + "</span></p>";
  h += '<ol class="esya-liste">';
  n.esyalar.forEach((e, i) => {
    const x = son[e.id], k = x ? "b_" + id + "_" + x : "";
    h += '<li class="esya-satir' + (x ? " bulundu" : "") + (dugme ? " dugmeli" : "") + '" data-esya="' + esc(e.id) + '">' +
      (x ? '<span class="esya-foto">' + (kucukler[k] ? '<img class="foto-mini" data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt="">' : '<span class="foto-mini bos">📷</span>') +
        '<span class="kedi-tik esya-tik">' + ikon("tamam") + "</span></span>"
        : '<span class="esya-yer" aria-hidden="true">' + esc(e.emoji || "") + "</span>") +
      '<span class="esya-ad"><span class="esya-no">' + (i + 1) + ".</span> " + esc(TL(e.ad)) + "</span>";
    if (dugme) h += '<label class="btn ikincil foto-btn kucuk">' + etiketli("foto", t(x ? "kediYeniden" : "fotoEkle")) +
      '<input type="file" accept="image/*" class="foto-input" data-tur="bonus" data-id="' + esc(id) + '" data-alt="' + esc(e.id) + '"></label>';
    h += "</li>";
  });
  return h + "</ol></div>";
}
// Oynama adımları (data.json → istasyonlar.X.nasil), ör. Dikilitaş şifresi nasıl çözülür
function nasilHTML(n) {
  if (!n.nasil) return "";
  return '<div class="nasil-kutu"><h3 class="kucuk-baslik">' + esc(t("nasilB")) + '</h3><ol class="nasil-liste">' + TL(n.nasil).map((x) => "<li>" + esc(x) + "</li>").join("") + "</ol></div>";
}
// Kademeli ipuçları (data.json → istasyonlar.X.ipuclari; çanta): ilki hep açık, sonrakiler «İpucu iste» ile birer birer açılır.
// Kural: sonraki ipucu başarısız bir denemeden sonra istenir. Açılan sayı bu telefonda saklanır (takım + oyunun başlangıcı başına;
// takım sıfırlanınca ya da yeniden başlayınca kendiliğinden 1'e döner). Önizlemede yalnız ilki görünür, düğme oyunda çıkar.
const IPUCU_ANAHTAR = "gz_ipucu";
function ipucuKimlik() { return (durum.takim || "") + ":" + (durum.baslangic || ""); }
function ipucuSayi(id, toplam) {
  let k = null;
  try { k = JSON.parse(localStorage.getItem(IPUCU_ANAHTAR) || "null"); } catch (e) {}
  const n = k && k.kimlik === ipucuKimlik() && k.v ? k.v[id] || 1 : 1;
  return Math.min(Math.max(1, n), toplam);
}
function ipucuAc(id, n) {
  let k = null;
  try { k = JSON.parse(localStorage.getItem(IPUCU_ANAHTAR) || "null"); } catch (e) {}
  if (!k || k.kimlik !== ipucuKimlik()) k = { kimlik: ipucuKimlik(), v: {} };
  k.v[id] = n;
  try { localStorage.setItem(IPUCU_ANAHTAR, JSON.stringify(k)); } catch (e) {}
}
function ipucuHTML(id, n, onizleme) {
  const l = Array.isArray(n.ipuclari) ? n.ipuclari : [];
  if (!l.length) return "";
  const acik = onizleme ? 1 : ipucuSayi(id, l.length);
  const satir = (x) => TL(x).split(" / ").map(esc).join("<br>");
  let h = '<div class="ipucu-kutu"><h3 class="kucuk-baslik">' + esc(t("ipucuB")) + '</h3><p class="ipucu-not">' + esc(t(onizleme ? "ipucuOnizleme" : "ipucuNot", { t: l.length })) + "</p><ol class=\"ipucu-liste\">";
  for (let i = 0; i < acik; i++) h += '<li><span class="ipucu-no">' + esc(t("ipucuNo", { n: i + 1, t: l.length })) + "</span><p>" + satir(l[i]) + "</p></li>";
  h += "</ol>";
  if (!onizleme && acik < l.length) h += '<button type="button" class="btn ipucu-btn" data-ipucu="' + esc(id) + '" data-sonraki="' + (acik + 1) + '">' + ikon("goz") + " " + esc(t("ipucuIste", { n: acik + 1, t: l.length })) + "</button>";
  return h + "</div>";
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-ipucu]");
  if (!b) return;
  const id = b.dataset.ipucu, n = +b.dataset.sonraki, l = ((VERI.istasyonlar[id] || {}).ipuclari || []).length;
  if (!n || n > l || n <= ipucuSayi(id, l)) { yerindeCiz(); return; }
  if (!confirm(t("ipucuOnay", { n, t: l }))) return;
  ipucuAc(id, n);
  yerindeCiz();
  const son = document.querySelectorAll('.ipucu-liste li:nth-child(' + n + ')');
  const g = Array.from(son).find((x) => x.offsetParent);
  if (g) g.scrollIntoView({ block: "center", behavior: "smooth" });
});
// Simitçi cümlesi: takıma zarfta verilen kartın aynısı (12 Türkçe kelime, altında Kiril okunuşu, kartla aynı numaralar).
// Rusça arayüzde cümlenin anlamı, Türkçede cümlenin tamamı altta yazar.
function cumleHTML(n) {
  const c = n.cumle;
  if (!c || !Array.isArray(c.kelimeler) || !c.kelimeler.length) return "";
  const alt = DIL === "ru" ? (c.ru ? t("cumleAnlam") + ": " + c.ru : "") : t("cumleTam") + ": " + c.kelimeler.map((k) => k[0]).join(" ");
  return '<div class="alfabe-kutu cumle-kutu"><h3 class="kucuk-baslik">' + esc(t("cumleB", { n: c.kelimeler.length })) + '</h3><p class="alfabe-not">' + esc(t("cumleNot")) + '</p><ol class="cumle-liste">' +
    c.kelimeler.map((k, i) => '<li><span class="no">' + (i + 1) + "</span><b>" + esc(k[0]) + "</b><small>" + esc(k[1]) + "</small></li>").join("") + "</ol>" +
    (alt ? '<p class="cumle-alt">' + esc(alt) + "</p>" : "") + "</div>";
}
// Simge alfabesi: takıma zarfta verilen kartın aynısı (her simgenin altında Rus harfi). Cevap kelime burada yok.
// Simgeler kaynaktaki boy oranlarıyla (baskıdaki gibi) çizilir; x = [harf, svg, kaynak genişlik, kaynak yükseklik]
function alfabeHTML(n) {
  if (!Array.isArray(n.alfabe) || !n.alfabe.length) return "";
  const k = 0.27, tavan = 36;
  return '<div class="alfabe-kutu"><h3 class="kucuk-baslik">' + esc(t("alfabeB")) + '</h3><p class="alfabe-not">' + esc(t("alfabeNot")) + '</p><div class="sifre-alfabe">' +
    n.alfabe.map((x) => {
      const y = Math.min(x[3] * k, tavan), en = x[2] * (y / x[3]);
      return '<div class="sa-hucre"><span class="sa-simge"><img src="' + esc(x[1]) + '" alt="" width="' + en.toFixed(1) + '" height="' + y.toFixed(1) + '" loading="lazy" decoding="async"></span><b>' + esc(x[0]) + "</b></div>";
    }).join("") + "</div></div>";
}
// Tadım: gözler bağlı yapıldığı için oyuncular yemeklerin adını ve içindekileri hiç görmez (nokta bitince de);
// uygulamada yalnız numaralar (Yemek 1 … 12). Cevaplar materyal.json → tadim: yönetici paneli ve koordinatörün baskı kartı.
function tadimHTML(id) {
  const n = VERI.istasyonlar[id].tabak;
  if (!n) return "";
  let h = '<div class="tabaklar"><p class="tabak-bas">' + esc(t("tabakB", { n })) + '</p><ol class="tabak-liste">';
  for (let i = 1; i <= n; i++) h += "<li>" + esc(t("tabakNo", { n: i })) + "</li>";
  return h + "</ol></div>";
}

// açılır satır: başlıkta numara/ikon/ad, altında gizli ayrıntı (oyundaki nokta listesiyle aynı yapı)
function onizlemeSatir(id, no, n, detay) {
  return '<div class="nokta-satir" data-id="' + esc(id) + '"><button type="button" class="nokta-bas" aria-expanded="false">' +
    (no ? '<span class="no">' + no + "</span>" : "") + '<span class="nokta-ikon">' + noktaIkon(id) + '</span><span class="nokta-ad">' + esc(TL(n.baslik)) +
    (n.yer ? "<small>" + esc(TL(n.yer)) + "</small>" : "") + '</span><span class="nokta-sag ac-ok">' + ikon("asagi") + "</span></button>" +
    '<div class="nokta-detay" hidden>' + detay + "</div></div>";
}
// Başlamadan önce düğme yok: fotoğraf düğmesinin oyun başlayınca liderin ekranında çıkacağı yazılır
function bonusNot(anahtar) { return '<p class="bonus-not">' + ikon("foto") + "<span>" + esc(t(anahtar, { f: t("fotoEkle") })) + "</span></p>"; }
function yolGorevOnizleme(g) {
  return "<p>" + esc(TL(g.aciklama)) + "</p>" + bonusNot(g.kediler ? "onizlemeKedi" : "onizlemeBonus") + gorselHTML(g) + (g.kediler ? kediIzgara("", g, {}, true) : "") + '<div class="artefakt-kutu kucuk">' + (elmasResim() || ikon("yildiz")) + "<span>" + esc(TL(g.artefakt)) + "</span></div>";
}
function satirlariBagla(s) {
  s.querySelectorAll(".nokta-bas").forEach((b) => {
    b.onclick = () => {
      const det = b.nextElementSibling, ac = det.hidden;
      det.hidden = !ac;
      b.setAttribute("aria-expanded", ac);
    };
  });
}

function oyunCiz() {
  if (gizemModu()) return gzOyunCiz();
  const s = $("oyun"), r = rota(), d = durumHesapla(durum, r);
  let h = lider() ? "" : izleBantHTML();
  h += koleksiyonHTML();
  // Sıradaki nokta, listede kendi yerinde düğmeleriyle açık durur (ayrı üst kart yok)
  const hOnce = h;
  h = "";
  if (d.faz === "final") {
    const b = VERI.baslangic, son = nokta(r[r.length - 1]);
    // son noktası bitişle aynı yerde olan takım (ör. Hanımın Oyunu → Sarnıç) yürümez
    const bitiste = !!son && mesafe(son, b) < 80;
    h += '<div class="kart aktif-kart final-kart" id="aktifKart">' +
      '<div class="kart-ust"><span class="rozet">' + r.length + "/" + r.length + '</span><span class="faz-etiket" id="kartFaz"></span><span class="kart-sayac" id="kartSayac"></span></div>' +
      '<h2 class="nokta-baslik"><span class="emoji">' + ikon("sarnic") + "</span> " + esc(t("finalBaslik")) + "</h2>" +
      '<p class="yer">' + ikon("konum") + " " + esc(TL(b.ad)) + '<span id="kartMesafe" class="mesafe"></span></p>' +
      "<p>" + esc(TL(VERI.final)) + "</p>" +
      (bitiste ? '<div class="bekle-not" role="status">' + ikon("bayrak") + "<div><b>" + esc(t("bitisteSiniz")) + "</b></div></div>"
        : '<a class="btn harita" target="_blank" rel="noopener" href="' + haritaLink(b.lat, b.lng) + '">' + etiketli("konum", t("konumaGit")) + "</a>") +
      (lider() ? '<button type="button" class="btn ana" id="finalBtn">' + etiketli("bayrak", t("finaleVardik")) + "</button>" : "") + "</div>";
  } else {
    const id = d.id, n = VERI.istasyonlar[id], a = (durum.adimlar || {})[id] || {};
    const [pb, ps] = planDilim(durum.baslangic, d.i);
    h += '<div class="kart aktif-kart" id="aktifKart">' +
      '<div class="kart-ust"><span class="rozet">' + (d.i + 1) + "/" + r.length + '</span><span class="faz-etiket" id="kartFaz"></span><span class="kart-sayac" id="kartSayac"></span></div>' +
      '<h2 class="nokta-baslik"><span class="emoji">' + noktaIkon(id) + "</span> " + (d.i + 1) + ". " + esc(TL(n.baslik)) + "</h2>" +
      '<p class="yer">' + ikon("konum") + " " + esc(TL(n.yer)) + '<span id="kartMesafe" class="mesafe"></span></p>' +
      '<p class="plan">' + ikon("saat") + " " + esc(t("plan")) + " " + saat(pb) + "–" + saat(ps) + "</p>" +
      (d.faz === "bekle" ? '<div class="bekle-not" role="status">' + ikon("saat") + "<div><b>" + esc(t("bekleBaslik")) + "</b><p>" + esc(t("bekleAcik", { s: saat(d.plan), d: noktaDk() })) + "</p></div></div>" : "") +
      noktaDetayHTML(id);
    // Adım 1: "Noktaya vardık" düğmesi (varış) · Adım 2: ödülle takım fotoğrafı (görev tamamlandı)
    // eski kayıtlarda varış fotoğrafı olabilir: varsa küçük resmi gösterilir
    const foto1 = kucukler[id] ? '<img class="foto-kucuk" data-foto="' + esc(id) + '" src="' + kucukler[id] + '" alt="">' : "";
    h += '<div class="adim' + (a.varis ? " bitti" : "") + '"><div class="adim-no">1</div><div class="adim-ic"><h4 class="adim-baslik">' + esc(t("adim1Baslik")) + "</h4>";
    if (a.varis) {
      h += '<div class="foto-satir">' + foto1 + "<div><b>✓ " + esc(t("varis", { s: saat(a.varis) })) + "</b>" +
        (a.mesafe != null ? '<small class="soluk">' + esc(t("uzak", { m: a.mesafe })) + "</small>" : "") + "</div></div>";
    } else if (lider()) {
      h += '<p class="soluk">' + esc(t("adimFoto")) + "</p>" +
        '<button type="button" class="btn ana" id="varisBtn">' + etiketli("konum", t("varisBtn")) + "</button>";
    } else h += '<p class="soluk">' + esc(t("liderFotoBekle")) + "</p>";
    h += '</div></div><div class="adim' + (a.varis ? "" : " kilitli") + '"><div class="adim-no">2</div><div class="adim-ic"><h4 class="adim-baslik">' + esc(t("adim2Baslik")) + "</h4>";
    if (lider()) {
      h += '<p class="soluk">' + esc(t(a.varis ? "adim2Acik" : "tamamlaOnce")) + "</p>" +
        '<label class="onay"><input type="checkbox" id="artefaktAldik" checked' + (a.varis ? "" : " disabled") + "> " + esc(t("artefaktAldik", { a: TL(n.artefakt) })) + "</label>" +
        (a.varis
          ? '<label class="btn yesil foto-btn">' + etiketli("foto", t("odulFoto")) + '<input type="file" accept="image/*" class="foto-input" data-tur="tamam" data-id="' + esc(id) + '"></label>' +
            '<button type="button" class="metin-btn" id="tamamBtn">' + esc(t("fotoYok")) + "</button>"
          : '<button type="button" class="btn yesil" disabled>' + etiketli("foto", t("odulFoto")) + "</button>");
    } else h += '<p class="soluk">' + esc(t("liderBitirecek")) + "</p>";
    h += "</div></div></div>";
  }

  const aktifHTML = h;
  h = hOnce;
  h += '<h2 class="bolum-baslik">' + esc(t("rota")) + '</h2><div class="nokta-listesi">';
  r.forEach((id, i) => {
    if (i === d.i && d.faz !== "final") { h += aktifHTML; return; }
    const n = VERI.istasyonlar[id], a = (durum.adimlar || {})[id] || {};
    const [pb, ps] = planDilim(durum.baslangic, i);
    const sinif = a.bitis ? "tamam" : i === d.i ? "aktif" : "sirada";
    let sag = "";
    const kt = kucukler[id + "_tamam"] || kucukler[id];
    if (a.bitis) sag = (kt ? '<img class="foto-mini" src="' + kt + '" alt="">' : "") + '<span class="saat-yesil">✓ ' + saat(a.bitis) + "</span>";
    else if (i === d.i) sag = '<span class="simdi">●</span>';
    else sag = '<span class="kilit-ikon" title="' + esc(t("kilitli", { n: i })) + '">' + ikon("kilit") + "</span>";
    h += '<div class="nokta-satir ' + sinif + '" data-id="' + esc(id) + '">' +
      '<button type="button" class="nokta-bas" aria-expanded="false"><span class="no">' + (a.bitis ? "✓" : i + 1) + "</span>" +
      '<span class="nokta-ikon">' + noktaIkon(id) + '</span><span class="nokta-ad">' + esc(TL(n.baslik)) + "<small>" + esc(TL(n.yer)) + " · " + esc(t("plan")) + " " + saat(pb) + "–" + saat(ps) + "</small></span>" +
      '<span class="nokta-sag">' + sag + "</span></button>" +
      '<div class="nokta-detay" hidden>' +
      (a.bitis ? '<p class="zamanlar">' + esc(t("varis", { s: saat(a.varis) })) + " · " + esc(t("tamamlandi", { s: saat(a.bitis) })) + "</p>" + fotoIkili(id) : "") +
      (!a.bitis && i > d.i ? '<p class="kilit-not">' + ikon("kilit") + " " + esc(t("kilitli", { n: i })) + "</p>" : "") +
      noktaDetayHTML(id) + "</div></div>";
  });
  h += "</div>";
  if (d.faz === "final") h += aktifHTML;

  h += bonusHTML();
  h += '<button type="button" class="btn ikincil kucuk" id="degistirBtn">' + esc(t(lider() && !siteSurumu() ? "liderCikis" : "degistir")) + "</button>" + markaAlt();
  s.innerHTML = h;
  oyunBagla();
  gorselleriIndir();
}

function bonusHTML() {
  let h = '<h2 class="bolum-baslik">' + esc(t("yolGorevleri")) + '</h2><p class="soluk">' + esc(t("yolGorevAcik")) + "</p>";
  for (const bid in VERI.yol_gorevleri) {
    const g = VERI.yol_gorevleri[bid];
    const kayit = (durum.bonus || {})[bid] || {};
    // kedi türleri gibi alt öğeli bonusta her fotoğraf kendi örneğinin altında; öğesiz eski fotoğraflar genel ızgarada
    const ts = Object.keys(kayit).sort().filter((x) => !(g.kediler && bonusOge(bid, kayit[x])));
    h += '<div class="kart bonus-kart"><h3>' + noktaIkon(bid) + " " + esc(TL(g.baslik)) + "</h3><p>" + esc(TL(g.aciklama)) + "</p>";
    // kedi fotoğrafını takımdaki herkes ekler; öbür bonuslarda üyenin ekranında düğme yok, fotoğrafı lider ekler
    if (g.kediler && !siteSurumu()) h += bonusNot(lider() ? "liderKedi" : "uyeKedi"); // site sürümünde başka telefon yok
    else if (!lider()) h += bonusNot("uyeBonus");
    // belirli bir yeri olan yol görevi (ör. Yukarıdan Bakış → Kuşbakışı Sultanahmet)
    if (isFinite(g.lat) && isFinite(g.lng)) {
      if (g.yer) h += '<p class="yer">' + ikon("konum") + " " + esc(TL(g.yer)) + "</p>";
      h += '<a class="btn harita" target="_blank" rel="noopener" href="' + haritaLink(g.lat, g.lng) + '">' + etiketli("konum", t("konumaGit")) + "</a>";
    }
    h += gorselHTML(g);
    if (g.kediler) h += kediIzgara(bid, g, kayit);
    h += '<div class="artefakt-kutu kucuk">' + (elmasResim() || ikon("yildiz")) + "<span>" + esc(TL(g.artefakt)) + "</span></div>";
    if (ts.length) {
      h += '<div class="foto-izgara">';
      ts.forEach((x) => {
        const k = "b_" + bid + "_" + x;
        h += kucukler[k] ? '<img class="foto-mini" data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt="">' : '<span class="foto-mini bos">📷</span>';
      });
      h += '</div><small class="soluk">' + esc(t("fotoSayisi", { n: ts.length })) + "</small>";
    }
    if (lider() && !g.kediler) h += '<label class="btn ikincil foto-btn">' + etiketli("foto", t("fotoEkle")) + '<input type="file" accept="image/*" class="foto-input" data-tur="bonus" data-id="' + esc(bid) + '"></label>';
    h += "</div>";
  }
  return h;
}
// Kedi bonusu: 8 tür; her örneğin altında takımın fotoğrafı ve kendi «Fotoğraf ekle» düğmesi (lider de üyeler de ekler). onizleme: yalnız örnekler
// Lider olmayan oyuncu oyun başladıktan sonra yalnız kedi fotoğrafı ekleyebilir (sunucu varsa)
function uyeKediEkler(bid) { return !lider() && !!durum.takim && !!durum.baslangic && DB.var() && !!(VERI.yol_gorevleri[bid] || {}).kediler; }
function kediIzgara(bid, g, kayit, onizleme) {
  const son = {}; // tür → en son fotoğrafın zamanı
  Object.keys(kayit || {}).sort().forEach((x) => { const o = bonusOge(bid, kayit[x]); if (o) son[o.id] = x; });
  const n = Object.keys(son).length, m = g.kediler.length;
  let h = onizleme ? "" : '<p class="kedi-sayac' + (n === m ? " tamam" : "") + '">' + (n === m ? ikon("tamam") + " " : "") + esc(t("kediBulundu", { n, m })) + "</p>";
  h += '<div class="kedi-izgara">';
  g.kediler.forEach((c, i) => {
    const x = son[c.id], k = x ? "b_" + bid + "_" + x : "";
    h += '<div class="kedi-hucre' + (x ? " bulundu" : "") + '" data-kedi="' + esc(c.id) + '">' +
      '<button type="button" class="gorsel-btn kedi-ornek" data-gorsel="' + esc(c.foto) + '" data-baslik="' + esc(TL(c.ad)) + '" aria-label="' + esc(t("gorselBuyut")) + '">' +
      '<img src="' + esc(c.foto) + '" alt="" loading="lazy" decoding="async"><span class="kedi-no">' + (i + 1) + "</span></button>" +
      '<b class="kedi-ad">' + esc(TL(c.ad)) + "</b><small>" + esc(TL(c.not)) + "</small>";
    if (x) h += '<div class="kedi-foto">' + (kucukler[k] ? '<img class="foto-mini" data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt="">' : '<span class="foto-mini bos">📷</span>') +
      '<span class="kedi-tik">' + ikon("tamam") + "</span></div>";
    if (!onizleme && (lider() || uyeKediEkler(bid))) h += '<label class="btn ikincil foto-btn kucuk">' + etiketli("foto", t(x ? "kediYeniden" : "fotoEkle")) +
      '<input type="file" accept="image/*" class="foto-input" data-tur="bonus" data-id="' + esc(bid) + '" data-alt="' + esc(c.id) + '"></label>';
    h += "</div>";
  });
  return h + "</div>";
}

function fotoBaslik(k) {
  const m = /^b_(.+)_(\d+)$/.exec(k);
  if (m) return bonusEtiket(m[1], ((durum.bonus || {})[m[1]] || {})[m[2]]);
  return noktaAdi(k.replace(/_tamam$/, "")) + (/_tamam$/.test(k) ? " · " + t("foto2") : "");
}
function fotoBagla(s) {
  s.querySelectorAll(".foto-input").forEach((inp) => {
    inp.onchange = () => { if (inp.files && inp.files[0]) fotoSecildi(inp, inp.files[0], inp.dataset.tur, inp.dataset.id); };
  });
  s.querySelectorAll("img[data-foto]").forEach((img) => {
    img.onclick = () => fotoGoster(img.src, fotoBaslik(img.dataset.foto));
  });
  s.querySelectorAll(".gorsel-btn").forEach((b) => {
    b.onclick = () => fotoGoster(b.dataset.gorsel, b.dataset.baslik + " · " + t("gorselYakin"), true);
  });
}
// Görev fotoğrafları oyun başlayınca arka planda iner (önbelleğe girer): noktada internet zayıf olsa da açılır
let gorselIndi = false;
function gorselleriIndir() {
  if (gorselIndi) return;
  gorselIndi = true;
  const l = rota().flatMap((id) => [(VERI.istasyonlar[id] || {}).gorsel].concat(((VERI.istasyonlar[id] || {}).alfabe || []).map((x) => x[1]))).concat(Object.values(VERI.yol_gorevleri).flatMap((g) => [g.gorsel].concat((g.kediler || []).map((c) => c.foto)))).filter(Boolean);
  if (l.length) setTimeout(() => l.forEach((src) => { const i = new Image(); i.decoding = "async"; i.src = src; }), 5000);
}
function oyunBagla() {
  const s = $("oyun");
  fotoBagla(s);
  satirlariBagla(s);
  const vb = $("varisBtn");
  if (vb) vb.onclick = noktayaVar;
  const tb = $("tamamBtn");
  if (tb) tb.onclick = tamamla;
  const fb = $("finalBtn");
  if (fb) fb.onclick = finaleVar;
  $("degistirBtn").onclick = takimDegistir;
}

async function fotoSecildi(inp, dosya, tur, id) {
  const uye = !lider();
  if (uye && (tur !== "bonus" || !uyeKediEkler(id) || !inp.dataset.alt)) return;
  const etiket = inp.parentElement, yazi = etiket.querySelector(".et") || etiket;
  const eski = yazi.textContent;
  etiket.classList.add("yukleniyor");
  yazi.textContent = t("fotoHazirlaniyor");
  let f;
  try { f = await fotoHazirla(dosya); }
  catch (e) {
    etiket.classList.remove("yukleniyor");
    yazi.textContent = eski;
    alert(t("fotoHata"));
    return;
  }
  const ts = Date.now(), n = durum.takim;
  if (tur === "tamam") {
    const a = (durum.adimlar || {})[id];
    if (!a || !a.varis || a.bitis) return;
    a.bitis = ts;
    a.foto2 = ts;
    a.artefakt = $("artefaktAldik") ? $("artefaktAldik").checked : true;
    const k2 = id + "_tamam";
    kucukler[k2] = f.kucuk;
    kucukYaz();
    durumYaz();
    const p = { guncel: ts };
    p["adimlar/" + id + "/bitis"] = ts;
    p["adimlar/" + id + "/foto2"] = ts;
    p["adimlar/" + id + "/artefakt"] = a.artefakt;
    kuyrukEkle("PATCH", takimYolu(), p);
    kuyrukEkle("PUT", "kucuk/" + n + "/" + k2, f.kucuk);
    kuyrukEkle("PUT", "foto/" + n + "/" + k2, f.buyuk, true);
    gorulenBitis = bitisSayisi();
    ekranAc();
    aktifeKaydir(true);
    kutlamaGoster(id);
    return;
  }
  const deger = inp.dataset.alt || true; // kedi türü (ör. "tekir") ya da öğesiz bonus fotoğrafı
  {
    durum.bonus = durum.bonus || {};
    (durum.bonus[id] = durum.bonus[id] || {})[ts] = deger;
    const k = "b_" + id + "_" + ts;
    kucukler[k] = f.kucuk;
    kucukYaz();
    durumYaz();
    if (uye) {
      // üyenin kedi fotoğrafı: kurallar üyeye yalnız bu üç yeri açar; küçük resim kayıttan önce gider ki
      // kaydı gören lider/koordinatör resmi hemen bulsun
      const u = { b: id, ts };
      kuyrukEkle("PUT", "kucuk/" + n + "/" + k, f.kucuk, false, null, u);
      kuyrukEkle("PUT", "takimlar/" + n + "/bonus/" + id + "/" + ts, deger, false, null, u);
      kuyrukEkle("PUT", "foto/" + n + "/" + k, f.buyuk, true, null, u);
    } else {
      const p = { guncel: ts };
      p["bonus/" + id + "/" + ts] = deger;
      kuyrukEkle("PATCH", takimYolu(), p);
      kuyrukEkle("PUT", "kucuk/" + n + "/" + k, f.kucuk);
      kuyrukEkle("PUT", "foto/" + n + "/" + k, f.buyuk, true);
    }
  }
  if (gizemModu() && tur === "bonus" && VERI.istasyonlar[id]) { gzFotoSonrasi(id, deger, "b_" + id + "_" + ts, f); return; }
  // istasyon eşyası (ör. Kaderle Pazarlık): bitmiş noktanın açık satırı kapanmasın diye yerinde çizilir
  if (tur === "bonus" && VERI.istasyonlar[id]) { yerindeCiz(); tik(); return; }
  const y = window.scrollY;
  if ($("bitis").classList.contains("gizli")) oyunCiz(); else bitisCiz();
  window.scrollTo(0, y);
  tik();
}

// Noktaya varış: fotoğraf yok, tek dokunuş; konum tazeyse noktaya uzaklık da kaydedilir
function noktayaVar() {
  if (!lider()) return;
  const d = durumHesapla(durum, rota());
  if (d.faz !== "yol" && d.faz !== "bekle") return;
  const id = d.id, ts = Date.now();
  const m = sonKonum && ts - sonKonum.ts < 120000 ? mesafe(sonKonum, nokta(id)) : null;
  if (!confirm(t("varisOnay") + " · " + noktaAdi(id) + (m != null && m > 150 ? "\n" + t("varisUzak", { m }) : ""))) return;
  durum.adimlar = durum.adimlar || {};
  const a = durum.adimlar[id] || (durum.adimlar[id] = {});
  if (a.varis) return;
  a.varis = ts;
  if (m != null) a.mesafe = m;
  durumYaz();
  const p = { guncel: ts };
  p["adimlar/" + id + "/varis"] = ts;
  p["adimlar/" + id + "/mesafe"] = m;
  kuyrukEkle("PATCH", takimYolu(), p);
  yerindeCiz();
  tik();
}

function tamamla() {
  if (!lider()) return;
  const d = durumHesapla(durum, rota());
  if (d.faz !== "gorev") return;
  const id = d.id, a = durum.adimlar[id];
  if (!confirm(t("fotoYokOnay") + " · " + noktaAdi(id))) return;
  a.bitis = Date.now();
  a.artefakt = $("artefaktAldik").checked;
  durumYaz();
  const p = { guncel: a.bitis };
  p["adimlar/" + id + "/bitis"] = a.bitis;
  p["adimlar/" + id + "/artefakt"] = a.artefakt;
  kuyrukEkle("PATCH", takimYolu(), p);
  gorulenBitis = bitisSayisi();
  ekranAc();
  aktifeKaydir(true);
  kutlamaGoster(id);
}

function finaleVar(onayli) {
  if (!lider()) return;
  if (onayli !== true && !confirm(t("finaleVardik") + "?")) return;
  durum.final = Date.now();
  durumYaz();
  konumDurdur();
  kuyrukEkle("PATCH", takimYolu(), { final: durum.final, guncel: durum.final });
  ekranAc();
  window.scrollTo(0, 0);
}

// ---------- Bitiş ----------
function artefaktVar(id) {
  const y = (yonetim || {})[id];
  if (y && typeof y.artefakt === "boolean") return y.artefakt;
  return !!((durum.adimlar || {})[id] || {}).artefakt;
}
function toplamPuan() {
  let p = 0;
  for (const k in yonetim || {}) p += +((yonetim[k] || {}).puan || 0);
  return p;
}
function bitisCiz() {
  if (gizemModu()) return gzBitisCiz();
  const s = $("bitis"), r = rota();
  const alinan = r.filter(artefaktVar);
  let h = '<div class="final-hero">' + geriDugme() + '<div class="dil" id="dilKutu"></div>' + kemerSVG("orta") +
    '<p class="hero-ust">' + esc(t("bitti")) + '</p><h1 class="hero-baslik">' + esc(t("lanetKalkti")) + "</h1>" +
    '<p class="fh-takim">' + takimRozet(durum.takim) + " " + esc(takimRenkTamAd(durum.takim, durum.ad)) + "</p>" +
    '<div class="ozet-koyu"><div><small>' + esc(t("toplamSure")) + "</small><b>" + sureYaz(durum.final - durum.baslangic) + "</b></div>" +
    "<div><small>" + esc(t("artefaktlar")) + "</small><b>" + alinan.length + "/" + r.length + "</b></div>" +
    "<div><small>" + esc(t("puan")) + '</small><b id="bitisPuan">' + elmasYaz(toplamPuan()) + "</b>" + elmasResim("elmas-ozet") + "</div></div></div>";
  // lanet kalktı: finale gitme talimatı yerine Gevherli'nin teşekkür mektubu
  const mk = tesekkurMetni(durum.takim, durum.ad);
  if (fvAcik()) h += '<button type="button" class="btn ikincil fv-btn" id="fvBtn">' + etiketli("baslat", t("fvTekrar")) + "</button>";
  if (mk) h += tesekkurHTML(durum.takim, durum.ad).replace(/<\/div>$/, dinleBtn([mk.hitap].concat(mk.paragraflar, mk.imza).join(" ")) + "</div>");
  h += koleksiyonHTML(true);
  const fotolar = [];
  r.forEach((id) => { if (kucukler[id + "_tamam"]) fotolar.push(id + "_tamam"); if (kucukler[id]) fotolar.push(id); });
  if (fotolar.length) {
    h += '<h2 class="bolum-baslik">' + esc(t("fotolarimiz")) + '</h2><div class="kolaj">' +
      fotolar.map((id) => '<img data-foto="' + esc(id) + '" src="' + kucukler[id] + '" alt="">').join("") + "</div>";
  }
  h += '<button type="button" class="btn ana" id="kartBtn">' + etiketli("paylas", t("kartKaydet")) + "</button>";
  if (!siteSurumu()) h += '<a class="btn ikincil" id="raporBtn" href="rapor.html?t=' + encodeURIComponent(durum.takim) + "&dil=" + DIL + '" target="_blank" rel="noopener">' + etiketli("rapor", t("raporBtn")) + "</a>";
  h += bonusHTML();
  h += '<button type="button" class="btn ikincil kucuk" id="degistirBtn">' + esc(t(lider() && !siteSurumu() ? "liderCikis" : "degistir")) + "</button>" + markaAlt();
  s.innerHTML = h;
  dilDugmeleri($("dilKutu"), yenidenCiz);
  fotoBagla(s);
  dinleBagla(s);
  $("kartBtn").onclick = hatiraKarti;
  if ($("fvBtn")) $("fvBtn").onclick = () => finalVideoGoster(false);
  $("degistirBtn").onclick = takimDegistir;
}

// ---------- Final videosu (dikey): oyun bitince, mektuptan önce Gevherli Hanım'ın teşekkürü ----------
// Lider "Finale vardık"a dokununca sesli başlar; izleyicilerde tarayıcı sesli otomatik oynatmaya izin vermezse
// tek dokunuşluk "Sesli izle" düğmesi çıkar. Cihaz başına bir kez kendiliğinden açılır; bitiş ekranından yeniden izlenir.
const A_FVIDEO = "gz_final_video";
let fvBlobUrl = null, fvBlobDil = null, fvIndiriliyor = false, fvOtoDenendi = false;
const fvDil = () => (DIL === "tr" ? "tr" : "ru");
// data.json → etkinlik.final_video: false → video yok (videosuz kopya): ne otomatik açılır ne düğmesi çıkar
const fvAcik = () => !VERI || VERI.etkinlik.final_video !== false;
const fvAdres = () => "medya/final-dik-" + fvDil() + ".mp4", FV_AFIS = "medya/final-dik.jpg";   // afiş yazısız, iki dilde ortak
const fvAnahtar = () => durum.takim + "/" + (durum.final || "");
// final yürüyüşünde videoyu belleğe indir: sarnıçta sinyal zayıf olabilir
function fvOnYukle() {
  const dil = fvDil();
  if (!fvAcik() || fvIndiriliyor || fvBlobDil === dil || !window.fetch || !window.URL || !URL.createObjectURL) return;
  fvIndiriliyor = true;
  new Image().src = FV_AFIS;   // afiş (dokun-oynat ekranının arka planı) de hazır olsun
  fetch(fvAdres()).then((c) => { if (!c.ok) throw new Error(c.status); return c.blob(); })
    .then((b) => { if (fvBlobUrl) URL.revokeObjectURL(fvBlobUrl); fvBlobUrl = URL.createObjectURL(b); fvBlobDil = dil; })
    .catch(() => {}).then(() => { fvIndiriliyor = false; });
}
function fvOtomatik() {
  if (!fvAcik() || fvOtoDenendi || $("fvKat") || oku(A_FVIDEO, "") === fvAnahtar()) return;
  fvOtoDenendi = true;
  finalVideoGoster(true);
}
function finalVideoGoster(oto) {
  if (!fvAcik() || $("fvKat")) return;
  const k = document.createElement("div");
  k.id = "fvKat";
  k.className = "fv-kat";
  k.setAttribute("role", "dialog");
  k.setAttribute("aria-modal", "true");
  k.setAttribute("aria-label", t("fvBaslik"));
  k.innerHTML = '<video playsinline webkit-playsinline preload="auto" poster="' + FV_AFIS + '"></video>' +
    '<button type="button" class="fv-gec">' + esc(t("atla")) + " ›</button>" +
    '<button type="button" class="fv-oynat" hidden><span class="fv-daire">' + ikon("baslat") + "</span><b>" + esc(t("fvBaslik")) + "</b><small>" + esc(t("fvOynat")) + "</small></button>";
  document.body.appendChild(k);
  const v = k.querySelector("video"), ob = k.querySelector(".fv-oynat");
  v.src = fvBlobUrl && fvBlobDil === fvDil() ? fvBlobUrl : fvAdres();
  let kapandi = false;
  const tus = (e) => { if (e.key === "Escape") kapat(true); };
  function kapat(izlendi) {
    if (kapandi) return;
    kapandi = true;
    if (izlendi) yaz(A_FVIDEO, fvAnahtar());
    document.removeEventListener("keydown", tus);
    try { v.pause(); } catch (e) {}
    k.classList.add("kapaniyor");
    setTimeout(() => { k.remove(); v.removeAttribute("src"); try { v.load(); } catch (e) {} }, 300);
  }
  // sesli dene; tarayıcı izin vermezse dokun-oynat düğmesi
  const oynat = () => {
    ob.hidden = true;
    const p = v.play();
    if (p && p.catch) p.catch((e) => { if (!kapandi && e && e.name !== "AbortError") { ob.hidden = false; ob.focus(); } });
  };
  document.addEventListener("keydown", tus);
  ob.onclick = () => { v.muted = false; oynat(); };
  v.onclick = () => { if (v.paused) oynat(); else v.pause(); };
  v.onpause = () => { if (!kapandi && !v.ended) ob.hidden = false; };
  v.onplay = () => { ob.hidden = true; };
  v.onended = () => kapat(true);
  v.onerror = () => kapat(false);   // indirilemedi: kapanır, bitiş ekranındaki düğmeyle yeniden denenir
  const gec = k.querySelector(".fv-gec");
  gec.onclick = () => kapat(true);
  if (oto && document.hidden) ob.hidden = false; else oynat();
  if (oto && !lider() && navigator.vibrate) navigator.vibrate([60, 40, 120]);
}

// ---------- Artefakt koleksiyonu ve kutlama ----------
function izleBantHTML() {
  return '<div class="izle-bant">' + ikon("bayrak") + " <span>" + esc(t("izleyiciBant")) + "</span>" +
    '<button type="button" class="bant-btn" data-lider-ol="1">' + esc(t("liderimBtn")) + "</button>" +
    '<form class="bant-form" hidden><input maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(t("kod")) + '" aria-label="' + esc(t("kod")) + '"><button type="submit" class="bant-btn">OK</button><span class="bant-hata" role="alert"></span></form></div>';
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-lider-ol]");
  if (!b) return;
  const f = b.parentElement.querySelector(".bant-form");
  f.hidden = false; b.hidden = true; f.querySelector("input").focus();
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const n = durum.takim, hata = f.querySelector(".bant-hata");
    let ok = false;
    try { ok = await liderDogrula(n, f.querySelector("input").value); } catch (e2) { hata.textContent = t("girisHata"); return; }
    if (!ok) { hata.textContent = t("kodHata"); return; }
    durum = {};
    await liderGiris(n);
  };
});
function markaAlt() {
  return '<div class="marka-alt">' + (musteri() ? '<span class="rozet-logo musteri-rozet">' + musteriLogo() + "</span>" : "") + "<span>" + esc(t("organizator")) + '</span><span class="rozet-logo"><img src="medya/logo-mini.webp" alt="Invibe Global" width="64" height="60"></span>' +
    '<small class="surum">v ' + UYGULAMA_SURUM + "</small></div>";
}
function koleksiyonHTML(acik) {
  if (!durum.baslangic) return "";
  const r = rota(), adet = r.filter(artefaktVar).length;
  let h = '<div class="koleksiyon"><div class="kol-ust"><span>' + ikon("yildiz") + " " + esc(t("artefaktlar")) + "</span><b>" + adet + " / " + r.length + '</b></div><div class="kol-slotlar">';
  r.forEach((id) => {
    const n = VERI.istasyonlar[id], var_ = artefaktVar(id);
    h += '<span class="slot' + (var_ ? " dolu" : "") + (var_ && n.artefakt_gorsel ? " resimli" : "") + '" title="' + esc(TL(n.artefakt)) + '">' + (var_ && n.artefakt_gorsel ? artResim(n.artefakt_gorsel, TL(n.artefakt), "slot-gorsel") : noktaIkon(id)) + "</span>";
  });
  h += "</div><details" + (acik ? " open" : "") + "><summary>" + esc(t("kolListe")) + "</summary><ul>" +
    r.map((id) => { const n = VERI.istasyonlar[id], v = artefaktVar(id); return '<li class="' + (v ? "var" : "yok") + '">' + (n.artefakt_gorsel ? '<span class="li-gorsel">' + artResim(n.artefakt_gorsel, "", "") + "</span>" : noktaIkon(id)) + "<span>" + esc(TL(n.artefakt)) + " <small>· " + esc(TL(n.baslik)) + "</small></span></li>"; }).join("") +
    "</ul></details></div>";
  return h;
}
function bitisSayisi() {
  let k = 0;
  for (const id in durum.adimlar || {}) if (durum.adimlar[id].bitis) k++;
  return k;
}
let gorulenBitis = null;
// Görev tamamlanınca altın "artefakt kazanıldı" ekranı
function kutlamaGoster(id) {
  const n = VERI.istasyonlar[id];
  if (!n) return;
  const a = (durum.adimlar || {})[id] || {};
  const art = artefaktVar(id) || a.artefakt;
  const r = rota(), adet = r.filter(artefaktVar).length;
  const eski = $("kutlama");
  if (eski) eski.remove();
  const k = document.createElement("div");
  k.id = "kutlama";
  k.className = "kutlama";
  k.setAttribute("role", "dialog");
  k.setAttribute("aria-modal", "true");
  const resim = art && n.artefakt_gorsel;
  k.innerHTML = '<div class="kut-ic"><div class="kut-isik"></div>' +
    (resim ? '<div class="kut-gorsel">' + artResim(n.artefakt_gorsel, TL(n.artefakt), "") + "</div>" : '<div class="kut-ikon">' + noktaIkon(id, "buyuk") + "</div>") +
    '<p class="kut-ust">' + esc(t(resim ? "kazandiniz" : art ? "kutArtefakt" : "kutGorev")) + "</p><h2>" + esc(art ? TL(n.artefakt) : TL(n.baslik)) + "</h2>" +
    '<p class="kut-alt">' + esc(t("kutAlt", { x: TL(n.baslik), n: adet, m: r.length })) + "</p>" +
    '<button type="button" class="btn ana">' + esc(t("kutDevam")) + "</button></div>";
  document.body.appendChild(k);
  const kapat = () => { k.classList.add("kapaniyor"); setTimeout(() => { k.remove(); aktifeKaydir(true); }, 250); };
  k.querySelector("button").onclick = kapat;
  k.querySelector("button").focus();
  if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
}

// ---------- Hatıra kartı (paylaşılabilir görsel) ----------
function resimYukle(src) {
  return new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hata; i.src = src; });
}
async function hatiraKarti() {
  const btn = $("kartBtn"), yazi = btn.querySelector(".et");
  const eski = yazi.textContent;
  yazi.textContent = t("kartHazirlaniyor");
  btn.disabled = true;
  try {
    await Promise.all([document.fonts.load('600 80px "Cormorant Garamond"'), document.fonts.load('800 40px "Nunito"'), gizemModu() ? document.fonts.load('500 40px "IBM Plex Mono"') : null]).catch(() => {});
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(W * 0.8, 120, 50, W * 0.6, 300, 1100);
    g.addColorStop(0, gizemModu() ? "#5a1a25" : "#3e2a50"); g.addColorStop(1, gizemModu() ? "#120609" : "#16121f");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // kemerler
    x.strokeStyle = "rgba(201,163,90,.55)"; x.lineWidth = 3;
    if (gizemModu()) gzKartKapi(x, W);
    else [250, 215, 180].forEach((rr) => { x.beginPath(); x.moveTo(W / 2 - rr, 760); x.lineTo(W / 2 - rr, 420); x.arc(W / 2, 420, rr, Math.PI, 0); x.lineTo(W / 2 + rr, 760); x.stroke(); });
    x.textAlign = "center";
    x.fillStyle = "#c9a35a"; x.font = '800 30px "Nunito", sans-serif';
    x.fillText(TL(VERI.etkinlik.ad).toUpperCase(), W / 2, 110);
    x.fillStyle = "#f3ebdf"; x.font = '600 104px "Cormorant Garamond", serif';
    const baslik = t("lanetKalkti"), sat = baslik.length > 16 ? baslik.split(" ") : [baslik];
    if (sat.length > 1) { const yari = Math.ceil(sat.length / 2); x.fillText(sat.slice(0, yari).join(" "), W / 2, 230); x.fillText(sat.slice(yari).join(" "), W / 2, 330); }
    else x.fillText(baslik, W / 2, 280);
    x.font = gizemModu() ? '500 38px "IBM Plex Mono", monospace' : '800 44px "Nunito", sans-serif';
    x.fillText(tekOyuncu() ? (VERI.etkinlik.vaka || TL(tekOyuncu().ad)) : takimTamAd(durum.takim, durum.ad), W / 2, 420, W - 120);
    // takım rengi: başlığın altında renkli şerit
    x.fillStyle = tekOyuncu() ? "#c9a35a" : takimRenk(durum.takim).hex; x.fillRect(W / 2 - 90, 448, 180, 8);
    x.strokeStyle = "rgba(243,235,223,.5)"; x.lineWidth = 1.5; x.strokeRect(W / 2 - 90, 448, 180, 8);
    // fotoğraf kolajı
    const fotolar = (gizemModu() ? gzTumFotolar() : rota().map((id) => (kucukler[id + "_tamam"] ? id + "_tamam" : kucukler[id] ? id : null)).filter(Boolean)).slice(0, 6);
    const kx = 150, ky = 470, ks = 260, kg = 10;
    for (let i = 0; i < fotolar.length; i++) {
      try {
        const im = await resimYukle(kucukler[fotolar[i]]);
        const sx = kx + (i % 3) * (ks + kg), sy = ky + Math.floor(i / 3) * (ks + kg);
        const o = Math.min(im.width, im.height);
        x.drawImage(im, (im.width - o) / 2, (im.height - o) / 2, o, o, sx, sy, ks, ks);
      } catch (e) {}
    }
    // özet
    const r = rota(), alinan = r.filter(artefaktVar).length, oy = fotolar.length > 3 ? 1060 : fotolar.length ? 790 : 560;
    const kutu = (et, de, cx) => { x.fillStyle = "#b9aec4"; x.font = '700 28px "Nunito", sans-serif'; x.fillText(et, cx, oy); x.fillStyle = "#c9a35a"; x.font = '800 58px "Nunito", sans-serif'; x.fillText(de, cx, oy + 66); };
    if (tekOyuncu()) {
      kutu(t("toplamSure"), sureYaz(durum.final - durum.baslangic), W / 2 - 200);
      kutu(t("artefaktlar"), alinan + "/" + r.length, W / 2 + 200);
    } else {
      kutu(t("toplamSure"), sureYaz(durum.final - durum.baslangic), W / 2 - 330);
      kutu(t("artefaktlar"), alinan + "/" + r.length, W / 2);
      kutu(t("puan"), elmasYaz(toplamPuan()), W / 2 + 330);
    }
    const mu = musteri();
    if (!mu) {
      try { const logo = await resimYukle("medya/logo-kucuk.png"); const lw = 150, lh = logo.height * lw / logo.width; x.drawImage(logo, W / 2 - lw / 2, H - lh - 50, lw, lh); } catch (e) {}
    } else {
      // müşteri logosu + Invibe yan yana, aynı yükseklikte
      const imler = [];
      for (const s of [mu.logo, "medya/logo-kucuk.png"]) { try { imler.push(await resimYukle(s)); } catch (e) {} }
      const lh = 130, ara = 44, gen = imler.map((im) => im.width * lh / im.height);
      let lx = W / 2 - (gen.reduce((a, b) => a + b, 0) + ara * (imler.length - 1)) / 2;
      imler.forEach((im, i) => { x.drawImage(im, lx, H - lh - 50, gen[i], lh); lx += gen[i] + ara; });
    }
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
    const ad = (gizemModu() ? VERI.etkinlik.dosya_adi || "hatira" : "1001-" + t("takim").toLowerCase() + "-" + durum.takim) + ".jpg";
    const dosya = new File([blob], ad, { type: "image/jpeg" });
    if (navigator.canShare && navigator.canShare({ files: [dosya] })) {
      try { await navigator.share({ files: [dosya], title: TL(VERI.etkinlik.ad) }); } catch (e) {}
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = ad;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
  } finally {
    yazi.textContent = eski;
    btn.disabled = false;
  }
}

// ---------- Ekran açık kalsın, süre dolunca uyar ----------
let ekranKilidi = null, sesBaglam = null;
async function ekranAcikTut() {
  const gerek = !!durum.takim && !!durum.baslangic && !durum.final && !document.hidden;
  try {
    if (gerek && !ekranKilidi && navigator.wakeLock) {
      ekranKilidi = await navigator.wakeLock.request("screen");
      ekranKilidi.addEventListener("release", () => { ekranKilidi = null; });
    } else if (!gerek && ekranKilidi) { await ekranKilidi.release(); ekranKilidi = null; }
  } catch (e) { ekranKilidi = null; }
}
// iPhone titreşimi desteklemediği için kısa bir ses de çalınır (ilk dokunuşta açılır)
function sesAc() {
  try { if (!sesBaglam) sesBaglam = new (window.AudioContext || window.webkitAudioContext)(); if (sesBaglam.state === "suspended") sesBaglam.resume(); } catch (e) {}
}
document.addEventListener("pointerdown", sesAc, { once: true });
function bip() {
  if (!sesBaglam) return;
  try {
    const z = sesBaglam.currentTime;
    [0, 0.35, 0.7].forEach((g) => {
      const o = sesBaglam.createOscillator(), v = sesBaglam.createGain();
      o.frequency.value = 880; o.connect(v); v.connect(sesBaglam.destination);
      v.gain.setValueAtTime(0.0001, z + g); v.gain.exponentialRampToValueAtTime(0.3, z + g + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, z + g + 0.25);
      o.start(z + g); o.stop(z + g + 0.27);
    });
  } catch (e) {}
}
function yolaCikUyar() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  bip();
  let u = $("sureUyari");
  if (!u) { u = document.createElement("div"); u.id = "sureUyari"; u.className = "sure-uyari"; u.setAttribute("role", "alert"); document.body.appendChild(u); }
  u.innerHTML = ikon("ok") + "<span>" + esc(t("yolaCik")) + "</span>";
  u.classList.add("acik");
  u.onclick = () => u.classList.remove("acik");
  setTimeout(() => u.classList.remove("acik"), 8000);
}
function sureDolduUyar() {
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
  bip();
  let u = $("sureUyari");
  if (!u) { u = document.createElement("div"); u.id = "sureUyari"; u.className = "sure-uyari"; u.setAttribute("role", "alert"); document.body.appendChild(u); }
  u.innerHTML = ikon("saat") + "<span>" + esc(t("sureDolduUyari")) + "</span>";
  u.classList.add("acik");
  u.onclick = () => u.classList.remove("acik");
  setTimeout(() => u.classList.remove("acik"), 8000);
}

// ---------- Sayaç ----------
function tik() {
  if (!durum.baslangic) return;
  const r = rota(), simdi = Date.now(), d = durumHesapla(durum, r, simdi);
  const sayac = $("ustSayac"), faz = $("ustFaz");
  $("ilerleme").firstElementChild.style.width = (100 * d.tamam / r.length) + "%";
  if (sureYok()) { gzTik(r, d, simdi); return; }
  if (d.faz === "bitti") {
    faz.textContent = t("fazBitti");
    sayac.textContent = "🏁";
    sayac.className = "";
    $("ustToplam").textContent = sureYaz(d.toplam);
    return;
  }
  $("ustToplam").textContent = sureYaz(simdi - durum.baslangic);
  const etiket = d.faz === "yol" ? t("fazYol") : d.faz === "gorev" ? t("fazGorev") : d.faz === "bekle" ? t("fazBekle") : t("fazFinal");
  const metin = sureYaz(d.kalan);
  faz.textContent = d.faz === "bekle" ? etiket : etiket + " · " + noktaDk() + " " + t("dk");
  sayac.textContent = metin;
  const sinif = d.kalan < 0 ? "gec" : d.kalan < 120000 ? "az" : "";
  sayac.className = sinif;
  const kf = $("kartFaz"), ks = $("kartSayac");
  if (kf) kf.textContent = etiket;
  if (ks) { ks.textContent = d.kalan < 0 ? metin + " " + t("gecikme") : metin; ks.className = "kart-sayac " + sinif; }
  // süre dolduğu an titreşim
  const anahtar = d.faz + d.i;
  // bekleme bitti → "yola çıkın" uyarısı ve kartı yenile
  if (sonFaz === "bekle" + d.i && d.faz === "yol") { yolaCikUyar(); sonFaz = anahtar; if (!$("oyun").classList.contains("gizli")) yerindeCiz(); }
  if (d.kalan < 0 && sonFaz === anahtar + "+") { /* zaten bildirildi */ }
  else if (d.kalan < 0 && sonFaz === anahtar) { sureDolduUyar(); sonFaz = anahtar + "+"; }
  else if (d.kalan >= 0) sonFaz = anahtar;
  // hedefe uzaklık
  const km = $("kartMesafe");
  if (km) {
    const hedef = d.faz === "final" ? bitisNokta() : nokta(d.id);
    km.textContent = sonKonum && simdi - sonKonum.ts < 120000 ? " · ≈ " + mesafe(sonKonum, hedef) + " m" : "";
  }
}

// ---------- Konum paylaşımı ----------
let konumIzleId = null, sonGonderim = 0, sonGonderilen = null, sunucuFinal = false;
const KONUM_AZAMI = 6 * 3600 * 1000; // başlangıçtan en çok 6 saat sonra konum izlemesi kendiliğinden durur
// Oyun bittiyse (bu telefonda, sunucuda — ör. yedek lider telefonu bitirdiyse — ya da süre aşıldıysa) konum izlenmez
function konumBitti() { return !!(durum.final || sunucuFinal || (durum.baslangic && Date.now() - durum.baslangic > KONUM_AZAMI)); }
function konumDurdur() {
  if (konumIzleId !== null && navigator.geolocation) navigator.geolocation.clearWatch(konumIzleId);
  konumIzleId = null;
}
function konumBaslat() {
  // herkes hedefe uzaklığı görür; konumu sunucuya yalnızca lider gönderir
  if (durum.konumPaylas === false || !navigator.geolocation || konumIzleId !== null || !durum.baslangic || konumBitti()) return;
  konumIzleId = navigator.geolocation.watchPosition((p) => {
    if (konumBitti()) { konumDurdur(); return; }
    const simdi = Date.now();
    sonKonum = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy), ts: simdi };
    const uzak = sonGonderilen ? mesafe(sonGonderilen, sonKonum) : Infinity;
    if (lider() && DB.var() && durum.takim && durum.baslangic && !durum.final && (simdi - sonGonderim > 20000 || (uzak > 30 && simdi - sonGonderim > 5000))) {
      sonGonderim = simdi;
      sonGonderilen = sonKonum;
      DB.put(takimYolu("konum"), sonKonum).catch(() => {});
    }
  }, () => {}, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
}

// ---------- Yöneticiyle eşitleme ----------
let sonYenileme = 0;
// Ekranı yeniden çizer; kaydırma yerini ve açık noktaları korur
function yerindeCiz() {
  const y = window.scrollY;
  const acik = Array.from(document.querySelectorAll(".nokta-satir")).filter((x) => !x.querySelector(".nokta-detay").hidden).map((x) => x.dataset.id);
  const acikD = Array.from(document.querySelectorAll("details[data-ac][open]")).map((x) => x.dataset.ac);
  ekranAc();
  acikD.forEach((k) => { const x = document.querySelector('details[data-ac="' + k + '"]'); if (x) x.open = true; });
  acik.forEach((id) => {
    const x = document.querySelector('.nokta-satir[data-id="' + id + '"]');
    if (x) { x.querySelector(".nokta-detay").hidden = false; x.querySelector(".nokta-bas").setAttribute("aria-expanded", "true"); }
  });
  window.scrollTo(0, y);
}
function yenile() { if (lider()) yokla(); else izleyiciYenile(); }

function izOzet(d) {
  return JSON.stringify([d.ad || "", d.rota || null, d.oturum || null, d.baslangic || null, d.adimlar || {}, d.final || null, d.bonus || {}]);
}
function gerekenFotolar() {
  const k = [];
  for (const id in durum.adimlar || {}) {
    if (durum.adimlar[id].foto) k.push(id); // yalnız eski kayıtlarda varış fotoğrafı var
    if (durum.adimlar[id].foto2) k.push(id + "_tamam");
  }
  for (const b in durum.bonus || {}) for (const x in durum.bonus[b] || {}) k.push("b_" + b + "_" + x);
  return k;
}
// Aynı anda iki yenileme çalışmasın (ilk açılışta yarış durumu eski kutlamayı gösteriyordu)
let izleyiciMesgul = false;
async function izleyiciYenile() {
  if (izleyiciMesgul) return;
  izleyiciMesgul = true;
  try { await izleyiciYenileIc(); } finally { izleyiciMesgul = false; }
}
async function izleyiciYenileIc() {
  if (lider() || !durum.takim || !DB.var()) return;
  const n = durum.takim;
  let k;
  try { k = await DB.get("takimlar/" + n); } catch (e) { senkronGoster(); return; }
  if (durum.takim !== n || lider()) return;
  const ilkYukleme = !sonYenileme;
  sonYenileme = Date.now();
  k = k || {};
  const yeni = {
    takim: n, rol: "izleyici", ad: k.ad || "", rota: Array.isArray(k.rota) ? k.rota : undefined, oturum: k.oturum || null,
    baslangic: k.baslangic || null, adimlar: k.adimlar || {}, final: k.final || null, bonus: bekleyenUyeBonus(n, k.bonus || {})
  };
  let degisti = izOzet(yeni) !== izOzet(durum);
  if (yeni.oturum !== durum.oturum) kucukler = {};
  durum = yeni;
  durumYaz();
  const eksik = gerekenFotolar().filter((x) => !kucukler[x]);
  if (eksik.length) {
    const gelen = await Promise.all(eksik.map((x) => DB.get("kucuk/" + n + "/" + x).catch(() => null)));
    gelen.forEach((v, i) => { if (v) { kucukler[eksik[i]] = v; degisti = true; } });
    kucukYaz();
  }
  if (durum.baslangic) {
    try {
      const yn = (await DB.get("yonetim/" + n)) || {};
      if (JSON.stringify(yn) !== JSON.stringify(yonetim)) { yonetim = yn; degisti = true; }
    } catch (e) {}
  }
  if (degisti) yerindeCiz(); else senkronGoster();
  if (durum.baslangic) { konumBaslat(); ekranAcikTut(); }
  // lider yeni bir görevi tamamladıysa izleyicilere de kutlama
  const b = bitisSayisi();
  if (!ilkYukleme && gorulenBitis !== null && b > gorulenBitis && !document.hidden) {
    const son = rota().filter((id) => (durum.adimlar[id] || {}).bitis).sort((p, q) => durum.adimlar[q].bitis - durum.adimlar[p].bitis)[0];
    if (son) kutlamaGoster(son);
  }
  gorulenBitis = b;
}

// İlerleme karşılaştırması: anahtar sırası ve boş alanlar fark sayılmaz (sunucu boşları siler, anahtarları sıralar)
function kanonik(v) {
  if (v === null || v === undefined) return undefined;
  if (typeof v !== "object") return v;
  const o = {};
  Object.keys(v).sort().forEach((k) => { const x = kanonik(v[k]); if (x !== undefined) o[k] = x; });
  return Object.keys(o).length ? o : undefined;
}
function ilerlemeOzet(d) { return JSON.stringify([kanonik(d.adimlar) || {}, kanonik(d.bonus) || {}, d.final || null]); }
async function yokla() {
  if (!DB.var() || !durum.takim || !lider()) return;
  // başlamadan bekleyen lider: takım başka bir lider telefonunda başlatıldıysa bu telefon da oyuna geçer
  if (!durum.baslangic) {
    try {
      const n = durum.takim, k = await DB.get("takimlar/" + n);
      if (k && k.baslangic && durum.takim === n && lider() && !durum.baslangic) await sunucudanAl(n, k);
    } catch (e) {}
    return;
  }
  try {
    const n = durum.takim, no = yazmaNo;
    const [k, yn] = await Promise.all([DB.get("takimlar/" + n), DB.get("yonetim/" + n)]);
    if (durum.takim !== n || !lider()) return;
    const ot = (k && k.oturum) || null, dz = k && k.duzeltme;
    // bu oturum sunucuda bitmişse (başka lider telefonu bitirdi) bu telefon konum göndermeyi hemen bırakır
    if (k && k.final && ot && ot === durum.oturum) { sunucuFinal = true; konumDurdur(); }
    if (dz && dz > (durum.duzeltme || 0) && kuyruk.length === 0 && !isleniyor) { await sunucudanAl(n, k); return; }
    if (ot === null && durum.sunucuda && kuyruk.length === 0 && !isleniyor) {
      alert(t("sifirlandi"));
      sifirlaYerel(true);
      return;
    }
    if (ot && durum.oturum && ot !== durum.oturum) { await sunucudanAl(n, k); return; }
    // Aynı takımın başka bir lider telefonu (ör. yedek telefon) kayıt yaptıysa bu telefon da görür:
    // bu telefonun gönderilecek kaydı kalmadıysa sunucudaki ilerleme doğrudur
    let ciz = false;
    if (k && ot === durum.oturum && kuyruk.length === 0 && !isleniyor && no === yazmaNo && ilerlemeOzet(k) !== ilerlemeOzet(durum)) {
      durum.adimlar = k.adimlar || {};
      durum.bonus = k.bonus || {};
      durum.final = k.final || null;
      durumYaz();
      gorulenBitis = bitisSayisi();
      ciz = true;
    }
    // başka telefondan gelen fotoğrafın (ör. üyenin kedi fotoğrafı) küçük resmi eksikse her yoklamada yeniden istenir
    const eksik = gerekenFotolar().filter((x) => !kucukler[x]);
    if (eksik.length) {
      const gelen = await Promise.all(eksik.map((x) => DB.get("kucuk/" + n + "/" + x).catch(() => null)));
      if (durum.takim !== n || !lider()) return;
      gelen.forEach((v, i) => { if (v) { kucukler[eksik[i]] = v; ciz = true; } });
      kucukYaz();
    }
    const eski = JSON.stringify(yonetim);
    yonetim = yn || {};
    if (ciz || eski !== JSON.stringify(yonetim)) yerindeCiz();
  } catch (e) {}
}

// ---------- Kilit ekranı (şifreli içerik; kod doğruysa anahtar saklanır ve sayfa yeniden açılır) ----------
function kilitCiz(k) {
  const a = $("ana");
  a.innerHTML = '<div class="kilit-sayfa"><div class="kart kilit-kart"><div class="kilit-ikon">' + ikon("kilit") + "</div><h2>" + esc(t("kilitBaslik")) + "</h2>" +
    (k.destek === false ? "<p>" + esc(t("kilitDestek")) + "</p>" :
      "<p>" + esc(t("kilitMetin")) + '</p><form id="kilitForm" novalidate><label class="alan">' + esc(t("kilitKod")) +
      '<input id="kilitGir" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" maxlength="24"></label>' +
      '<button type="submit" class="btn ana" id="kilitBtn">' + esc(t("kilitBtn")) + '</button><p class="hata" id="kilitHata" role="alert"></p></form>') +
    '</div><div class="dil" id="dilKutu"></div></div>';
  dilDugmeleri($("dilKutu"), () => kilitCiz(k));
  const f = $("kilitForm");
  if (!f) return;
  const g = $("kilitGir");
  g.focus();
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const kod = g.value.trim();
    if (!kod) { g.focus(); return; }
    $("kilitBtn").disabled = true;
    $("kilitHata").textContent = t("kilitBekle");
    const acik = await kilitAc(k.zarf, kod);
    if (acik != null) { location.reload(); return; }
    $("kilitBtn").disabled = false;
    $("kilitHata").textContent = t("kilitYanlis");
    g.select();
  };
}

// ---------- Başlat ----------
(async function () {
  try { await veriYukle(); }
  catch (e) {
    if (e.kilit) { kilitCiz(e.kilit); return; }
    $("ana").innerHTML = '<div class="kart"><h2>⚠</h2><p>' + esc(t("veriYok")) + "</p></div>";
    return;
  }
  dilDegistir(DIL);
  // Oyunlar arası kapalı mod: hiçbir oyun akışı, sunucu yoklaması ya da konum başlamaz
  if (oyunKapali()) {
    if (location.search) history.replaceState(null, "", location.pathname);
    kapaliCiz(); swKaydet(); surumIzle();
    return;
  }
  if (durum.takim && (!VERI.rotalar[durum.takim] || !durum.rol)) durum = {};
  // Güvenli moda geçmeden önce lider olmuş telefon: oturumu yoksa izlemeye geçer, ilerlemesi saklanır;
  // "Liderim" ile kodu girince kaldığı yerden devam eder
  if (lider() && !liderOturumuVar(durum.takim)) {
    yaz(A_YEDEK, { durum, kucukler });
    durum = { takim: durum.takim, rol: "izleyici" };
    kucukler = {};
    durumYaz(); kucukYaz();
  }
  // Lider linki: ?t=3&k=KOD  ·  Takım izleme linki: ?t=3
  const q = new URLSearchParams(location.search);
  const qn = q.get("t"), qk = q.get("k");
  if (qn) history.replaceState(null, "", location.pathname);
  if (qn && VERI.rotalar[qn] && !siteSurumu()) {
    let dogru = false;
    if (qk) { try { dogru = await liderDogrula(qn, qk); } catch (e) { dogru = durum.takim === qn && lider(); } }
    if (qk && dogru) { await liderGiris(qn); }
    else if (qk) { alert(t("linkHata")); durum = {}; ekranAc(); }
    else if (durum.takim !== qn) izleyiciSec(qn);
    else ekranAc();
  } else ekranAc();
  swKaydet();
  surumIzle();
  if (durum.baslangic) setTimeout(() => aktifeKaydir(false), 50);
  gorulenBitis = bitisSayisi();
  konumBaslat();
  kuyrukIsle();
  yenile();
  yoklamaZ = setInterval(yenile, 10000);
  ekranAcikTut();
  setInterval(ekranAcikTut, 30000);
  document.addEventListener("visibilitychange", () => {
    ekranAcikTut();
    if (!document.hidden) { tik(); kuyrukIsle(); yenile(); }
  });
})();
