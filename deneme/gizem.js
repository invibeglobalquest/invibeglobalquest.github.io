// Gizem modu ekranları (veri → etkinlik.gizem)
// Tek oyuncu, sıradaki duraklar gizli, cevaplı görevler, çekim listeleri ve gelen mesajlar.
// Motorun (app.js) ortak parçalarını kullanır: durum, kucukler, fotoğraf seçimi, kutlama, hatıra kartı, sayaç.
"use strict";

// ---------- Kayıt (durum.gz; bu telefonda saklanır) ----------
function gzKayit() {
  const g = durum.gz || (durum.gz = {});
  for (const k of ["cevap", "ipucu", "ac", "atla", "mesaj", "deneme", "teslim"]) g[k] = g[k] || {};
  return g;
}
const gzDil = () => (DIL === "tr" ? "tr" : "ru");
const gzYol = (s) => (s ? String(s).replace("{dil}", gzDil()) : "");

// ---------- Mesajlar ----------
function gzOdaEtiket() { return ((VERI.etkinlik.oda_ust || "") + " " + (VERI.etkinlik.oda || "")).trim(); }
function gzMesajlar() {
  const l = [];
  if (VERI.giris && VERI.giris.mesaj) l.push(Object.assign({ durak: null }, VERI.giris.mesaj));
  for (const id in VERI.istasyonlar) (VERI.istasyonlar[id].mesajlar || []).forEach((m) => l.push(Object.assign({ durak: id }, m)));
  return l;
}
function gzMesajBul(mid) { return gzMesajlar().find((m) => m.id === mid) || null; }
// bir olaydan sonra gelecek (henüz alınmamış) mesajlar: sonra = varis | cevap | esya:<id> | bitis
function gzMesajTetik(id, sonra) {
  const g = gzKayit();
  return ((VERI.istasyonlar[id] || {}).mesajlar || []).filter((m) => m.sonra === sonra && !g.mesaj[m.id]);
}
// mesajları sırayla gösterir; gösterildiği an «alındı» sayılır (uygulama kapansa da gelen kutusunda durur)
function gzMesajAl(liste, bitince) {
  const sira = liste.slice();
  const sonraki = () => {
    const m = sira.shift();
    if (!m) { if (bitince) bitince(); return; }
    gzKayit().mesaj[m.id] = Date.now();
    durumYaz();
    gzMesajGoster(m, true, sonraki);
  };
  sonraki();
}
function gzMektupHTML(m, sinif) {
  const p = m[gzDil()] || m.tr || [], ses = gzYol(m.ses);
  return '<article class="mektup-kart gz-mektup gz-' + esc(m.kimden || "yazar") + (sinif ? " " + sinif : "") + '">' +
    (m.baslik ? '<p class="mk-ust">' + esc(TL(m.baslik)) + "</p>" : "") +
    (ses ? '<audio class="gz-ses" controls preload="metadata" ' + gzKaynak(ses) + "></audio>" : "") +
    (m.gorsel ? '<button type="button" class="gz-gorsel" data-gz-buyut="' + esc(TL(m.baslik) || "") + '"><img ' + gzKaynak(gzYol(m.gorsel)) + ' alt=""></button>' : "") +
    p.map((x, i) => "<p" + (i === 0 && /[,…]$/.test(x) ? ' class="mk-hitap"' : /^[A-Z0-9 ·—.\-]+$/.test(x) && x.length > 6 ? ' class="gz-kod"' : "") + ">" + esc(x) + "</p>").join("") +
    (m.imza ? '<p class="mk-imza">' + esc(TL(m.imza)) + "</p>" : "") + "</article>";
}
// şifreli medya (.bin): adres data-gz-src'de durur; sayfaya eklenince bu cihazdaki anahtarla çözülüp oynatıcıya verilir
function gzKaynak(yol) { return (/\.bin$/.test(yol) ? 'data-gz-src="' : 'src="') + esc(yol) + '"'; }
function gzMedyaBagla() {
  document.querySelectorAll("[data-gz-src]").forEach((el) => {
    const yol = el.getAttribute("data-gz-src");
    el.removeAttribute("data-gz-src");
    kilitMedya(yol, el.tagName === "VIDEO" ? "video/mp4" : el.tagName === "IMG" ? "image/webp" : "audio/mpeg")
      .then((u) => { el.src = u; })
      .catch((hata) => {
        if (el.tagName === "AUDIO" && el.classList.contains("gz-ses") && !(hata && hata.yok)) {   // ses kaydı sessizce kaybolmasın: tekrar dene düğmesi
          const d = document.createElement("button"); d.type = "button"; d.className = "btn"; d.textContent = "🔊 Ses yüklenemedi · Tekrar dene";
          d.onclick = () => { el.setAttribute("data-gz-src", yol); d.remove(); gzMedyaBagla(); };
          el.after(d); return;
        }
        (el.closest(".gz-video") || el.closest(".gz-gorsel") || el).remove();
      });
  });
}
new MutationObserver(() => { if (document.querySelector("[data-gz-src]")) gzMedyaBagla(); }).observe(document.documentElement, { childList: true, subtree: true });
// ses ya da video dosyası henüz yoksa (kayıtlar sonra eklenecek) oynatıcı hiç görünmesin
document.addEventListener("error", (e) => {
  const x = e.target;
  if (x && x.classList && x.classList.contains("gz-ses")) x.remove();
  if (x && x.tagName === "VIDEO" && x.closest(".gz-video")) x.closest(".gz-video").remove();
}, true);

