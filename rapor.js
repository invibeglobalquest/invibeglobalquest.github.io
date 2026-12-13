// Oyun raporu: bir takım için (rapor.html?t=N, takım linki gibi herkese açık) ya da tüm takımlar için
// (yönetici PIN'i): Gevherli'nin teşekkür mektubu, toplam süre, artefaktlar, puan, hatıra fotoğrafları ve
// rota saatleri. Her takım bir A4 sayfası; «PDF kaydet / yazdır» ile tek dosya olarak saklanır.
"use strict";
GUVEN.anahtar = "kv_oturum_y";

const Q = new URLSearchParams(location.search);
const TEK = (Q.get("t") || "").trim();
let TAKIMLAR = {}, KUCUK = {}, YONETIM = {};
let yuklendi = false;

function kayit(n) { return TAKIMLAR[n] || {}; }
function rotaN(n) { return rotaAl(n, TAKIMLAR[n]); }
function yon(n, k) { return ((YONETIM[n] || {})[k]) || {}; }
function artVar(n, id) {
  const y = yon(n, id);
  if (typeof y.artefakt === "boolean") return y.artefakt;
  return !!(((kayit(n).adimlar || {})[id]) || {}).artefakt;
}
function bonusIdler() { return Object.keys(VERI.yol_gorevleri).filter((b) => VERI.yol_gorevleri[b].artefakt_var); }
function artYol(n) { return kayit(n).baslangic ? rotaN(n).filter((id) => artVar(n, id)).length : 0; }
function artBonus(n) { return kayit(n).baslangic ? bonusIdler().filter((b) => yon(n, b).artefakt === true).length : 0; }
function artSay(n) { return artYol(n) + artBonus(n); }
// telefondaki gibi rota artefaktları «8/10», yol görevi artefaktı varsa «+1»
function artYaz(o) { return o.artYol + "/" + o.r.length + (o.artBonus ? " +" + o.artBonus : ""); }
function puan(n) { let p = 0; const y = YONETIM[n] || {}; for (const k in y) p += +((y[k] || {}).puan || 0); return p; }
function ozet(n) {
  const k = kayit(n), r = rotaN(n), d = durumHesapla(k, r);
  return { n, k, r, d, art: artSay(n), artYol: artYol(n), artBonus: artBonus(n), puan: puan(n), sure: d.faz === "bitti" ? d.toplam : null };
}
// yönetici panelindeki sıralamayla aynı: artefakt, puan, süre
function sirali() {
  return takimNolari().map(ozet).sort((a, b) => b.art - a.art || b.puan - a.puan || (a.sure ?? Infinity) - (b.sure ?? Infinity) || b.d.tamam - a.d.tamam || a.n - b.n);
}
function tarih(ts) {
  return ts ? new Date(ts).toLocaleDateString(DIL === "tr" ? "tr-TR" : "ru-RU", { day: "numeric", month: "long", year: "numeric" }) : "";
}
function rozet(n) { return '<span class="t-rozet" style="' + renkStil(n) + '">' + esc(n) + "</span>"; }
// rozette numara var: yanında «Sarı takım · ad»
function takimAdi(n) { return esc(takimRenkTamAd(n, kayit(n).ad)); }

// Hatıra fotoğrafları: rota sırasıyla ödül fotoğrafları (eski kayıtlarda varış fotoğrafı), sonra yol görevleri
function fotolar(n) {
  const kc = KUCUK[n] || {}, L = [];
  rotaN(n).forEach((id) => {
    const key = kc[id + "_tamam"] ? id + "_tamam" : kc[id] ? id : null;
    if (key) L.push({ key, src: kc[key], et: noktaAdi(id) });
    // noktanın eşya fotoğrafları (Kaderle Pazarlık: alınan her eşya)
    const es = (kayit(n).bonus || {})[id] || {};
    if ((VERI.istasyonlar[id] || {}).esyalar) Object.keys(es).sort().forEach((ts) => {
      const k2 = "b_" + id + "_" + ts;
      if (kc[k2]) L.push({ key: k2, src: kc[k2], et: bonusEtiket(id, es[ts]) });
    });
  });
  const bonus = kayit(n).bonus || {};
  for (const bid in VERI.yol_gorevleri) {
    Object.keys(bonus[bid] || {}).sort().forEach((ts) => {
      const key = "b_" + bid + "_" + ts;
      if (kc[key]) L.push({ key, src: kc[key], et: bonusEtiket(bid, bonus[bid][ts]) });
    });
  }
  return L;
}