function gzMuhurSVG(sinif) {
  // balmumu mühür: dalgalı kenar + baş harfler (etkinlik.muhur)
  let d = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, r = i % 2 ? 44 : 48;
    d += (i ? "L" : "M") + (50 + r * Math.cos(a)).toFixed(1) + " " + (50 + r * Math.sin(a)).toFixed(1);
  }
  return '<svg class="gz-muhur' + (sinif ? " " + sinif : "") + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="' + d + 'Z" class="m-dis"/>' +
    '<circle cx="50" cy="50" r="34" class="m-ic"/><text x="50" y="58" text-anchor="middle" class="m-yazi">' + esc(VERI.etkinlik.muhur || "") + "</text></svg>";
}
function gzDing() {
  if (typeof sesBaglam === "undefined" || !sesBaglam) return;
  try {
    const z = sesBaglam.currentTime;
    [[660, 0], [990, 0.16]].forEach(([f, g]) => {
      const o = sesBaglam.createOscillator(), v = sesBaglam.createGain();
      o.type = "sine"; o.frequency.value = f; o.connect(v); v.connect(sesBaglam.destination);
      v.gain.setValueAtTime(0.0001, z + g); v.gain.exponentialRampToValueAtTime(0.22, z + g + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, z + g + 0.5);
      o.start(z + g); o.stop(z + g + 0.55);
    });
  } catch (e) {}
}
function gzMesajGoster(m, yeni, kapaninca) {
  const eski = $("gzMesaj");
  if (eski) eski.remove();
  const k = document.createElement("div");
  k.id = "gzMesaj";
  k.className = "gz-kat";
  k.setAttribute("role", "dialog");
  k.setAttribute("aria-modal", "true");
  k.setAttribute("aria-label", TL(m.baslik) || t("gzMesajYeni"));
  const kimden = t("gzKimden_" + (m.kimden || "yazar"));
  k.innerHTML = '<div class="gz-kat-ic">' +
    (yeni ? '<div class="gz-zarf">' + gzMuhurSVG() + '<p class="gz-zarf-ust">' + esc(t("gzMesajYeni")) + '</p><p class="gz-zarf-kimden">' + esc(kimden) + "</p>" +
      '<button type="button" class="btn ana gz-ac">' + esc(t("gzMesajAc")) + "</button></div>" : "") +
    '<div class="gz-icerik"' + (yeni ? " hidden" : "") + ">" + gzMektupHTML(m) + '<button type="button" class="btn ana gz-kapat">' + esc(t("gzMesajKapat")) + "</button></div></div>";
  document.body.appendChild(k);
  document.body.classList.add("gz-kilit");
  const ic = k.querySelector(".gz-icerik"), zarf = k.querySelector(".gz-zarf");
  let bitti = false;
  const kapat = () => {
    if (bitti) return;
    bitti = true;
    k.querySelectorAll("audio").forEach((a) => { try { a.pause(); } catch (e) {} });
    k.classList.add("kapaniyor");
    setTimeout(() => { k.remove(); if (!$("gzMesaj")) document.body.classList.remove("gz-kilit"); if (kapaninca) kapaninca(); }, 220);
  };
  k.querySelector(".gz-kapat").onclick = kapat;
  if (zarf) {
    const ac = k.querySelector(".gz-ac");
    ac.onclick = () => { zarf.hidden = true; ic.hidden = false; k.scrollTop = 0; ic.querySelector(".gz-kapat").focus({ preventScroll: true }); };
    ac.focus();
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
    gzDing();
  } else k.querySelector(".gz-kapat").focus({ preventScroll: true });
}

// ---------- Durak durumu ----------
function gzCevapVar(id) { return !!gzKayit().cevap[id]; }
function gzSonFotolar(id) {
  const kayit = (durum.bonus || {})[id] || {}, son = {};
  Object.keys(kayit).sort().forEach((x) => { son[kayit[x]] = x; });
  return son;
}
function gzEsyaDurum(id, e) {
  if (gzSonFotolar(id)[e.id]) return "foto";
  return gzKayit().atla[id + ":" + e.id] ? "atla" : "";
}
function gzEsyaGorunur(id, n, e) {
  if (e.sonra_cevap && n.cevap && !gzCevapVar(id)) return false;
  if (e.sonra) { const o = (n.esyalar || []).find((x) => x.id === e.sonra); if (o && !gzEsyaDurum(id, o)) return false; }
  return true;
}
function gzHazir(id) {
  const n = VERI.istasyonlar[id];
  if (n.teslim && !gzKayit().teslim[id]) return false;
  if (n.cevap && !gzCevapVar(id)) return false;
  return (n.esyalar || []).every((e) => gzEsyaDurum(id, e));
}
function gzDurakFotolari(id) {
  const n = VERI.istasyonlar[id] || {}, son = gzSonFotolar(id);
  return (n.esyalar || []).map((e) => (son[e.id] ? "b_" + id + "_" + son[e.id] : null)).filter((k) => k && kucukler[k]);
}
function gzTumFotolar() { return rota().flatMap(gzDurakFotolari); }

// ---------- Ortak parçalar ----------
function gzHeroHTML() {
  return heroHTML(TL(VERI.etkinlik.ad)).replace('<div class="altin-cizgi', '<p class="gz-vaka">' + esc(VERI.etkinlik.vaka || "") + '</p><div class="altin-cizgi');
}
function gzHikayeHTML(n) {
  return n && n.hikaye ? '<details class="hikaye gz-hikaye"><summary>' + esc(t("hikaye")) + "</summary><p>" + esc(TL(n.hikaye)) + "</p></details>" : "";
}
function gzGorevHTML(n) {
  return '<h3 class="kucuk-baslik">' + esc(t("gorevB")) + '</h3><ul class="gorev-liste">' + TL(n.gorev).map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
}
function gzSifreHTML(harfler) {
  return '<details class="gz-sifre"><summary>' + esc(t("gzSifreTablo")) + '</summary><div class="gz-sifre-izgara">' +
    Array.from(harfler).map((h, i) => "<span><b>" + esc(h) + "</b><small>" + (i + 1) + "</small></span>").join("") + "</div></details>";
}
// cevap anahtarı: durak id'si ya da «yer:<id>» (gizli yerin bilmecesi; doğru cevap yeri açar)
function gzCevapNesne(k) {
  if (String(k).indexOf("yer:") === 0) { const yc = (VERI.istasyonlar[k.slice(4)] || {}).yer_cevap; return yc ? { cevap: yc, ipuclari: yc.ipuclari || [] } : null; }
  if (k === "final") { const f = VERI.final_gorev; return f ? { cevap: { soru: f.baslik, kabul: f.kabul || [] }, ipuclari: f.ipuclari || [] } : null; }
  return VERI.istasyonlar[k] || null;
}
function gzCevapTamam(n, c) {
  return '<div class="gz-cevap-tamam">' + ikon("tamam") + "<span><small>" + esc(TL(n.cevap.soru)) + "</small><b>" + esc(c.metin) + "</b></span></div>";
}
function gzCevapHTML(id, n) {
  const g = gzKayit();
  if (g.cevap[id]) return gzCevapTamam(n, g.cevap[id]);
  let h = '<form class="gz-cevap" data-cevap="' + esc(id) + '" novalidate><label class="alan">' + esc(TL(n.cevap.soru)) +
    '<input name="c" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="' + esc(t("gzCevapYaz")) + '"></label>' +
    '<button type="submit" class="btn ana">' + esc(t("gzCevapBtn")) + '</button><p class="hata" role="alert"></p></form>';
  const l = n.ipuclari || [], acik = Math.min(g.ipucu[id] || 0, l.length);
  if (l.length) {
    h += '<div class="gz-ipucu">' + l.slice(0, acik).map((x, i) => '<p><b>' + esc(t("gzIpucu")) + " " + (i + 1) + ":</b> " + esc(TL(x)) + "</p>").join("");
    if (acik < l.length) h += '<button type="button" class="metin-btn" data-gz-ipucu="' + esc(id) + '">' + ikon("goz") + " " + esc(t("gzIpucuIste")) + " (" + (acik + 1) + "/" + l.length + ")</button>";
    h += "</div>";
  }
  return h;
}
function gzCekimHTML(id, n) {
  const l = (n.esyalar || []).filter((e) => gzEsyaGorunur(id, n, e));
  if (!l.length) return "";
  const son = gzSonFotolar(id), g = gzKayit();
  let h = '<div class="esya-kutu gz-cekim"><h3 class="kucuk-baslik">' + esc(t("gzCekimler")) + '</h3><ol class="esya-liste">';
  l.forEach((e) => {
    const x = son[e.id], k = x ? "b_" + id + "_" + x : "", atl = !x && !!g.atla[id + ":" + e.id];
    h += '<li class="esya-satir dugmeli' + (x || atl ? " bulundu" : "") + '" data-esya="' + esc(e.id) + '">' +
      (x ? '<span class="esya-foto">' + (kucukler[k] ? '<img class="foto-mini" data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt="">' : '<span class="foto-mini bos">📷</span>') +
        '<span class="kedi-tik esya-tik">' + ikon("tamam") + "</span></span>" : '<span class="esya-yer" aria-hidden="true">' + esc(e.emoji || "") + "</span>") +
      '<span class="esya-ad">' + esc(TL(e.ad)) + (atl ? " <small>(" + esc(t("gzAtlandi")) + ")</small>" : "") + "</span>" +
      '<label class="btn ikincil foto-btn kucuk">' + etiketli("foto", t(x ? "kediYeniden" : "fotoEkle")) +
      '<input type="file" accept="image/*" class="foto-input" data-tur="bonus" data-id="' + esc(id) + '" data-alt="' + esc(e.id) + '"></label>' +
      (!x && !atl ? '<button type="button" class="metin-btn gz-atla" data-gz-atla="' + esc(id + ":" + e.id) + '">' + esc(t("gzAtla")) + "</button>" : "") + "</li>";
    if (e.ipucu && !x && !atl) h += '<li class="gz-ac-satir gz-eip"><button type="button" class="metin-btn" data-gz-eip="' + esc(e.id) + '">' + ikon("goz") + " " + esc(t("gzIpucuIste")) + "</button>" +
      '<p class="gz-eip-metin" hidden>' + esc(TL(e.ipucu)) + "</p></li>";
    if (e.acilir && !x) h += '<li class="gz-ac-satir"><button type="button" class="metin-btn" data-gz-ac="' + esc(e.id) + '">' + esc(TL(e.acilir.dugme)) + "</button>" +
      '<button type="button" class="gz-gorsel gz-ac-resim" hidden data-gz-buyut="' + esc(TL(e.ad)) + '"><img ' + gzKaynak(gzYol(e.acilir.gorsel)) + ' alt=""></button></li>';
  });
  return h + "</ol></div>";
}
function gzMesajLinkleri(id) {
  const g = gzKayit(), l = ((VERI.istasyonlar[id] || {}).mesajlar || []).filter((m) => g.mesaj[m.id]);
  return l.length ? '<div class="gz-linkler">' + l.map((m) => '<button type="button" class="metin-btn" data-gz-mesaj="' + esc(m.id) + '">✉ ' + esc(TL(m.baslik)) + "</button>").join("") + "</div>" : "";
}
function gzGelenKutusu() {
  const g = gzKayit(), l = gzMesajlar().filter((m) => g.mesaj[m.id]).sort((a, b) => g.mesaj[b.id] - g.mesaj[a.id]);
  if (!l.length) return "";
  return '<h2 class="bolum-baslik">' + esc(t("gzMesajlar")) + ' <span class="sayi">' + l.length + '</span></h2><div class="gz-gelen">' +
    l.map((m) => '<button type="button" class="gz-gelen-satir gz-' + esc(m.kimden || "yazar") + '" data-gz-mesaj="' + esc(m.id) + '"><span class="gz-gelen-ikon">✉</span><span><b>' + esc(TL(m.baslik)) +
      "</b><small>" + esc(t("gzKimden_" + (m.kimden || "yazar"))) + " · " + saat(g.mesaj[m.id]) + "</small></span></button>").join("") + "</div>";
}

// ---------- Hazır (başlamadan önce): ilk mesaj ----------
function gzHazirCiz() {
  const s = $("hazir"), gm = VERI.giris || {};
  let h = gzHeroHTML();
  const vid = gzYol(gm.video);
  if (vid) h += '<figure class="gz-video"><video controls playsinline preload="metadata" ' + gzKaynak(vid) + "></video><figcaption>" + esc(t("gzVideo")) + "</figcaption></figure>";
  if (gm.mesaj) h += gzMektupHTML(gm.mesaj, "gz-ilk");
  h += '<p class="not ikonlu">' + ikon("kalkan") + "<span>" + esc(t("gzNot")) + "</span></p>";
  h += '<button type="button" class="btn ana" id="baslaBtn">' + etiketli("baslat", t("basla")) + "</button>" + markaAlt();
  s.innerHTML = h;
  dilDugmeleri($("dilKutu"), yerindeCiz);
  $("baslaBtn").onclick = gzBaslat;
}
function gzBaslat() {
  if (!confirm(t("baslaOnay"))) return;
  sesAc();
  const simdi = Date.now();
  durum.ad = "";
  durum.konumPaylas = true;
  durum.oturum = simdi.toString(36) + Math.random().toString(36).slice(2, 7);
  durum.baslangic = simdi;
  durum.adimlar = {};
  durum.bonus = {};
  durum.final = null;
  durum.rota = VERI.rotalar[durum.takim].slice();
  durum.gz = null;
  gzKayit().mesaj.giris = simdi;
  kucukler = {};
  kucukYaz();
  durumYaz();
  gzIdbSil();
  konumBaslat();
  ekranAc();
  ekranAcikTut();
  window.scrollTo(0, 0);
}