function ustBilgi(ts) {
  return '<header class="r-ust">' + musteriLogo() + '<img src="medya/logo-kucuk.png" alt="Invibe Global" width="64" height="60">' +
    "<div><b>" + esc(TL(VERI.etkinlik.ad)) + "</b><small>" + esc([tarih(ts), DIL === "tr" ? "İstanbul · Sultanahmet" : "Стамбул · Султанахмет"].filter(Boolean).join(" · ")) + "</small></div></header>";
}
function altBilgi() {
  return '<footer class="r-alt"><span>' + esc(t("organizator")) + '</span><img src="medya/logo-mini.webp" alt="Invibe Global" width="40" height="38"><span>Invibe Global</span></footer>';
}

function takimSayfasi(n) {
  const o = ozet(n), k = o.k;
  if (!k.baslangic) return '<article class="r-sayfa" id="takim-' + esc(n) + '">' + ustBilgi() + '<p class="r-durum">' + rozet(n) + " " + takimAdi(n) + "<br>" + esc(t("raporYok")) + "</p></article>";
  const bitti = o.d.faz === "bitti";
  let h = '<article class="r-sayfa" id="takim-' + esc(n) + '" style="' + renkStil(n) + '">' + ustBilgi(k.baslangic);
  h += '<div class="r-hero"><p class="hero-ust">' + esc(bitti ? t("bitti") : t("raporBaslik")) + "</p><h1>" + esc(bitti ? t("lanetKalkti") : t("raporBaslik")) + "</h1>" +
    '<p class="r-takim">' + rozet(n) + " " + takimAdi(n) + (bitti ? "" : ' <span class="r-uyari">· ' + esc(t("raporBitmedi")) + "</span>") + "</p></div>";
  if (bitti) h += tesekkurHTML(n, k.ad);
  const kutu = (et, de) => "<div><small>" + esc(et) + "</small><b>" + esc(de) + "</b></div>";
  h += '<div class="r-ozet">' + kutu(t("toplamSure"), o.sure != null ? sureYaz(o.sure) : "—") + kutu(t("raporBaslangic"), saat(k.baslangic)) + kutu(t("raporBitis"), saat(k.final)) +
    kutu(t("raporNokta"), o.d.tamam + "/" + o.r.length) + kutu(t("artefaktlar"), artYaz(o)) + kutu(t("puan"), elmasYaz(o.puan)) + "</div>";
  const F = fotolar(n);
  if (F.length) {
    // fotoğraf çoğaldıkça ızgara sıklaşır: sayfa tek A4'e sığsın (24'ten çoksa baskıda satırda 10 fotoğraf; hepsi basılır)
    const sik = F.length > 24 ? " sik sik8 cok" : F.length > 14 ? " sik sik8" : F.length > 12 ? " sik sik7" : F.length > 10 ? " sik" : "";
    h += '<h2 class="r-bolum">' + esc(t("raporFotolar")) + '</h2><div class="r-fotolar' + sik + '">' +
      F.map((f) => '<figure><button type="button" class="r-foto" data-takim="' + esc(n) + '" data-key="' + esc(f.key) + '" data-et="' + esc(f.et) + '" aria-label="' + esc(f.et) + '"><img src="' + f.src + '" alt="" decoding="async"></button><figcaption>' + esc(f.et) + "</figcaption></figure>").join("") + "</div>";
  }
  const ad = k.adimlar || {};
  // noktaya dakika: yol dahil (önceki noktanın bitişinden bu noktanın bitişine), istasyon sayfasıyla aynı
  const AD = Object.fromEntries(RP.adimlar(n).map((x) => [x.id, x]));
  h += '<h2 class="r-bolum">' + esc(t("raporRota")) + " <small>" + esc(t("raporVaris") + " / " + t("raporTamam") + " / " + RP.rt("rotaDk")) + '</small></h2><ol class="r-rota">' + o.r.map((id) => {
    const a = ad[id] || {}, x = AD[id] || {}, g = x.topMs != null ? RP.dk(x.topMs) : null;
    return "<li" + (a.bitis ? ' class="tamam"' : "") + '><span class="ad">' + esc(noktaAdi(id)) + "</span>" +
      '<span class="sa" title="' + esc(t("raporVaris")) + '">' + saat(a.varis) + '</span><span class="sa" title="' + esc(t("raporTamam")) + '">' + saat(a.bitis) + "</span>" +
      '<span class="dk' + (x.gec ? " gec" : "") + '" title="' + esc(RP.rt("rotaDk")) + '">' + (g != null ? g + "\u00a0" + esc(t("dk")) : "") + "</span>" +
      '<span class="yz">' + (artVar(n, id) ? "★" : "") + "</span></li>";
  }).join("") + "</ol>";
  return h + altBilgi() + "</article>";
}