// ---------- Oyun ekranı ----------
function gzAktifKart(id, i, r) {
  const n = VERI.istasyonlar[id], a = (durum.adimlar || {})[id] || {}, g = gzKayit();
  const yc = n.yer_cevap, gizli = !a.varis && (n.bilmece || yc) && !g.ac[id];
  let h = '<div class="kart aktif-kart gz-aktif" id="aktifKart"><div class="kart-ust"><span class="rozet">' + (i + 1) + "/" + r.length + '</span><span class="faz-etiket">' + esc(t("gzVaka") + " " + (VERI.etkinlik.oda || "")) + "</span></div>";
  if (gizli && yc) {
    return h + '<h2 class="nokta-baslik"><span class="emoji">❔</span> ' + esc(t("gzGizliYer")) + "</h2>" +
      (yc.kart ? gzMektupHTML(yc.kart, "gz-bilmece-kart") : "") + gzCevapHTML("yer:" + id, gzCevapNesne("yer:" + id)) + "</div>";
  }
  if (gizli) {
    return h + '<h2 class="nokta-baslik"><span class="emoji">❔</span> ' + esc(t("gzGizliYer")) + "</h2>" + '<p class="gz-bilmece">' + esc(TL(n.bilmece)) + "</p>" +
      '<button type="button" class="btn ana" id="gzVarisBtn">' + etiketli("bayrak", t("gzBuradayim")) + "</button>" +
      '<button type="button" class="metin-btn gz-ortala" id="gzAcBtn">' + ikon("konum") + " " + esc(t("gzHaritaGoster")) + "</button></div>";
  }
  h += '<h2 class="nokta-baslik"><span class="emoji">' + noktaIkon(id) + "</span> " + esc(TL(n.baslik)) + "</h2>" +
    '<p class="yer">' + ikon("konum") + " " + esc(TL(n.yer)) + '<span id="kartMesafe" class="mesafe"></span></p>';
  if (!a.varis) {
    if (yc && g.cevap["yer:" + id]) h += gzCevapTamam(gzCevapNesne("yer:" + id), g.cevap["yer:" + id]);
    else if (n.bilmece) h += '<p class="gz-bilmece kucuk">' + esc(TL(n.bilmece)) + "</p>";
    h += '<a class="btn harita" target="_blank" rel="noopener" href="' + haritaLink(n.lat, n.lng) + '">' + etiketli("konum", t("konumaGit")) + "</a>" +
      '<button type="button" class="btn ana" id="gzVarisBtn">' + etiketli("bayrak", t("gzBuradayim")) + "</button>" + gzHikayeHTML(n);
    return h + "</div>";
  }
  if (n.giris) h += '<p class="gz-sahne">' + esc(TL(n.giris)) + "</p>";
  if (n.kart) h += gzMektupHTML(n.kart);
  if (n.sifre) h += gzSifreHTML(n.sifre);
  if (n.gorsel) h += gorselHTML(n);
  h += gzGorevHTML(n);
  if (n.teslim && !g.teslim[id]) {
    h += '<button type="button" class="btn ana gz-teslim" data-gz-teslim="' + esc(id) + '">' + etiketli("tamam", TL(n.teslim)) + "</button>";
    return h + gzMesajLinkleri(id) + gzHikayeHTML(n) + "</div>";
  }
  if (n.cevap) h += gzCevapHTML(id, n);
  h += gzCekimHTML(id, n);
  if (gzHazir(id)) h += '<button type="button" class="btn yesil" id="gzTamamBtn">' + etiketli("tamam", t("gzTamamla")) + "</button>";
  h += gzMesajLinkleri(id) + gzHikayeHTML(n);
  return h + "</div>";
}
function gzBittiSatir(id, i, n, a) {
  const fot = gzDurakFotolari(id), g = gzKayit();
  return '<div class="nokta-satir tamam" data-id="' + esc(id) + '"><button type="button" class="nokta-bas" aria-expanded="false"><span class="no">✓</span><span class="nokta-ikon">' + noktaIkon(id) +
    '</span><span class="nokta-ad">' + esc(TL(n.baslik)) + "<small>" + esc(TL(n.artefakt)) + '</small></span><span class="nokta-sag">' +
    (fot[0] ? '<img class="foto-mini" src="' + kucukler[fot[0]] + '" alt="">' : "") + '<span class="saat-yesil">✓ ' + saat(a.bitis) + "</span></span></button>" +
    '<div class="nokta-detay" hidden>' + (g.cevap["yer:" + id] ? gzCevapTamam(gzCevapNesne("yer:" + id), g.cevap["yer:" + id]) : "") + (n.kart ? gzMektupHTML(n.kart) : "") +
    (g.cevap[id] ? gzCevapTamam(n, g.cevap[id]) : "") +
    (fot.length ? '<div class="kolaj">' + fot.map((k) => '<img data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt="">').join("") + "</div>" : "") +
    gzMesajLinkleri(id) + gzHikayeHTML(n) + "</div></div>";
}
function gzKilitliSatir(no) {
  return '<div class="nokta-satir sirada gz-kilitli"><div class="nokta-bas"><span class="no">' + no + '</span><span class="nokta-ikon">' + ikon("kilit") + '</span><span class="nokta-ad">' + esc(t("gzGizliYer")) + '</span></div><div class="nokta-detay" hidden></div></div>';
}
function gzFinalKart() {
  if (VERI.final_gorev && gzKayit().anahtar) return gzSonGorevKart();
  const b = bitisNokta(), fc = VERI.final_cumle || {};
  return '<div class="kart aktif-kart final-kart gz-final" id="aktifKart"><div class="kart-ust"><span class="rozet">🗝️</span><span class="faz-etiket">' + esc(gzOdaEtiket()) + "</span></div>" +
    '<h2 class="nokta-baslik"><span class="emoji">' + esc(b.emoji || "🗝️") + "</span> " + esc(TL(b.ad)) + "</h2>" +
    (b.yer ? '<p class="yer">' + ikon("konum") + " " + esc(TL(b.yer)) + '<span id="kartMesafe" class="mesafe"></span></p>' : "") +
    '<a class="btn harita" target="_blank" rel="noopener" href="' + haritaLink(b.lat, b.lng) + '">' + etiketli("konum", t("konumaGit")) + "</a>" +
    "<p>" + esc(TL(VERI.final)) + "</p>" +
    '<blockquote class="gz-soyle"><small>' + esc(t("gzSoyle")) + "</small><span>" + esc(TL(fc)) + "</span>" +
    (gzDil() === "ru" && fc.ru_anlam ? "<small>" + esc(fc.ru_anlam) + "</small>" : "") + (fc.en ? '<small class="gz-en">EN: ' + esc(fc.en) + "</small>" : "") + "</blockquote>" +
    "<p>" + esc(TL(VERI.final_not)) + "</p>" +
    '<button type="button" class="btn ana" id="finalBtn">' + etiketli("bayrak", t("finaleVardik")) + "</button>" + gzHikayeHTML(b) + "</div>";
}
// son görev: adımlar, tabletteki soru ve ipuçları; kayıt bitince dosya kapanır
function gzSonGorevKart() {
  const fg = VERI.final_gorev, g = gzKayit(), l = fg.ipuclari || [], acik = Math.min(g.ipucu.final || 0, l.length);
  let h = '<div class="kart aktif-kart final-kart gz-final gz-son" id="aktifKart"><div class="kart-ust"><span class="rozet">🗝️</span><span class="faz-etiket">' + esc(gzOdaEtiket()) + "</span></div>" +
    '<h2 class="nokta-baslik"><span class="emoji">' + esc(fg.emoji || "🗝️") + "</span> " + esc(TL(fg.baslik)) + "</h2>" +
    (fg.giris ? '<p class="gz-sahne">' + esc(TL(fg.giris)) + "</p>" : "") + gzGorevHTML(fg) +
    '<blockquote class="gz-soyle gz-soru"><small>' + esc(t("gzSoru")) + "</small><span>" + esc(TL(fg.soru)) + "</span></blockquote>" +
    '<form class="gz-cevap" data-cevap="final" novalidate><label class="alan">' + esc(gzDil() === "ru" ? "Последний шифр" : "Son şifre") +
    '<input name="c" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="' + esc(t("gzCevapYaz")) + '"></label>' +
    '<button type="submit" class="btn ana">' + etiketli("tamam", t("gzKayitBitti")) + '</button><p class="hata" role="alert"></p></form>';
  if (l.length) {
    h += '<div class="gz-ipucu">' + l.slice(0, acik).map((x, i) => "<p><b>" + esc(t("gzIpucu")) + " " + (i + 1) + ":</b> " + esc(TL(x)) + "</p>").join("");
    if (acik < l.length) h += '<button type="button" class="metin-btn" data-gz-ipucu="final">' + ikon("goz") + " " + esc(t("gzIpucuIste")) + " (" + (acik + 1) + "/" + l.length + ")</button>";
    h += "</div>";
  }
  return h + "</div>";
}
function gzFinalDugme() {
  const g = gzKayit();
  if (!VERI.final_gorev) { finaleVar(); return; }
  if (!g.anahtar) {
    g.anahtar = Date.now();
    durumYaz();
    yerindeCiz();
    tik();
    setTimeout(() => { const k = $("aktifKart"); if (k) k.scrollIntoView({ behavior: "smooth", block: "start" }); }, 40);
    return;
  }
  if (!confirm(t("gzKayitBitti") + "?")) return;
  finaleVar(true);
}
function gzOyunCiz() {
  const s = $("oyun"), r = rota(), d = durumHesapla(durum, r);
  let h = koleksiyonHTML();
  h += '<h2 class="bolum-baslik">' + esc(t("rota")) + '</h2><div class="nokta-listesi">';
  r.forEach((id, i) => {
    const n = VERI.istasyonlar[id], a = (durum.adimlar || {})[id] || {};
    if (d.faz !== "final" && i === d.i) h += gzAktifKart(id, i, r);
    else if (a.bitis) h += gzBittiSatir(id, i, n, a);
    else h += gzKilitliSatir(i + 1);
  });
  h += d.faz === "final" ? gzFinalKart() : gzKilitliSatir("🗝️");
  h += "</div>" + gzGelenKutusu();
  h += '<button type="button" class="btn ikincil kucuk gz-sifirla" id="degistirBtn">' + esc(t("degistir")) + "</button>" + markaAlt();
  s.innerHTML = h;
  fotoBagla(s);
  satirlariBagla(s);
  const vb = $("gzVarisBtn"), ab = $("gzAcBtn"), tb = $("gzTamamBtn"), fb = $("finalBtn");
  if (vb) vb.onclick = () => gzVaris(d.id);
  if (ab) ab.onclick = () => gzHaritaAc(d.id);
  if (tb) tb.onclick = () => gzTamamla(d.id);
  if (fb) fb.onclick = gzFinalDugme;
  $("degistirBtn").onclick = takimDegistir;
}
// aktif kartta sıradaki işe kaydır (cevap kutusu, çekim listesi ya da tamamla düğmesi)
function gzOdakla() {
  const k = $("aktifKart");
  if (!k) return;
  const hedef = k.querySelector("#gzTamamBtn") || k.querySelector(".gz-cevap") || k.querySelector(".gz-cekim .esya-satir:not(.bulundu)") || k;
  hedef.scrollIntoView({ behavior: "smooth", block: hedef === k ? "start" : "center" });
}
function gzVaris(id) {
  const n = VERI.istasyonlar[id];
  const a = ((durum.adimlar = durum.adimlar || {})[id] = durum.adimlar[id] || {});
  if (a.varis) return;
  const m = sonKonum && Date.now() - sonKonum.ts < 120000 ? mesafe(sonKonum, n) : null;
  // yalnız çok uzaktaysa sorulur (yanlışlıkla dokunmaya karşı)
  if (m != null && m > 300 && !confirm(t("gzBuradayimOnay") + " (≈ " + m + " m)")) return;
  a.varis = Date.now();
  if (m != null) a.mesafe = m;
  gzKayit().ac[id] = gzKayit().ac[id] || a.varis;
  durumYaz();
  gzMesajAl(gzMesajTetik(id, "varis"), () => { yerindeCiz(); tik(); setTimeout(() => aktifeKaydir(true), 30); });
}
function gzHaritaAc(id) {
  if (!confirm(t("gzHaritaOnay"))) return;
  gzKayit().ac[id] = Date.now();
  durumYaz();
  yerindeCiz();
  tik();
}
function gzIlerle(id) {
  if (gzHazir(id) && !(((durum.adimlar || {})[id] || {}).bitis)) gzTamamla(id);
  else { yerindeCiz(); tik(); setTimeout(gzOdakla, 30); }
}
function gzTamamla(id) {
  const a = ((durum.adimlar = durum.adimlar || {})[id] = durum.adimlar[id] || {});
  if (a.bitis || !a.varis || !gzHazir(id)) return;
  a.bitis = Date.now();
  a.artefakt = true;
  durumYaz();
  gzMesajAl(gzMesajTetik(id, "bitis"), () => {
    gorulenBitis = bitisSayisi();
    ekranAc();
    aktifeKaydir(true);
    kutlamaGoster(id);
  });
}
function gzFotoSonrasi(id, deger, k, f) {
  gzIdbKoy(k, f.buyuk);
  gzMesajAl(gzMesajTetik(id, "esya:" + deger), () => gzIlerle(id));
}
// cevap, ipucu, çekim atlama ve mesajı yeniden okuma (tek dinleyici; ekran her çizimde yenilenir)
document.addEventListener("submit", (e) => {
  const f = e.target.closest && e.target.closest("form[data-cevap]");
  if (!f) return;
  e.preventDefault();
  const id = f.dataset.cevap, n = gzCevapNesne(id), inp = f.querySelector("input"), g = gzKayit();
  if (!n || g.cevap[id]) return;
  const metin = inp.value.trim();
  if (!metin) { inp.focus(); return; }
  if (cevapDogru(n, metin)) {
    g.cevap[id] = { ts: Date.now(), metin };
    durumYaz();
    inp.blur();
    f.classList.add("dogru");
    f.querySelector(".hata").textContent = "";
    if (id === "final") { setTimeout(() => finaleVar(true), 350); return; }
    if (id.indexOf("yer:") === 0) {
      // bilmece çözüldü: sıradaki yerin adı ve haritası açılır
      const d = id.slice(4);
      g.ac[d] = g.ac[d] || Date.now();
      durumYaz();
      setTimeout(() => { yerindeCiz(); tik(); setTimeout(() => aktifeKaydir(true), 30); }, 350);
    } else setTimeout(() => gzMesajAl(gzMesajTetik(id, "cevap"), () => gzIlerle(id)), 350);
  } else {
    g.deneme[id] = (g.deneme[id] || 0) + 1;
    durumYaz();
    f.querySelector(".hata").textContent = t("gzCevapYanlis");
    f.classList.remove("salla"); void f.offsetWidth; f.classList.add("salla");
    if (navigator.vibrate) navigator.vibrate(120);
    inp.select();
  }
});
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-gz-ipucu], [data-gz-atla], [data-gz-mesaj], [data-gz-teslim], [data-gz-buyut], [data-gz-ac], [data-gz-eip]");
  if (!b) return;
  const g = gzKayit();
  if (b.hasAttribute("data-gz-eip")) {
    const r = b.parentNode.querySelector(".gz-eip-metin");
    if (r) { r.hidden = !r.hidden; b.setAttribute("aria-expanded", String(!r.hidden)); }
    return;
  }
  if (b.hasAttribute("data-gz-ac")) {
    const r = b.parentNode.querySelector(".gz-ac-resim");
    if (r) { r.hidden = !r.hidden; b.setAttribute("aria-expanded", String(!r.hidden)); }
    return;
  }
  if (b.dataset.gzTeslim) {
    const id = b.dataset.gzTeslim;
    if (g.teslim[id]) return;
    g.teslim[id] = Date.now();
    durumYaz();
    gzMesajAl(gzMesajTetik(id, "teslim"), () => gzIlerle(id));
  } else if (b.hasAttribute("data-gz-buyut")) {
    const img = b.querySelector("img");
    if (img && img.src) fotoGoster(img.src, b.getAttribute("data-gz-buyut"), true);
  } else if (b.dataset.gzIpucu) {
    const id = b.dataset.gzIpucu, l = ((id === "final" ? VERI.final_gorev : gzCevapNesne(id)) || {}).ipuclari || [];
    g.ipucu[id] = Math.min((g.ipucu[id] || 0) + 1, l.length);
    durumYaz();
    yerindeCiz();
    const son = document.querySelector("#aktifKart .gz-ipucu p:last-of-type");
    if (son) son.scrollIntoView({ behavior: "smooth", block: "center" });
  } else if (b.dataset.gzAtla) {
    const [id, eid] = b.dataset.gzAtla.split(":");
    g.atla[id + ":" + eid] = Date.now();
    durumYaz();
    gzMesajAl(gzMesajTetik(id, "esya:" + eid), () => gzIlerle(id));
  } else if (b.dataset.gzMesaj) {
    const m = gzMesajBul(b.dataset.gzMesaj);
    if (m) gzMesajGoster(m, false);
  }
});

// ---------- Sayaç (süresiz): durak sayısı ve geçen süre ----------
function gzTik(r, d, simdi) {
  const sayac = $("ustSayac"), faz = $("ustFaz");
  sayac.className = "";
  if (d.faz === "bitti") {
    faz.textContent = t("fazBitti");
    sayac.textContent = "🗝️";
    $("ustToplam").textContent = sureYaz(d.toplam);
    return;
  }
  $("ustToplam").textContent = sureYaz(simdi - durum.baslangic);
  faz.textContent = d.faz === "final" ? VERI.etkinlik.oda_ust || "" : t("gzDurak");
  sayac.textContent = d.faz === "final" ? VERI.etkinlik.oda || "🗝️" : d.i + 1 + " / " + r.length;
  const km = $("kartMesafe");
  if (km) {
    const hedef = d.faz === "final" ? bitisNokta() : nokta(d.id);
    km.textContent = hedef && sonKonum && simdi - sonKonum.ts < 120000 ? " · ≈ " + mesafe(sonKonum, hedef) + " m" : "";
  }
}

// ---------- Bitiş ----------
// kapanış sunumu: soruşturma dosyası slayt olarak izlenir, PDF olarak kaydedilir
function gzOzetHTML() {
  const o = VERI.gun_ozeti;
  if (!o) return "";
  const dl = gzDil(), L = (x) => esc((x && x[dl]) || "");
  return '<section class="gz-ozet gz-ozet-kart"><p class="gz-ozet-ust">' + L(o.ust) + "</p><h2>" + L(o.baslik) + '</h2><div class="gz-damga">' + L(o.damga) + "</div><p>" + L(o.kart_not) + "</p>" +
    '<button type="button" class="btn ana" id="gzSunumBtn">▶ ' + L(o.sunum) + '</button><button type="button" class="btn ikincil" id="gzPdfBtn">' + L(o.pdf) + "</button></section>";
}
async function gzSunumAc(mod) {
  const o = VERI.gun_ozeti;
  if (!o || document.querySelector(".gz-deck")) return;
  const r = rota(), dl = gzDil(), L = (x) => esc((x && x[dl]) || ""), buyuk = await gzIdbHepsi();
  const tarih = new Date(durum.final || durum.baslangic || Date.now()).toLocaleDateString(dl === "ru" ? "ru-RU" : "tr-TR", { day: "numeric", month: "long", year: "numeric" });
  const alinan = r.filter(artefaktVar).length, sy = o.sayi[dl];
  const res = (id, c) => '<img class="' + (c || "") + '" alt="" ' + gzKaynak(gzYol("medya/m/" + id + ".bin")) + ">";
  const S = [];
  S.push('<div class="gz-sl sl-kapak">' + res("h1", "sl-bg") + '<div class="sl-ic"><p class="sl-ust">' + L(o.ust) + "</p><h3>" + L(o.kapak) + "</h3><h2>" + L(o.baslik) + '</h2><div class="gz-damga">' + L(o.damga) + "</div><p class=\"sl-alt\">" + L(o.alt) + "</p><p class=\"sl-kim\">" + L(o.dedektif) + ": <b>" + esc(durum.ad || "") + "</b> · " + esc(tarih) + "</p></div></div>");
  S.push('<div class="gz-sl sl-ozet">' + res("h8", "sl-bg") + '<div class="sl-ic"><h3>' + L(o.ozet_baslik) + "</h3>" + (o.giris[dl] || []).map((x) => "<p>" + esc(x) + "</p>").join("") +
    '<div class="sl-sayi"><div><b>' + r.length + "</b><small>" + esc(sy[0]) + "</small></div><div><b>" + alinan + "</b><small>" + esc(sy[1]) + "</small></div><div><b>" + sureYaz(durum.final - durum.baslangic) + "</b><small>" + esc(sy[2]) + "</small></div></div></div></div>");
  r.forEach((id, i) => {
    const f = gzDurakFotolari(id).slice(0, 3), t0 = o.istasyon[id];
    const pol = f.length ? f.map((k, n) => '<figure class="sl-pol p' + n + '"><img alt="" src="' + (buyuk[k] || kucukler[k]) + '"></figure>').join("") :
      '<figure class="sl-pol p0 arsiv">' + res(o.yedek[id] || "h3") + "</figure>";
    S.push('<div class="gz-sl sl-bolum"><div class="sl-fotolar n' + Math.max(1, f.length) + '">' + pol + '</div><div class="sl-metin"><p class="sl-no">' + L(o.bolum) + " " + (i + 1) + " / " + r.length + "</p><h3>" + esc(noktaAdi(id)) + "</h3>" + (t0 ? "<p>" + L(t0) + "</p>" : "") + "</div></div>");
  });
  S.push('<div class="gz-sl sl-delil"><div class="sl-ic"><h3>' + L(o.delil) + '</h3><div class="sl-delil">' + r.filter(artefaktVar).map((id) => { const n = VERI.istasyonlar[id]; return "<span>" + (n.artefakt_gorsel ? artResim(n.artefakt_gorsel, "", "") : "") + "<small>" + esc(TL(n.artefakt)) + "</small></span>"; }).join("") + "</div></div></div>");
  S.push('<div class="gz-sl sl-basin"><div class="sl-ic"><h3>' + L(o.basin) + '</h3><div class="sl-gaz">' + o.gazete.map((g, n) => '<figure class="g' + n + '">' + res(g[0]) + "<figcaption>" + esc(g[1][dl]) + "</figcaption></figure>").join("") + "</div></div></div>");
  S.push('<div class="gz-sl sl-gelecek"><div class="sl-ic"><h3>' + L(o.gelecek) + '</h3><div class="sl-kol">' + o.dosya_fotolar.map((id, n) => '<figure class="k' + (n % 4) + '">' + res(id) + "</figure>").join("") + "</div></div></div>");
  S.push('<div class="gz-sl sl-son">' + res("h12", "sl-bg") + '<div class="sl-ic"><h3>' + L(o.karar) + "</h3>" + (o.karar_metin[dl] || []).map((x) => '<p class="sl-alinti">“' + esc(x) + "”</p>").join("") + '<div class="gz-damga">' + L(o.damga) + '</div><p class="sl-alt">' + L(o.sonsoz) + '</p><p class="sl-imza">' + L(o.imza) + "</p></div></div>");
  const d = document.createElement("div");
  d.className = "gz-deck" + (mod === "pdf" ? " yazdir" : "");
  d.innerHTML = '<div class="gz-deck-sahne">' + S.join("") + '</div><div class="gz-deck-bar"><button type="button" id="dkOnce" aria-label="‹">‹</button><span id="dkSay"></span><button type="button" id="dkSonra" aria-label="›">›</button><button type="button" id="dkOto">' + L(o.oto) + '</button>' + (mod === "pdf" ? '<button type="button" id="dkYaz">PDF</button>' : "") + '<button type="button" id="dkKapat">' + L(o.kapat) + "</button></div>";
  document.body.appendChild(d);
  const sl = [...d.querySelectorAll(".gz-sl")]; let k = 0, oto = null;
  const goster = () => { sl.forEach((x, n) => x.classList.toggle("on", n === k)); $("dkSay").textContent = (k + 1) + " / " + sl.length; };
  const git = (n) => { k = Math.max(0, Math.min(sl.length - 1, n)); goster(); };
  const kapat = () => { clearInterval(oto); d.remove(); document.body.classList.remove("gz-deck-acik"); };
  document.body.classList.add("gz-deck-acik");
  goster();
  $("dkOnce").onclick = () => git(k - 1); $("dkSonra").onclick = () => git(k + 1); $("dkKapat").onclick = kapat;
  $("dkOto").onclick = () => { if (oto) { clearInterval(oto); oto = null; $("dkOto").classList.remove("acik"); } else { $("dkOto").classList.add("acik"); oto = setInterval(() => { if (k >= sl.length - 1) { clearInterval(oto); oto = null; $("dkOto").classList.remove("acik"); } else git(k + 1); }, 6500); } };
  d.querySelector(".gz-deck-sahne").addEventListener("click", (e) => { const r2 = e.currentTarget.getBoundingClientRect(); git(e.clientX < r2.left + r2.width * 0.3 ? k - 1 : k + 1); });
  document.addEventListener("keydown", function ok(e) { if (!document.body.contains(d)) { document.removeEventListener("keydown", ok); return; } if (e.key === "ArrowRight" || e.key === " ") git(k + 1); else if (e.key === "ArrowLeft") git(k - 1); else if (e.key === "Escape") kapat(); });
  let x0 = null; d.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  d.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) git(dx < 0 ? k + 1 : k - 1); });
  const hazir = () => Promise.all([...d.querySelectorAll("img")].map((im) => (im.complete && im.naturalWidth) ? 1 : new Promise((ok) => { im.addEventListener("load", ok); im.addEventListener("error", ok); setTimeout(ok, 8000); })));
  if (mod === "pdf") $("dkYaz").onclick = async () => { await hazir(); window.print(); };
  if (mod === "pdf") { await hazir(); window.print(); }
  return d;
}
function gzBitisCiz() {
  const s = $("bitis"), r = rota(), fe = VERI.final_ekran || {};
  const alinan = r.filter(artefaktVar).length;
  let h = '<div class="final-hero gz-final-hero"><div class="dil" id="dilKutu"></div>' + gzMuhurSVG("buyuk") +
    '<p class="hero-ust">' + esc(fe.imza || "") + '</p><h1 class="hero-baslik">' + esc(t("lanetKalkti")) + "</h1>" +
    '<p class="gz-chapter">' + esc(fe.alt || "") + "</p>" + (fe[gzDil()] || []).map((x) => '<p class="gz-fh-satir">' + esc(x) + "</p>").join("") +
    '<div class="ozet-koyu"><div><small>' + esc(t("toplamSure")) + "</small><b>" + sureYaz(durum.final - durum.baslangic) + "</b></div>" +
    "<div><small>" + esc(t("artefaktlar")) + "</small><b>" + alinan + "/" + r.length + "</b></div></div></div>";
  const kayit = VERI.final_gorev ? gzYol(fe.video) : "";
  if (kayit) h += '<figure class="gz-video"><video controls playsinline preload="metadata" ' + gzKaynak(kayit) + "></video><figcaption>" + esc(t("gzKayit")) + "</figcaption></figure>";
  const gzt = VERI.gazete;
  if (gzt && (gzt.sayfalar || []).length && window.Gazete) h += '<div class="gz-arsiv"><p class="gz-arsiv-ust">📰 ' + esc(TL(gzt.kart_baslik)) + "</p><p>" + esc(TL(gzt.kart_alt)) + '</p><button type="button" class="btn ana" id="gzGazeteBtn">' + esc(TL(gzt.dugme)) + "</button></div>";
  h += tesekkurHTML(durum.takim, durum.ad);
  const dv = VERI.davet;
  if (dv) h += '<div class="gz-arsiv gz-davet"><p class="gz-arsiv-ust">🍷 ' + esc(TL(dv.baslik)) + "</p>" +
    (dv.gorsel ? '<figure class="gz-davet-resim"><img alt="" ' + gzKaynak(gzYol(dv.gorsel)) + "></figure>" : "") + "<p><b>" + esc(TL(dv.ad)) + "</b></p>" +
    TL(dv.metin).map((x) => "<p>" + esc(x) + "</p>").join("") +
    '<a class="btn harita" target="_blank" rel="noopener" href="' + haritaLink(dv.lat, dv.lng) + '">' + etiketli("konum", t("konumaGit")) + "</a></div>";
  h += gzOzetHTML();
  h += koleksiyonHTML(true);
  const fot = gzTumFotolar();
  if (fot.length) {
    h += '<h2 class="bolum-baslik">' + esc(t("fotolarimiz")) + '</h2><div class="kolaj">' + fot.map((k) => '<img data-foto="' + esc(k) + '" src="' + kucukler[k] + '" alt="">').join("") + "</div>" +
      '<button type="button" class="btn ana" id="gzFotoBtn">' + etiketli("indir", t("gzFotoKaydet")) + '</button><p class="soluk gz-ortala">' + esc(t("gzFotoKaydetAlt")) + "</p>";
  }
  h += '<button type="button" class="btn ikincil" id="kartBtn">' + etiketli("paylas", t("kartKaydet")) + "</button>";
  h += gzGelenKutusu();
  h += '<button type="button" class="btn ikincil kucuk gz-sifirla" id="degistirBtn">' + esc(t("degistir")) + "</button>" + markaAlt();
  s.innerHTML = h;
  dilDugmeleri($("dilKutu"), yenidenCiz);
  fotoBagla(s);
  $("kartBtn").onclick = hatiraKarti;
  if ($("gzFotoBtn")) $("gzFotoBtn").onclick = gzFotoKaydet;
  if ($("gzGazeteBtn")) $("gzGazeteBtn").onclick = gzGazeteAc;
  if ($("gzSunumBtn")) $("gzSunumBtn").onclick = () => gzSunumAc("sun");
  if ($("gzPdfBtn")) $("gzPdfBtn").onclick = () => gzSunumAc("pdf");
  $("degistirBtn").onclick = takimDegistir;
  const g = gzKayit();
  if (!g.ekran) { g.ekran = Date.now(); durumYaz(); if (!VERI.final_gorev) gzEkranaBak(); }
}
// gazete sunumu (gazete.js): son gazetede, varsa oyuncunun oyundaki fotoğrafı da çıkar (veri: gazete.foto_kaynak = [durak, eşya])
function gzGazeteAc() {
  const g = VERI.gazete;
  if (!g || !window.Gazete || document.querySelector(".gzt-kok")) return;
  const [durak, esya] = g.foto_kaynak || [], son = durak ? gzSonFotolar(durak) : {}, k = son[esya] ? "b_" + durak + "_" + son[esya] : "";
  document.body.classList.add("gz-kilit");
  Gazete.ac({
    veri: g, dil: gzDil(), kapatilabilir: true, foto: (k && kucukler[k]) || "",
    medya: (y) => kilitMedya(y, "image/webp"),
    bitti: () => document.body.classList.remove("gz-kilit"),
  });
}
function gzEkranaBak() {
  const k = document.createElement("div");
  k.className = "gz-kat gz-ekran-kat";
  k.setAttribute("role", "dialog");
  k.setAttribute("aria-modal", "true");
  k.innerHTML = '<div class="gz-kat-ic gz-ekran">' + gzMuhurSVG("buyuk") + '<p class="gz-ekran-baslik">' + esc(t("gzEkranaBak")) + "</p><p>" + esc(t("gzEkranaBakAlt")) + "</p>" +
    '<button type="button" class="btn ikincil">' + esc(t("gzMesajKapat")) + "</button></div>";
  document.body.appendChild(k);
  document.body.classList.add("gz-kilit");
  k.querySelector("button").onclick = () => { k.classList.add("kapaniyor"); setTimeout(() => { k.remove(); document.body.classList.remove("gz-kilit"); }, 220); };
  if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
}