function ozetSayfasi() {
  const S = sirali(), basla = S.filter((s) => s.k.baslangic);
  const ilk = Math.min(...basla.map((s) => s.k.baslangic));
  const bitenler = S.filter((s) => s.d.faz === "bitti").length;
  let fotoTop = 0;
  takimNolari().forEach((n) => (fotoTop += fotolar(n).length));
  let h = '<article class="r-sayfa r-kapak">' + ustBilgi(isFinite(ilk) ? ilk : 0) +
    '<div class="r-hero"><p class="hero-ust">' + esc(t("raporTum")) + "</p><h1>" + esc(t("raporOzet")) + "</h1></div>" +
    '<div class="r-ozet">' + ["raporTakimlar", "raporBiten", "raporFotoSay"].map((x, i) => "<div><small>" + esc(t(x)) + "</small><b>" + [basla.length + "/" + S.length, bitenler + "/" + S.length, fotoTop][i] + "</b></div>").join("") + "</div>" +
    '<table class="r-tablo"><thead><tr><th>' + esc(t("sira")) + "</th><th>" + esc(t("takim")) + "</th><th>" + esc(t("artefaktlar")) + "</th><th>" + esc(t("puan")) + "</th><th>" + esc(t("raporNokta")) + "</th><th>" + esc(t("toplamSure")) + "</th></tr></thead><tbody>";
  S.forEach((s, i) => {
    h += "<tr><td>" + (i + 1) + '</td><td><a href="#takim-' + esc(s.n) + '">' + rozet(s.n) + " " + takimAdi(s.n) + "</a></td><td>" + artYaz(s) + "</td><td>" + elmasYaz(s.puan) + "</td><td>" + s.d.tamam + "/" + s.r.length +
      "</td><td>" + (s.sure != null ? sureYaz(s.sure) : s.k.baslangic ? esc(t("raporBitmedi")) : "—") + "</td></tr>";
  });
  return h + "</tbody></table>" + altBilgi() + "</article>";
}

// Tüm takımlar raporunun 2. sayfası: istasyon istatistikleri + takım × nokta süre tablosu (dakika)
function istasyonSayfasi() {
  const I = RP.istasyonlar(), nolar = takimNolari().filter((n) => kayit(n).baslangic);
  if (!nolar.length) return "";
  const ilk = Math.min(...nolar.map((n) => kayit(n).baslangic));
  const dkY = (ms) => (ms == null ? "—" : RP.dk(ms) + "\u00a0" + t("dk"));
  let h = '<article class="r-sayfa r-istasyon">' + ustBilgi(ilk) + '<h2 class="r-bolum">' + esc(RP.rt("istasyonlar")) + '</h2><p class="r-not">' + esc(RP.rt("istAcik", { dk: noktaDk() })) + "</p>" +
    '<div class="r-kaydir"><table class="r-tablo r-ist"><thead><tr><th>' + esc(RP.rt("nokta")) + "</th><th>" + esc(RP.rt("bitti")) + "</th><th>" + esc(RP.rt("ort")) + "</th><th>" + esc(RP.rt("enHizli")) +
    "</th><th>" + esc(RP.rt("enYavas")) + "</th><th>★</th><th>" + esc(t("puan")) + "</th><th>" + esc(RP.rt("foto")) + "</th></tr></thead><tbody>";
  I.forEach((x) => {
    h += "<tr><td>" + esc(noktaAdi(x.id)) + "</td><td>" + x.bitti + "/" + x.takim + "</td><td>" + esc(dkY(x.ort)) + "</td><td>" + (x.enHizli ? rozet(x.enHizli.n) + " " + esc(dkY(x.enHizli.ms)) : "—") +
      "</td><td>" + (x.enYavas ? rozet(x.enYavas.n) + " " + esc(dkY(x.enYavas.ms)) : "—") + "</td><td>" + x.art + "</td><td>" + elmasYaz(x.elmas) + "</td><td>" + x.foto + "</td></tr>";
  });
  h += "</tbody></table></div>";
  h += '<h2 class="r-bolum">' + esc(RP.rt("matris")) + '</h2><p class="r-not">' + esc(RP.rt("matrisAcik", { dk: noktaDk() })) + "</p>" +
    '<div class="r-kaydir"><table class="r-tablo r-matris"><thead><tr><th>' + esc(RP.rt("nokta")) + "</th>" + nolar.map((n) => "<th>" + rozet(n) + "</th>").join("") + "<th>" + esc(RP.rt("ort")) + "</th></tr></thead><tbody>";
  I.forEach((x) => {
    h += "<tr><td>" + esc(noktaAdi(x.id)) + "</td>" + nolar.map((n) => {
      const a = x.hucre[n];
      if (!a || a.topMs == null) return "<td>" + (a && a.varis ? "…" : "") + "</td>";
      return '<td class="' + (a.gec ? "gec" : "") + '">' + RP.dk(a.topMs) + (a.art ? '<i class="yz">★</i>' : "") + (a.elmas ? '<i class="el">◆</i>' : "") + "</td>";
    }).join("") + '<td class="ort">' + (x.ort != null ? RP.dk(x.ort) : "—") + "</td></tr>";
  });
  return h + "</tbody></table></div>" + altBilgi() + "</article>";
}