// ---------- Büyük fotoğraflar (IndexedDB; site sürümünde sunucu yok) ----------
const AG_IDB = "gz_fotolar";
function gzIdb() {
  return new Promise((ok, hata) => {
    if (!window.indexedDB) { hata(new Error("idb yok")); return; }
    const r = indexedDB.open(AG_IDB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("f");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => hata(r.error);
  });
}
async function gzIdbIs(mod, is) {
  const db = await gzIdb();
  return new Promise((ok, hata) => {
    const tx = db.transaction("f", mod), st = tx.objectStore("f");
    let sonuc;
    is(st, (x) => (sonuc = x));
    tx.oncomplete = () => { db.close(); ok(sonuc); };
    tx.onerror = () => { db.close(); hata(tx.error); };
  });
}
function gzIdbKoy(k, v) { gzIdbIs("readwrite", (st) => st.put(v, k)).catch(() => {}); }
function gzIdbSil() { gzIdbIs("readwrite", (st) => st.clear()).catch(() => {}); }
async function gzIdbHepsi() {
  try {
    return await gzIdbIs("readonly", (st, koy) => {
      const o = {};
      const c = st.openCursor();
      c.onsuccess = () => { const x = c.result; if (x) { o[x.key] = x.value; x.continue(); } else koy(o); };
    }) || {};
  } catch (e) { return {}; }
}
function gzSifirla() { gzIdbSil(); }
function gzBlob(src) {
  const [bas, veri] = src.split(",");
  const tip = (/data:([^;]+)/.exec(bas) || [])[1] || "image/jpeg", b = atob(veri), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new Blob([u], { type: tip });
}
async function gzFotoKaydet() {
  const keys = gzTumFotolar();
  if (!keys.length) { alert(t("gzFotoYok")); return; }
  const btn = $("gzFotoBtn");
  if (btn) btn.disabled = true;
  try {
    const buyuk = await gzIdbHepsi();
    const dosyalar = keys.map((k, i) => {
      const m = /^b_(.+)_(\d+)$/.exec(k) || [], ad = String(i + 1).padStart(2, "0") + "-" + (m[1] || "foto") + "-" + (((durum.bonus || {})[m[1]] || {})[m[2]] || "") + ".jpg";
      return new File([gzBlob(buyuk[k] || kucukler[k])], ad, { type: "image/jpeg" });
    });
    if (navigator.canShare && navigator.canShare({ files: dosyalar })) {
      try { await navigator.share({ files: dosyalar, title: TL(VERI.etkinlik.ad) }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    for (const f of dosyalar) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(f);
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      await new Promise((ok) => setTimeout(ok, 350));
    }
  } finally { if (btn) btn.disabled = false; }
}

// Başlıktaki süs: 1001'in kemerleri yerine bir kapı (anahtar deliği ve numara: etkinlik.oda)
kemerSVG = function (sinif) {
  return '<svg class="kemer' + (sinif ? " " + sinif : "") + '" viewBox="0 0 200 300" aria-hidden="true" focusable="false">' +
    '<path d="M20 300V70L100 18l80 52v230"/><path d="M36 300V78l64-42 64 42v222"/>' +
    '<rect x="62" y="88" width="76" height="30" rx="3"/><text class="k-yazi" x="100" y="111" text-anchor="middle">' + esc((VERI && VERI.etkinlik && VERI.etkinlik.oda) || "") + "</text>" +
    '<rect x="56" y="140" width="88" height="62" rx="3"/><rect x="56" y="214" width="88" height="62" rx="3"/>' +
    '<circle class="k-dolu" cx="150" cy="208" r="5"/><path class="k-dolu" d="M100 154a8 8 0 0 1 4 15l3 17h-14l3-17a8 8 0 0 1 4-15z"/></svg>';
};
// hatıra kartında (canvas) kemerlerin yerine aynı kapı
function gzKartKapi(x, W) {
  x.save();
  x.translate(W / 2 - 300, 300);
  x.scale(3, 3);
  x.strokeStyle = "rgba(196,157,92,.32)"; x.lineWidth = 0.9;
  ["M20 300V70L100 18l80 52v230", "M36 300V78l64-42 64 42v222", "M62 88h76v30H62z", "M56 140h88v62H56z", "M56 214h88v62H56z"].forEach((d) => x.stroke(new Path2D(d)));
  x.restore();
}
// tema
document.documentElement.dataset.tema = "gizem";