function ciz() {
  document.documentElement.lang = DIL;
  // dil değişince adres de değişsin: paylaşılan/yazdırılan link seçilen dilde açılır
  try { const u = new URL(location.href); if (u.searchParams.get("dil") !== DIL) { u.searchParams.set("dil", DIL); history.replaceState(null, "", u); } } catch (e) {}
  document.title = t(TEK ? "raporBaslik" : "raporTum") + " · " + TL(VERI.etkinlik.ad);
  $("yazdirBtn").innerHTML = ikon("indir") + "<span>" + esc(t("raporYazdir")) + "</span>";
  $("yazdirBtn").setAttribute("aria-label", t("raporYazdir")); // dar ekranda yazı gizli: ekran okuyucu yine adını okusun
  $("panelLink").textContent = t("raporPanel");
  $("kapiBaslik").textContent = t("raporTum");
  dilDugmeleri($("dilKutu"), ciz);
  if (!yuklendi) return;
  let h;
  if (TEK) h = VERI.rotalar[TEK] ? takimSayfasi(TEK) : '<p class="r-durum">' + esc(t("raporYok")) + "</p>";
  else h = ozetSayfasi() + istasyonSayfasi() + takimNolari().filter((n) => kayit(n).baslangic).map(takimSayfasi).join("");
  $("rapor").innerHTML = h;
  $("yazdirBtn").disabled = !fotolarGeldi;
}

// fotoğrafa dokununca büyük hâli (foto/N/anahtar; yoksa küçük hâli)
const buyukler = new Map();
document.addEventListener("click", async (e) => {
  const b = e.target.closest && e.target.closest(".r-foto");
  if (!b) return;
  const n = b.dataset.takim, key = b.dataset.key, id = n + "/" + key;
  const img = fotoGoster(b.querySelector("img").src, b.dataset.et);
  if (!buyukler.has(id)) { try { buyukler.set(id, (await DB.get("foto/" + id)) || null); } catch (e2) { return; } }
  const src = buyukler.get(id);
  if (src && img && $("lightbox").classList.contains("acik")) img.src = src;
});

// iki adım: önce küçük kayıtlar (takım + puan) → mektup, süre ve rota hemen görünür;
// sonra fotoğraflar (asıl ağırlık) → yerlerine girer. Yazdır düğmesi fotoğraflar gelince açılır.
let fotolarGeldi = false;
async function yukle() {
  $("durumYazi").textContent = t("raporYukleniyor");
  const yol = (k) => k + (TEK ? "/" + TEK : "");
  try {
    const [k, y] = await Promise.all([DB.get(yol("takimlar")), DB.get(yol("yonetim"))]);
    if (TEK) { TAKIMLAR = { [TEK]: k || {} }; YONETIM = { [TEK]: y || {} }; }
    else { TAKIMLAR = k || {}; YONETIM = y || {}; }
  } catch (e) {
    $("durumYazi").textContent = t("raporHata");
    return;
  }
  yuklendi = true;
  ciz();
  // fotoğraflar metinden sonra iner: zayıf bağlantıda önce mektup ve süreler görünür
  const f = await DB.get(yol("kucuk")).then((v) => ({ v }), (e) => ({ e }));
  if (!f.e) KUCUK = TEK ? { [TEK]: f.v || {} } : f.v || {};
  fotolarGeldi = true;
  ciz();
}

(async function () {
  try { await veriYukle(); } catch (e) { document.body.textContent = "data.json yüklenemedi"; return; }
  const q = Q.get("dil");
  dilDegistir(q === "tr" || q === "ru" ? q : "ru");
  $("yazdirBtn").onclick = () => window.print();
  ciz();
  if (TEK && oyunKapali()) { document.body.innerHTML = kapaliKart(); return; }
  if (TEK) { yukle(); return; }
  // tüm takımların raporu yalnız yönetici için
  $("panelLink").classList.remove("gizli");
  if (await yoneticiOturumu()) { yukle(); return; }
  $("rapor").classList.add("gizli");
  $("kapi").classList.remove("gizli");
  $("pinGir").focus();
  pinFormuBagla($("pinForm"), async () => {
    let ok = false;
    try { ok = await yoneticiDogrula($("pinGir").value); } catch (e2) { $("pinHata").textContent = t("girisHata"); return; }
    if (!ok) { $("pinHata").textContent = t("pinHata"); return; }
    $("kapi").classList.add("gizli");
    $("rapor").classList.remove("gizli");
    yukle();
  });
})();
