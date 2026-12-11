// Baskı paketi: data.json + materyal.json'dan A6 kartlar (A4'e 4 kart, kesik çizgilerden kesilir), arkalı önlü.
// 5 paket: 1 · koordinatör (10 takımın her biri için ayrı set: başlangıç kartları, takımın rota sırasıyla 10 nokta + bonuslar,
// noktada verilecek el kartlarıyla), 2 · Mariia (hazırlık, ortak link, başlangıç ve final metni, Gölge oyunları),
// 3 · lider kartları ve oyuncu link kartları, 4 · Okay (koordinatör kartlarının ve Mariia paketinin Türkçesi),
// 5 · amfitiyatro sunucusu (atasözü noktasında bekleyen kişi; RU ve TR).
"use strict";
GUVEN.anahtar = "kv_oturum_y";

let M = null, SITE = "";
const FOTO = { iz: null }; // data.json'daki görev fotoğrafı (eski fotoğraf); sayfada başkası seçilebilir
const E = esc;
// Dil: her paketin kendi dili var (1–3 Rusça, 4 Türkçe). Oyunun kendisi olan Türkçe (tekerlemeler, atasözlerinin aslı,
// baharatçıya söylenecek adlar, simitçi cümlesi) Rusça pakette de kalır.
let PDIL = "ru";
function ik(ru, tr) { return PDIL === "tr" ? tr : ru; }
function L(o) { return o == null ? "" : typeof o === "string" ? o : o[PDIL] != null ? o[PDIL] : o.ru; }
function dilIle(d, f) { const e = PDIL; PDIL = d; try { return f(); } finally { PDIL = e; } }
// Yazılı kartlar dikey A6; fotoğraflı/geniş kartlar yatay A6 (hücrede 90° döner, kesilince yatay kart olur; alt şerit kartla birlikte döner)
function a6(h, yatay) { return { h: h, yatay: !!yatay }; }
// alt şerit: kartın alt kenarında (çerçeve çizgisinin üstünde) hangi takıma/pakete ve noktaya ait olduğu ve sayfa no («… · 2/5»);
// takım setinde takımın renginde
function altSerit(k) {
  if (!k.alt) return "";
  return '<div class="a6-not' + (k.renk ? " renkli" : "") + '"' + (k.renk ? ' style="--renk:' + k.renk.hex + ";--renk-yazi:" + k.renk.yazi + '"' : "") + ">" + E(k.alt) + "</div>";
}
function hucre(k) {
  if (!k) return '<div class="a6"></div>';
  const nt = altSerit(k);
  return '<div class="a6' + (k.yatay ? " yatay" : "") + '"><div class="a6-ic">' + k.h + (k.yatay ? nt : "") + "</div>" + (k.yatay ? "" : nt) + "</div>";
}
function a6Sayfa(kartlar, yuz) { return '<section class="sayfa a6-sayfa ' + yuz + '">' + [0, 1, 2, 3].map((j) => hucre(kartlar[j])).join("") + "</section>"; }

// ---------- Arkalı önlü dizim ----------
// grup: { etiket, renk, birimler: [[a6, …], …] }. Grubun sayfaları 1..n numaralanır (alt şerit: «etiket · 2/5»).
// Birim birlikte kalan sayfalardır (istasyon kartı, bir el kartı…): sayfaları ikişer ikişer aynı kartın önü ve arkası olur
// (1 önde, 2 arkasında; 3 önde, 4 arkasında); tek kalanın arkası boş. Takıma verilen ya da gösterilen her el kartı kendi
// biriminde: arkasına koordinatör içeriği (cevaplar) gelmez; bir noktanın kartı sonrakiyle aynı kâğıda düşmez.
function fizikselKartlar(gruplar) {
  const fiz = [];
  gruplar.forEach((g) => {
    const n = g.birimler.reduce((t, b) => t + b.length, 0);
    let i = 0;
    g.birimler.forEach((b) => {
      const s = b.map((k) => Object.assign({}, k, { alt: g.etiket + (n > 1 ? " · " + (++i) + "/" + n : ""), renk: g.renk || null }));
      for (let j = 0; j < s.length; j += 2) fiz.push([s[j], s[j + 1] || null]);
    });
  });
  return fiz;
}
// Her A4 iki sayfa: ön yüz (sol üst, sağ üst, sol alt, sağ alt) ve hemen ardından arka yüz. Dikey A4 çift taraflı basılıp
// uzun kenardan çevrilince (yazıcının varsayılanı) sol üst hücrenin arkası arka sayfanın sağ üstüne düşer: arka sayfada
// sütunlar yer değiştirir. Kesip üst üste koyunca sıra: 1. kâğıdın sol üst, sağ üst, sol alt, sağ alt kartı, sonra 2. kâğıt…
const ARKA_SIRA = [1, 0, 3, 2];
function ciftYuz(gruplar) {
  const s = [];
  parcala(fizikselKartlar(gruplar), 4).forEach((p) => {
    s.push(a6Sayfa(p.map((f) => f[0]), "on"));
    s.push(a6Sayfa(ARKA_SIRA.map((j) => (p[j] ? p[j][1] : null)), "arka"));
  });
  return s;
}
function grup(etiket, renk, birimler) { return { etiket: etiket, renk: renk, birimler: birimler.filter((b) => b && b.length) }; }
// Uzun içerik A6'ya sığdığı kadar bölünür: ölçüm gizli bir hücrede yapılır
let OLCER = null;
function olcer() {
  if (!OLCER) { OLCER = document.createElement("div"); OLCER.className = "olcer"; OLCER.setAttribute("aria-hidden", "true"); document.body.appendChild(OLCER); }
  return OLCER;
}
function sigarMi(h) {
  olcer().innerHTML = '<section class="sayfa a6-sayfa"><div class="a6"><div class="a6-ic">' + h + "</div></div></section>";
  const k = OLCER.querySelector(".a6-ic").firstElementChild;
  return k.scrollHeight <= k.clientHeight + 1;
}
// bas(i, n): i. kartın başlığı; bloklar sırayla doldurulur, sığmayan blok yeni karta geçer
function akis(bas, bloklar, sinif) {
  const kart = (i, n, b) => '<div class="cerceve akis ' + (sinif || "") + '">' + bas(i, n) + b.join("") + "</div>";
  const gruplar = [];
  let g = [];
  bloklar.filter(Boolean).forEach((b) => {
    if (g.length && !sigarMi(kart(gruplar.length + 1, 9, g.concat(b)))) { gruplar.push(g); g = [b]; } else g.push(b);
  });
  if (g.length) gruplar.push(g);
  return gruplar.map((b, i) => a6(kart(i + 1, gruplar.length, b)));
}
function sira(i, n) { return n > 1 ? " · " + i + "/" + n : ""; }

function qr(metin) {
  if (typeof qrcode !== "function") return "";
  const q = qrcode(0, "M");
  q.addData(metin);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}
function parcala(dizi, n) {
  const c = [];
  for (let i = 0; i < dizi.length; i += n) c.push(dizi.slice(i, i + n));
  return c;
}
function istIdleri() { return Object.keys(VERI.istasyonlar); }
function bonusIdleri() { return Object.keys(VERI.yol_gorevleri); }
function ist(id) { return VERI.istasyonlar[id]; }
// kart numarası: noktalar 1–10 (rota tablosu ve takım listesiyle aynı), bonuslar 11–13
function kartNo(id) { const i = istIdleri().indexOf(id); return i >= 0 ? i + 1 : istIdleri().length + bonusIdleri().indexOf(id) + 1; }
function bonusMu(id) { return !VERI.istasyonlar[id]; }
function oge(id) { return VERI.istasyonlar[id] || VERI.yol_gorevleri[id]; }
function dk(m) { return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); }
// i. noktaya beklenen varış (başlangıçtan dakika)
function beklenen(i) { return i * noktaDk(); }
function li(a) { return a.map((x) => "<li>" + E(x) + "</li>").join(""); }
function fotoAlan(tur) {
  const src = FOTO[tur];
  return '<div class="foto-alan foto-' + tur + '">' + (src ? '<img src="' + src + '" alt="">' :
    "<div>" + ik("Фото", "Fotoğraf") + "<br><small>" + ik("(вклейте сюда распечатанную фотографию)", "(baski.html sayfasında seçin ya da basılı fotoğrafı buraya yapıştırın)") + "</small></div>") + "</div>";
}

// ---------- Kart başlıkları ----------
// numara rozeti (nokta / bonus)
function noRozet(id) {
  const b = bonusMu(id);
  return '<div class="ik-no' + (b ? " bonus" : "") + '"><small>' + (b ? ik("бонус", "bonus") : ik("точка", "nokta")) + "</small>" + kartNo(id) + "</div>";
}
// istasyon/bonus kartı başlığı: ilk kartta yer, artefakt ve pakette ardından gelen el kartları
function kartUst(id, etiket, i, n, ekler) {
  const s = oge(id);
  return '<div class="ik-ust">' + noRozet(id) + '<div class="ik-bas"><div class="ust-etiket">' + etiket + sira(i, n) + '</div><h1><span class="emo">' + E(s.emoji || "") + "</span> " + E(L(s.baslik)) + "</h1>" +
    (i === 1 && s.yer ? '<div class="yer">' + E(L(s.yer)) + "</div>" : "") + "</div></div>" +
    (i === 1 ? '<div class="ik-art"><span>' + (bonusMu(id) ? ik("Награда", "Ödül") : ik("Артефакт", "Artefakt")) + "</span><b>" + E(L(s.artefakt)) + "</b></div>" + (ekler ? ekListesi(id) : "") : "");
}
// el kartı (noktada takıma verilen / gösterilen / yalnız koordinatörde kalan): üstte ne yapılacağı ve hangi noktaya ait olduğu
const EL_TUR = {
  takim: () => ik("Отдать команде", "Takıma verin"),
  goster: () => ik("Показать команде", "Takıma gösterin"),
  koord: () => ik("Только координатору", "Yalnız koordinatör")
};
function elUst(tur, id, i, n) {
  return '<div class="el-ust ' + tur + '"><span class="el-rozet">' + EL_TUR[tur]() + '</span><span class="el-nokta">' + (bonusMu(id) ? ik("бонус", "bonus") : ik("точка", "nokta")) + " <b>" + kartNo(id) +
    "</b>" + sira(i || 1, n || 1) + "</span></div>";
}

// ---------- Noktada verilen el kartları ----------
// fotoğraf canlandırma: eski fotoğraf (yatay, takıma verilir; görevden sonra artefakt olarak takımda kalır)
function eskifotoKart() {
  return '<div class="cerceve fk">' + elUst("takim", "iz") + "<h2>" + ik("Старинная фотография", "Eski fotoğraf") + "</h2>" + fotoAlan("iz") +
    "<p>" + ik("Найдите это место и повторите снимок точь-в-точь: та же точка, тот же ракурс, 9 человек на тех же местах и в тех же позах. Совпало — лидер загружает снимок как фото с наградой, а эта фотография остаётся у вас как артефакт.",
      "Bu yeri bulun ve fotoğrafı birebir yeniden çekin: aynı nokta, aynı açı, 9 kişi aynı yerlerde ve aynı pozlarda. Tutarsa lider fotoğrafı ödül fotoğrafı olarak yükler; bu fotoğraf artefakt olarak sizde kalır.") + "</p></div>";
}
// çekim noktasının bugünkü hâli: yalnız koordinatör (yeri tanır, takım yanlış yerde ararsa yardım eder)
function izBugunKart() {
  return '<div class="cerceve fk">' + elUst("koord", "iz") + "<h2>" + ik("Точка съёмки сегодня", "Çekim noktası bugün") + "</h2>" +
    '<div class="fk-govde"><div class="foto-alan"><img src="' + E(ist("iz").bugun_gorsel) + '" alt=""></div><div><p>' +
    ik("Так место старинного снимка выглядит сегодня. По нему вы узнаете точку и поможете команде, если она ищет не там.", "Eski fotoğrafın çekildiği yer bugün böyle görünüyor. Noktayı bununla tanır, takım yanlış yerde ararsa yardım edersiniz.") +
    '</p><p class="tr">' + ik("Команде не показывайте: место она находит сама по старинной фотографии.", "Takıma göstermeyin: yeri eski fotoğraftan kendisi bulur.") + "</p></div></div></div>";
}
// simitçi: 12 kelimelik Türkçe cümle, her kelimenin altında okunuşu (kişi başı en fazla bir kelime) — yatay.
// Cümle data.json → istasyonlar.simit.cumle (oyuncu uygulaması da aynı kelimeleri gösterir)
function simitCumle() { return (ist("simit") || {}).cumle || { kelimeler: [], ru: "" }; }
function simitKart() {
  const c = simitCumle();
  return '<div class="cerceve sk">' + elUst("takim", "simit") + "<h2>" + ik("Тайная фраза для продавца симитов", "Simitçi için şifreli cümle") + "</h2>" +
    '<p class="giris">' + ik("Каждый говорит <b>не больше одного слова</b>: распределите слова и скажите фразу продавцу по цепочке, затем купите симиты и вежливо попрощайтесь. 3 попытки; с первой — алмаз.",
      "Herkes <b>en fazla bir kelime</b> söyler: kelimeleri paylaşın, cümleyi simitçiye zincirleme söyleyin, sonra simit alın ve kibarca vedalaşın. 3 deneme; ilkinde elmas.") + "</p>" +
    '<div class="cumle">' + c.kelimeler.map((k, i) => '<div><span class="no">' + (i + 1) + "</span><b>" + E(k[0]) + "</b><small>" + E(k[1]) + "</small></div>").join("") + "</div>" +
    '<p class="tr">' + E(ik(c.ru, c.kelimeler.map((k) => k[0]).join(" "))) + "</p></div>";
}
// tarif tek kaynakta: data.json → istasyonlar.baharat.baharatlar (oyuncu uygulaması da aynı listeyi gösterir)
function baharatlar() { return ((VERI.istasyonlar.baharat || {}).baharatlar) || []; }
function baharatToplam() { return baharatlar().reduce((t, b) => t + b.g, 0); }
function gr() { return ik(" г", " g"); }
// baharat tarifi: Türkçe adlar Rusça kartta da kalır (oyuncular baharatçıya bu adları söyler)
function baharatKart() {
  const tr = PDIL === "tr";
  const satirlar = baharatlar().map((b, i) => "<tr><td>" + (i + 1) + "</td><td><b>" + E(tr ? b.tr : b.ru) + '</b></td><td class="tr">' + E(tr ? b.ru : b.tr) + '</td><td class="g">' + b.g + gr() + '</td><td><span class="kare"></span></td></tr>').join("");
  return '<div class="cerceve">' + elUst("takim", "baharat") + "<h2 class=\"el-bas\">" + ik("Последний рецепт Гевхерли", "Gevherli'nin son tarifi") + "</h2>" +
    '<p class="giris">' + ik("Один участник — одна специя: отмерьте на весах и смешайте. Общий вес — <b>ровно " + baharatToplam() + " граммов</b>: точно — баночка и алмаз, ошибка до 10 г — только баночка.",
      "Bir oyuncu — bir baharat: terazide tartın ve karıştırın. Toplam ağırlık <b>tam " + baharatToplam() + " gram</b>: tam tutarsa kavanoz ve elmas, 10 g'a kadar hata — yalnız kavanoz.") + "</p>" +
    '<table class="liste-tablo sik"><thead><tr><th>№</th><th>' + ik("Специя", "Baharat") + "</th><th>" + ik("По-турецки (для продавца)", "Rusçası") + '</th><th style="text-align:right">' + ik("Вес", "Gram") + "</th><th>✓</th></tr></thead><tbody>" + satirlar +
    '<tr><td></td><td colspan="2"><b>' + ik("Итого", "Toplam") + '</b></td><td class="g">' + baharatToplam() + gr() + "</td><td></td></tr></tbody></table></div>";
}
function alisverisKart() {
  const satirlar = M.alisveris.kalemler.map((k) => '<tr><td><span class="kare"></span></td><td><b>' + E(L(k)) + '</b></td><td class="yaz"></td><td class="yaz"></td></tr>').join("");
  return '<div class="cerceve al">' + elUst("takim", "pazar") + '<h2 class="el-bas">' + ik("Торг с судьбой: список покупок", "Kaderle pazarlık: alışveriş listesi") + "</h2>" +
    '<p class="giris">' + ik("Купите пять предметов-символов. Бюджет команды: <b>" + E(M.alisveris.butce) + "</b>. Торговаться можно и нужно, выходить за бюджет нельзя. Объясните координатору, почему каждый предмет подходит. Быстрее 10 минут — алмаз.",
      "Beş sembol eşya alın. Takımın bütçesi: <b>" + E(M.alisveris.butce) + "</b>. Pazarlık yapılabilir, hatta yapılmalı; bütçe aşılamaz. Her eşyanın neden uygun olduğunu koordinatöre anlatın. 10 dakikadan hızlı — elmas.") + "</p>" +
    '<table class="liste-tablo"><thead><tr><th>✓</th><th>' + ik("Что нужно", "Ne gerekli") + "</th><th>" + ik("Что купили", "Ne aldınız") + "</th><th>" + ik("Цена, TL", "Fiyat, TL") + "</th></tr></thead><tbody>" + satirlar + "</tbody></table>" +
    '<p class="al-toplam">' + ik("Итого потрачено", "Toplam harcanan") + ": ____________ TL</p></div>";
}
// Şifre simgesi: x = [harf, svg dosyası, kaynak genişlik px, kaynak yükseklik px]; simgeler kaynaktaki boy oranlarıyla basılır
function simge(x, mmPx, enFazla) {
  const y = Math.min(x[3] * mmPx, enFazla || 999);
  return '<img src="' + E(x[1]) + '" alt="" style="height:' + y.toFixed(1) + 'mm">';
}
// simge alfabesi data.json → istasyonlar.dikilitas.alfabe (oyuncu uygulaması da aynısını gösterir); cevap kelime materyal.json'da
function sifreAlfabe() { return (ist("dikilitas") || {}).alfabe || []; }
function sifreParca() {
  const harita = {};
  sifreAlfabe().forEach((x) => (harita[x[0]] = x));
  const alfabe = '<div class="alfabe">' + sifreAlfabe().map((x) => '<div><span class="h">' + simge(x, 0.072, 9.6) + '</span><span class="l">' + E(x[0]) + "</span></div>").join("") + "</div>";
  const kelimeler = M.sifre.mesaj.split(/\s+/);
  const kutular = '<div class="kutular">' + kelimeler.map((k) => '<div class="kelime">' + "<span></span>".repeat(Array.from(k).length) + "</div>").join("") + "</div>";
  return { harita, alfabe, kutular, kelimeler };
}
// dikilitaş: şifre (alfabe) kartı takıma verilir
function sifreKart() {
  const { alfabe, kutular } = sifreParca();
  return '<div class="cerceve">' + elUst("takim", "dikilitas") + '<h2 class="el-bas">' + ik("Шифр обелиска", "Dikilitaşın şifresi") + "</h2>" +
    '<p class="giris">' + ik("Последнее слово Гевхерли зашифровано древними символами. Расшифруйте послание обелиска по этому алфавиту, запишите слово на листке и сверните — в финале свёрток кладут в сундук.",
      "Gevherli'nin son sözü eski simgelerle şifrelenmiş. Dikilitaşın mesajını bu alfabeyle çözün, kelimeyi kâğıda yazıp rulo yapın — finalde rulo sandığa konur. (Her simge bir Rus harfidir.)") + "</p>" +
    alfabe + '<div class="ust-etiket">' + ik("Ваш ответ", "Cevabınız") + "</div>" + kutular + "</div>";
}
// dikilitaş: «Послание обелиска» afişi — yatay A6, takıma parmaklığın yanında gösterilir
function sifreAfisi() {
  const { harita, kelimeler } = sifreParca();
  return '<div class="cerceve ob">' + elUst("goster", "dikilitas") + "<h2>" + ik("Послание обелиска", "Dikilitaşın mesajı") + "</h2>" +
    '<div class="ob-kelimeler">' + kelimeler.map((k) => "<div>" + Array.from(k).map((h) => (harita[h] ? simge(harita[h], 0.2) : E(h))).join("") + "</div>").join("") + "</div>" +
    '<p class="tr">' + ik("Покажите у ограды обелиска (не прикрепляйте к памятнику). Расшифровать — по карточке с символами.", "Dikilitaşın parmaklığı yanında gösterin (anıta yapıştırmayın). Simge kartıyla çözülür.") + "</p></div>";
}
// tadım (Palude, Türk kahvaltısı): 12 yemek (Yemek 1–12) fotoğraflı, içindekilerle; koordinatör doğruları işaretler.
// Cevaplar materyal.json → tadim: oyuncu uygulaması (data.json) bilmez; yalnız bu kart ve yönetici paneli.
function tadimMenu() { return M.tadim || []; }
function tadimKart() {
  const m = tadimMenu();
  const bas = (i, n) => elUst("koord", "ziyafet", i, n) + '<div class="td-bas"><h2>' + ik("Дегустация: ответы", "Tadım: cevaplar") + "</h2></div>";
  const satir = (u, i) => '<div class="td-sat"><span class="td-no">' + (i + 1) + "</span>" + (u.foto ? '<img class="td-foto" src="' + E(u.foto) + '" alt="">' : "") +
    '<div class="td-ic"><b>' + E(L(u.ad)) + "</b><small>" + E(L(u.icerik)) + '</small></div><span class="kare"></span></div>';
  return akis(bas, [
    '<p class="giris">' + ik("Команде не показывайте. Все пробуют с завязанными глазами 1 минуту, затем по очереди называют главный ингредиент. Верно — ✓.",
      "Takıma göstermeyin. Herkes gözü bağlı 1 dakika tadar, sonra sırayla ana malzemeyi söyler. Doğruysa ✓ koyun.") + "</p>",
    ...m.map(satir),
    '<div class="td-sonuc"><b>' + ik("Верно", "Doğru") + ": ______ / " + m.length + "</b><span>" + ik("≥ 5 — жемчужина · 8 — 1 алмаз · 10 — 2 алмаза", "≥ 5 → inci · 8 → 1 elmas · 10 → 2 elmas") + "</span></div>" +
      '<p class="tr">' + ik("Результат перенесите в лист команды.", "Sonucu takım listesine yazın.") + "</p>"
  ], "td");
}
// amfitiyatro: atasözleri (başı okunur, cevap ve anlam yalnız sunucu/koordinatörde) ve tekerlemeler (takıma verilir)
// metin senaryo belgesindeki gibi: Türkçe baş (+ «Продолжение»), Rusça satır (noktalar belgedeki yerinde), «Смысл»
function atasozuOge(a, i) {
  return '<div class="k-as"><span class="no">' + (i + 1) + "</span><div><b>" + E(a.tr) + "</b>" + (a.devam ? " " + ik("Продолжение", "Devamı") + ": " + E(a.devam) : "") +
    '<span class="ru">' + E(a.ru) + "</span>" + (PDIL === "tr" ? "" : "<small>Смысл: " + E(a.anlam) + "</small>") + "</div></div>";
}
function tekerlemeOge(k, i) {
  return '<div class="k-tk"><span class="no">' + (i + 1) + "</span><div><b>" + E(k.tr) + "</b>" + (PDIL === "tr" ? "" : '<span class="kiril">' + E(k.kiril) + "</span>") + "<small>" + E(k.ru) + "</small></div></div>";
}
const LISTELER = {
  atasozu: { tur: "koord", baslik: () => ik("Пословицы — для ведущего", "Atasözleri — sunucu için"),
    not: () => ik("Ведущий зачитывает начало турецкой пословицы. Команда продолжает её и, если сможет, объясняет значение. 15 секунд на пословицу; верное или близкое по смыслу продолжение — 1 балл; не менее 5 — фрагмент артефакта.",
      "Sunucu Türk atasözünün başını okur; takım devamını getirir, yapabilirse anlamını açıklar. Atasözü başına 15 saniye; doğru ya da anlamca yakın devam 1 puan; en az 5 — artefakt parçası."), ogeler: () => M.atasozleri.map(atasozuOge) },
  tekerleme: { tur: "takim", baslik: () => ik("Турецкие скороговорки", "Türkçe tekerlemeler"),
    not: () => ik("Выберите 3 и произнесите по-турецки — 1 алмаз.", "3 tanesini seçip Türkçe söyleyin — 1 elmas."), ogeler: () => M.tekerlemeler.map(tekerlemeOge) }
};
function listeKartlari(tur) {
  const T = LISTELER[tur];
  const bas = (i, n) => elUst(T.tur, "amfi", i, n) + '<h2 class="el-bas">' + T.baslik() + "</h2>" + (i === 1 ? '<p class="tr">' + T.not() + "</p>" : "");
  return akis(bas, T.ogeler(), "gk k-lst " + tur);
}
// kedi bonusu: 8 türün örnek fotoğrafları (yatay; takım yolda bakar)
function kediKart() {
  const l = VERI.yol_gorevleri.kedi.kediler;
  return '<div class="cerceve kk">' + elUst("takim", "kedi") + "<h2>" + ik("8 уличных котов Стамбула", "İstanbul'un 8 sokak kedisi") + "</h2>" +
    '<div class="kk-izgara">' + l.map((c, i) => '<figure><img src="' + E(c.foto) + '" alt=""><figcaption><span>' + (i + 1) + "</span>" + E(L(c.ad)) + "</figcaption></figure>").join("") + "</div>" +
    '<p class="tr">' + ik("Найдите и сфотографируйте каждого: в приложении под каждым образцом своя кнопка «Добавить фото». Все 8 — 1 алмаз.",
      "Her birini bulup fotoğraflayın: uygulamada her örneğin altında kendi «Fotoğraf ekle» düğmesi var. 8'i tamam — 1 elmas.") + "</p></div>";
}

// noktanın el kartları (kart fonksiyonu, tür, içindekiler listesindeki adı); fotoğraflı ve geniş olanlar yatay
const EKLER = {
  amfi: [
    { tur: "koord", ad: ["Пословицы — для ведущего (с ответами)", "Atasözleri — sunucu için (cevaplı)"], k: () => listeKartlari("atasozu") },
    { tur: "takim", ad: ["Турецкие скороговорки", "Türkçe tekerlemeler"], k: () => listeKartlari("tekerleme") }
  ],
  iz: [
    { tur: "takim", ad: ["Старинная фотография", "Eski fotoğraf"], k: () => [a6(eskifotoKart(), true)] },
    { tur: "koord", ad: ["Точка съёмки сегодня", "Çekim noktası bugün"], k: () => (ist("iz").bugun_gorsel ? [a6(izBugunKart(), true)] : []) }
  ],
  simit: [{ tur: "takim", ad: ["Тайная фраза (12 слов)", "Şifreli cümle (12 kelime)"], k: () => [a6(simitKart(), true)] }],
  baharat: [{ tur: "takim", ad: ["Рецепт специй", "Baharat tarifi"], k: () => [a6(baharatKart())] }],
  pazar: [{ tur: "takim", ad: ["Список покупок", "Alışveriş listesi"], k: () => [a6(alisverisKart())] }],
  dikilitas: [
    { tur: "goster", ad: ["Плакат «Послание обелиска»", "«Dikilitaşın mesajı» afişi"], k: () => [a6(sifreAfisi(), true)] },
    { tur: "takim", ad: ["Шифр — алфавит символов", "Şifre — simge alfabesi"], k: () => [a6(sifreKart())] }
  ],
  ziyafet: [{ tur: "koord", ad: ["Дегустация: ответы с фото", "Tadım: fotoğraflı cevaplar"], k: () => tadimKart() }],
  kedi: [{ tur: "takim", ad: ["Фото 8 видов котов", "8 kedi türünün fotoğrafı"], k: () => [a6(kediKart(), true)] }]
};
// istasyon kartının sonunda: bu noktanın pakette ardından gelen kartları
function ekListesi(id) {
  const e = EKLER[id];
  if (!e) return "";
  return '<div class="ek-l"><span class="ek-bas">' + ik("Следом в пакете:", "Ardından pakette:") + "</span>" +
    e.map((x) => '<span class="ek-o"><span class="el-mini ' + x.tur + '">' + EL_TUR[x.tur]() + "</span>" + E(ik(x.ad[0], x.ad[1])) + "</span>").join("") + "</div>";
}

// ---------- İstasyon kartları (koordinatör) ----------
function ozelBolum(id) {
  switch (id) {
    case "dikilitas":
      return '<div class="cevap"><b>' + ik("Ответ", "Cevap") + ":</b> " + E(M.sifre.mesaj) + (PDIL === "tr" && M.sifre.anlam ? ' <span class="tr">(' + E(M.sifre.anlam) + ")</span>" : "") + cevapSimgeleri() + "</div>";
    case "canta": return cantaIpuclari();
    case "baharat":
      return '<div class="cevap"><b>' + ik("Рецепт", "Tarif") + ":</b> " + baharatlar().map((b) => E(L(b)) + " " + b.g + gr()).join(", ") + " = " + baharatToplam() + gr() + "</div>";
    case "amfi": return '<p class="kutu-not">' + ik("Пословицы передайте ведущему задания (его нет — читайте начало сами), скороговорки отдайте команде. Бонус: 3 скороговорки на выбор команды — 1 алмаз, его выдаёте вы.",
      "Atasözü kartlarını görev sunucusuna verin (sunucu yoksa başlarını siz okuyun), tekerlemeleri takıma verin. Bonus: takımın seçtiği 3 tekerleme — 1 elmas, siz verirsiniz.") + "</p>";
    case "simit": return '<div class="cevap"><b>' + ik("Фраза", "Cümle") + ":</b> " + E(simitCumle().kelimeler.map((k) => k[0]).join(" ")) + (PDIL === "tr" ? "" : '<br><span class="tr">' + E(simitCumle().ru) + "</span>") +
      '<br><span class="tr">' + ik("Карточку с фразой передайте агенту Мурату для конверта (или отдайте команде сами); монеты — у Мурата.", "Cümle kartını zarfa koyması için ajan Murat'a verin (ya da takıma kendiniz verin); altın paralar Murat'ta.") + "</span></div>";
    case "ziyafet":
      return '<p class="kutu-not">' + ik("Ответы (" + tadimMenu().length + " блюд с фото и ингредиентами, номера как «Блюдо 1…» в приложении) — в дегустационном чек-листе дальше: отмечайте верные, команде не показывайте.",
        "Cevaplar (" + tadimMenu().length + " yemek, fotoğraf ve içindekilerle; numaralar uygulamadaki «Yemek 1…» ile aynı) sonraki tadım listesinde: doğruları işaretleyin, takıma göstermeyin.") + "</p>";
    default: return "";
  }
}
// Gölgeyle Oyun: oyunlar kurallar, Gölge'ye ipuçları ve kibrit cevaplarıyla (her oyun ayrı blok)
function oyunBloklari() {
  return M.oyunlar.map((o, i) => (i === 0 ? "<h3>" + ik("Игры — правила и ответы", "Oyunlar — kurallar ve cevaplar") + "</h3>" : "") +
    '<div class="oyn"><b>' + (i + 1) + ". " + E(L(o).ad) + "</b> — " + E(L(o).kural) +
    (o.ipucu ? '<div class="ipucu">' + E(L(o.ipucu)) + "</div>" : "") +
    (o.bulmaca ? '<div class="kibrit">' + o.bulmaca.map((b) => '<span class="s">' + E(b.soru) + "</span><span>→ <b>" + E(b.cevap) + "</b>" + (b.not ? ' <small>(' + E(L(b.not)) + ")</small>" : "") + "</span>").join("") + "</div>" : "") + "</div>");
}
// Çantacı: koordinatörün okuyacağı üç ipucu (ilki ilk denemeden önce) ve cevap
// ipuçları data.json → istasyonlar.canta.ipuclari (oyuncu uygulaması da aynılarını kademeli açar); cevap materyal.json'da
function cantaIpuclari() {
  const satirlar = (x) => x.split(" / ").map(E).join("<br>");
  return "<h3>" + ik("Подсказки — читайте по одной", "İpuçları — birer birer okuyun") + '</h3><ol class="cevaplar">' + ((ist("canta") || {}).ipuclari || []).map((p) => "<li>" + satirlar(L(p)) + "</li>").join("") + "</ol>" +
    (M.canta_cevap ? '<p class="cevap">' + E(L(M.canta_cevap)) + "</p>" : "");
}
function bonusCevap(id) {
  const c = (M.bonus_cevap || {})[id];
  return c ? '<p class="cevap"><b>' + E(L(c)) + "</b></p>" : "";
}
// koordinatörün kontrolü için cevabın simgeleri (afişteki sırayla)
function cevapSimgeleri() {
  const { harita } = sifreParca();
  return '<div class="cevap-simge">' + Array.from(M.sifre.mesaj.replace(/\s+/g, "")).map((h) => "<span>" + (harita[h] ? simge(harita[h], 0.06, 9) : "") + "<b>" + E(h) + "</b></span>").join("") + "</div>";
}
// Kedi bonusu: koordinatörün kontrolü için 8 tür (küçük fotoğraf, ad, tanıma notu, işaret kutusu); iki blok (kart sonunda bölünebilsin)
function kediListesi(id) {
  const l = (VERI.yol_gorevleri[id] || {}).kediler;
  if (!l) return [];
  const sat = (c, i) => '<div class="kl-sat"><span class="kl-no">' + (i + 1) + '</span><img class="kl-foto" src="' + E(c.foto) + '" alt=""><div class="kl-ic"><b>' + E(L(c.ad)) + "</b><small>" + E(L(c.not)) + '</small></div><span class="kare"></span></div>';
  return ["<h3>" + ik("Отметьте найденных", "Bulunanları işaretleyin") + "</h3>" + l.slice(0, 4).map(sat).join(""),
    l.slice(4).map((c, i) => sat(c, i + 4)).join("") + '<p class="tr">' + ik("Фото каждого вида — в приложении под своим образцом (экран игры команды).", "Her türün fotoğrafı uygulamada kendi örneğinin altında (takımın oyun ekranı).") + "</p>"];
}
// bir noktanın koordinatör kartı (sığdığı kadar A6'ya bölünür) ve ardından o noktanın el kartları
function istasyonKartlari(id, etiket) {
  const s = ist(id), g = M.gorevli[id] || {};
  const bas = (i, n) => kartUst(id, etiket || ik("Карточка координатора", "Koordinatör kartı"), i, n, !etiket);
  return akis(bas, [
    "<h3>" + ik("Легенда — прочитайте команде", "Hikâye — takıma okuyun") + '</h3><p class="efsane">' + E(L(s.hikaye)) + "</p>",
    s.paylas ? '<p class="insta-not"><b>📸 Instagram @' + E(s.paylas.hesap) + "</b> — " + E(L(s.paylas.koord)) + "</p>" : "",
    "<h3>" + ik("Задание", "Görev") + "</h3><ul>" + li(L(s.gorev)) + "</ul>" + (s.kosul ? '<p class="kutu-not">' + E(L(s.kosul)) + "</p>" : ""),
    ...(id === "oyun" ? oyunBloklari() : []),
    g.malzeme ? "<h3>" + ik("Реквизит", "Malzeme") + "</h3><p>" + E(L(g.malzeme)) + "</p>" : "",
    g.puan ? "<h3>" + ik("Награды и алмазы", "Ödül ve elmas") + "</h3><p>" + E(L(g.puan)) + "</p>" : "",
    ozelBolum(id)
  ], "gk");
}
function bonusKartlari(id) {
  const g = VERI.yol_gorevleri[id];
  return akis((i, n) => kartUst(id, ik("Бонус · карточка координатора", "Bonus · koordinatör kartı"), i, n, true), [
    "<h3>" + ik("Легенда и задание — прочитайте команде", "Hikâye ve görev — takıma okuyun") + '</h3><p class="efsane">' + E(L(g.aciklama)) + "</p>",
    bonusCevap(id),
    ...kediListesi(id),
    '<p class="tr">' + ik("Бонусы — по пути или после всех основных заданий. Выданные алмазы сразу сообщайте организатору (1 алмаз = 1 000 в игре).",
      "Bonuslar yolda ya da bütün ana görevlerden sonra yapılır. Verilen elmasları hemen yöneticiye bildirin (1 elmas = oyunda 1.000).") + "</p>"
  ], "gk");
}
// Paket 1: 10 nokta (1–10) + 3 bonus (11–13); her birinin ardından noktada verilecek el kartları
// bir noktanın birimleri: koordinatör kartı, ardından her el kartı ayrı birim (içerik takımdan bağımsız: dil başına bir kez ölçülür)
const BIRIM = new Map();
function noktaBirimleri(id) {
  const a = PDIL + ":" + id;
  if (!BIRIM.has(a)) BIRIM.set(a, [bonusMu(id) ? bonusKartlari(id) : istasyonKartlari(id)].concat((EKLER[id] || []).map((e) => e.k())));
  return BIRIM.get(a);
}
function gorevTanimiC() { const a = PDIL + ":gt"; if (!BIRIM.has(a)) BIRIM.set(a, gorevTanimiKartlari()); return BIRIM.get(a); }
// kediler başta anlatılır (kart başlangıçta takıma verilir); öteki bonuslar yolda/sonda
const ILK_BONUS = ["kedi"];
// Paket 1: 10 takımın her biri için ayrı set (her set yeni A4'ten): başlangıç kartları (kapak + takım listesi, görevler, bütün rotalar),
// kedi bonusu, takımın rota sırasıyla 10 nokta, kalan bonuslar. Alt şerit: «1. Жёлтая команда · этап 3 · 2/6».
function takimSeti(n) {
  const c = takimRenk(n), ad = takimEtiket(n, PDIL);
  const g = (etiket, birimler) => grup(ad + " · " + etiket, c, birimler);
  const bonus = (id) => g(ik("бонус ", "bonus ") + kartNo(id), noktaBirimleri(id));
  return ciftYuz([g(ik("старт", "başlangıç"), [[a6(takimKapak(n)), a6(kListe(n))].concat(gorevTanimiC(), [a6(rotalarKarti(n))])])]
    .concat(bonusIdleri().filter((id) => ILK_BONUS.includes(id)).map(bonus))
    .concat(VERI.rotalar[n].map((id, i) => g(ik("этап " + (i + 1), (i + 1) + ". istasyon"), noktaBirimleri(id))))
    .concat(bonusIdleri().filter((id) => !ILK_BONUS.includes(id)).map(bonus)));
}
let TAKIM_SECIM = null; // ?takim=3,7 → yalnız o takımların seti
function koordinatorPaketi() {
  return [].concat(...takimNolari().filter((n) => !TAKIM_SECIM || TAKIM_SECIM.includes(n)).map(takimSeti));
}
// Okay (Türkçe, tek kopya): takımdan bağımsız; başlangıç kartları, noktalar numara sırasıyla, bonuslar
function okayKoordinator() {
  const z = "Okay";
  return ciftYuz([grup(z + " · başlangıç", null, [gorevTanimiC().concat([a6(rotalarKarti()), a6(kListe())])])]
    .concat(istIdleri().concat(bonusIdleri()).map((id) => grup(z + " · " + (bonusMu(id) ? "bonus " : "nokta ") + kartNo(id), null, noktaBirimleri(id)))));
}
// takım seti kapağı: takımın rengi ve adı, rota (paketteki kartların sırası) ve planlanan süreler
function takimKapak(n) {
  const r = VERI.rotalar[n];
  let rota = '<li class="uc"><span class="n">◆</span><span><b>' + ik("Старт", "Başlangıç") + ":</b> " + E(L(VERI.baslangic.ad)) + "</span></li>";
  r.forEach((id, i) => {
    rota += '<li><span class="n">' + (i + 1) + "</span><span><b>" + E(L(ist(id).baslik)) + "</b><small>" + ik("точка ", "nokta ") + kartNo(id) + " · " + E(L(ist(id).yer)) +
      '</small></span><span class="sure">+' + dk(beklenen(i)) + "</span></li>";
  });
  rota += '<li class="uc"><span class="n">◆</span><span><b>' + ik("Финал", "Final") + ":</b> " + E(L(VERI.baslangic.ad)) + '</span><span class="sure">+' + dk(beklenen(r.length)) + "</span></li>";
  return '<div class="cerceve tk-rota tk-kapak">' + takimUst(n, ik("Пакет координатора", "Koordinatör paketi")) +
    '<div class="ust-etiket">' + ik("Маршрут · в этом порядке лежат карточки", "Rota · kartlar bu sırayla dizili") + '</div><ol class="rota-l">' + rota + "</ol>" +
    '<p class="tr">' + ik("Внизу каждой карточки: цвет команды, этап и страница (2/6 — вторая из шести). Котики (бонус 12) — сразу после стартовых карточек, бонусы 11 и 13 — в конце.",
      "Her kartın altında takımın rengi, istasyon sırası ve sayfa (2/6 — altı sayfanın ikincisi). Kediler (bonus 12) başlangıç kartlarının hemen ardından, bonus 11 ve 13 en sonda.") + "</p></div>";
}

// ---------- Paket 2: Mariia (oyunu başlatan ve seslendiren; koordinatör paketlerini dağıtan) ----------
function maddeListe(m) { return '<ul class="ze-liste">' + m.map((x) => '<li><span class="kare"></span><span>' + x + "</span></li>").join("") + "</ul>"; }
function mKapak() {
  return '<div class="cerceve yz-k"><div class="zarf-ust genel"><div class="no">✉</div><div><div class="ze-ad">' + ik("Пакет 2 · ведущая игры", "Paket 2 · oyunun sunucusu") + "</div><h1>" +
    ik("Пакет Марии", "Mariia paketi") + "</h1><small>" + E(L(VERI.etkinlik.ad)) + "</small></div></div>" +
    '<div class="ust-etiket" style="margin-top:3mm">' + ik("Содержимое", "İçindekiler") + "</div>" + maddeListe([
      ik("Подготовка: что раздать и кому", "Hazırlık: kime ne verilecek"),
      ik("Общая ссылка на игру (QR)", "Oyunun ortak linki (QR)"),
      ik("Тень Цистерны: слово на старте", "Sarnıcın Gölgesi: başlangıç konuşması"),
      ik("Игры Тени (точка 10, Цистерна): правила, подсказки, ответы", "Gölge'nin oyunları (nokta 10, Sarnıç): kurallar, ipuçları, cevaplar"),
      ik("Финал: Тень и Гевхерли Ханым", "Final: Gölge ve Gevherli Hanım"),
      "<b>" + ik("Пакеты координаторов (пакет 1)", "Koordinatör paketleri (paket 1)") + "</b> — " +
        ik("по одному на каждую команду, в цвете команды и по её маршруту: задачи, лист команды, маршруты всех команд, карточки точек", "her takıma bir tane, takımın renginde ve rotasının sırasıyla: görevler, takım listesi, bütün rotalar, nokta kartları")
    ]) + '<p class="k-not">' + ik("На старте раздайте каждому координатору пакет цвета его команды (пакет 1) и дождевики этого цвета, лидерам — карточки лидера, командам — карточки участников (пакет 3). Через 15 минут — слово Тени и общий старт. Финал — снова в Цистерне.",
      "Başlangıçta her koordinatöre kendi takımının rengindeki paketi (paket 1) ve o renkteki yağmurlukları, liderlere lider kartlarını, takımlara oyuncu kartlarını (paket 3) verin. 15 dakika sonra Gölge'nin konuşması ve ortak başlangıç. Final yine Sarnıçta.") + "</p></div>";
}
function mHazirlik() {
  const s = (ru, tr) => ik(ru, tr);
  return '<div class="cerceve gk yz-k"><div class="ik-ust"><div class="ik-bas"><div class="ust-etiket">' + ik("Пакет Марии", "Mariia paketi") + "</div><h1>" + ik("Подготовка: кому что", "Hazırlık: kime ne") + "</h1></div></div>" +
    "<h3>" + ik("Каждому координатору (×10)", "Her koordinatöre (×10)") + "</h3>" + maddeListe([
      s("Пакет координатора цвета своей команды (карточки — по маршруту команды)", "Kendi takımının renginde koordinatör paketi (kartlar takımın rota sırasıyla)"),
      s("Дождевики цвета своей команды", "Takım rengindeki yağmurluklar"),
      s("Награды для лавок: золотой перстень, баночка специй, зеркальный кулон, жемчужина", "Dükkân ödülleri: altın yüzük, baharat kavanozu, aynalı kolye, inci"),
      s("Конверт с 300 TL для рынка, алмазы", "Çarşı için 300 TL'lik zarf, elmaslar")
    ]) + "<h3>" + ik("Остальным", "Diğerlerine") + "</h3>" + maddeListe([
      s("Агенту Мурату (симиты): старинные золотые монеты — по горсти на команду", "Ajan Murat'a (simitçi): eski altın paralar — takım başı bir avuç"),
      s("Тени (точка 10): серьги ×12 и реквизит для игр", "Gölge'ye (nokta 10): küpe ×12 ve oyun malzemeleri"),
      s("Ведущему в амфитеатре — пакет ведущего (пакет 5)", "Amfitiyatro sunucusuna sunucu paketi (paket 5)"),
      s("Лидерам — карточки лидера, командам — карточки участников (пакет 3)", "Liderlere lider kartı, takımlara oyuncu kartı (paket 3)")
    ]) + '<p class="kutu-not">' + ik("1 физический алмаз = 1 000 алмазов в игре. Количество реквизита — в карточках точек (на все 10 команд).", "1 fiziksel elmas = oyunda 1.000 elmas. Malzeme sayıları nokta kartlarında (10 takımın toplamı).") + "</p></div>";
}
// ortak link kartı (toplanma yerinde gösterilir)
function linkKart() {
  const temiz = SITE.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return '<div class="cerceve lk"><div class="ust-etiket">' + E(L(VERI.etkinlik.alt)) + "</div><h1>" + E(L(VERI.etkinlik.ad)) + "</h1>" +
    '<div class="qr">' + qr(SITE) + '</div><div class="url">' + E(temiz) + "</div>" +
    "<ol>" + li([ik("Наведите камеру телефона на QR-код или откройте ссылку.", "Telefon kamerasını QR koda tutun veya linki açın."),
      ik("Выберите свою команду — увидите маршрут, задания и таймер.", "Takımınızı seçin: rota, görevler ve sayaç."),
      ik("Точки отмечает только лидер команды по своей личной ссылке.", "Noktaları yalnız takım lideri kendi linkiyle işaretler.")]) + "</ol></div>";
}
// konuşma metinleri (başlangıç, final): sığdığı kadar karta bölünür
function metinKartlari(baslik, ust, paragraflar) {
  const p = (x) => '<p class="' + (/^\(/.test(x) ? "sahne" : "") + '">' + E(x) + "</p>";
  return akis((i, n) => '<div class="ust-etiket">' + E(ust) + sira(i, n) + "</div>" + (i === 1 ? "<h1>" + E(baslik) + "</h1>" : ""), paragraflar.map(p), "metin-k");
}
function sunucuKartlari() { return metinKartlari(ik("Тень Цистерны: слово на старте", "Sarnıcın Gölgesi: başlangıç konuşması"), ik("Тень Цистерны · старт", "Sarnıcın Gölgesi · başlangıç"), L(M.sunucu)); }
function finalKartlari() { return metinKartlari(ik("Финал: Тень и Гевхерли Ханым", "Final: Gölge ve Gevherli Hanım"), ik("Финал · Тень Цистерны и Гевхерли Ханым", "Final · Gölge ve Gevherli Hanım"), L(M.final)); }

// koordinatörlere dağıtılacak kartlar: görev tanımı (organizatörün maddeleri + oyuna göre eklemeler)
function gorevTanimi() {
  const b = (id, dil) => "«" + ((VERI.yol_gorevleri[id] || {}).baslik || {})[dil] + "»";
  const dk = noktaDk();
  return [
    ["До квеста", "Questten önce", [
      ["Пакет — для вашей команды: карточки точек лежат в порядке её маршрута, внизу каждой — цвет, этап и страница. Прочитайте всё заранее; маршруты всех команд — после этих задач, карта — в приложении.",
        "Paket takımınız için: nokta kartları rota sırasıyla dizili, her kartın altında renk, istasyon sırası ve sayfa yazar. Hepsini önceden okuyun; bütün rotalar bu görevlerin ardından, harita uygulamada."],
      ["Возьмите у организатора дождевики цвета своей команды, награды для лавок (перстень, баночка специй, кулон, жемчужина), конверт с 300 TL для рынка и алмазы. Зарядите телефон, возьмите пауэрбанк, сохраните номер организатора.",
        "Yöneticiden takım renginizdeki yağmurlukları, dükkân ödüllerini (yüzük, baharat kavanozu, kolye, inci), çarşı için 300 TL'lik zarfı ve elmasları alın. Telefonunuzu şarj edin, powerbank alın, yöneticinin numarasını kaydedin."]]],
    ["Старт — Цистерна 1001 колонны", "Başlangıç — Binbirdirek Sarnıcı", [
      ["Раздайте дождевики цвета своей команды — участники объединяются в команду по цвету. В приложении команда уже названа по цвету («1. Жёлтая команда»); лидер может дописать своё название.",
        "Takımınızın rengindeki yağmurlukları dağıtın; katılımcılar renge göre takım olur. Uygulamada takımın adı zaten rengiyle yazılı («1. Sarı takım»); lider isterse kendi adını ekler."],
      ["Пересчитайте участников, спросите об аллергиях (дегустация в Palude) и самочувствии. Объясните: на точку около " + dk + " минут вместе с дорогой, финал — снова здесь, в Цистерне.",
        "Kişileri sayın; alerjiyi (Palude'deki tadım) ve sağlık durumunu sorun. Anlatın: nokta başına yol dahil yaklaşık " + dk + " dakika, final yine burada, Sarnıçta."],
      ["Передайте лидеру карточку лидера (ссылка на приложение), команде — карточку участников. Откройте на своём телефоне экран игры команды (QR на карточке участников) и следите по нему за маршрутом, заданиями и таймером. Сфотографируйте карточку лидера: если у лидера сядет телефон, другой участник откроет ссылку команды, нажмёт «Ввести код лидера» — и игра продолжится с того же места.",
        "Lidere lider kartını (uygulama linki), takıma oyuncu kartını verin. Kendi telefonunuzda takımın oyun ekranını açın (oyuncu kartındaki QR); rotayı, görevleri ve sayacı oradan izleyin. Lider kartının fotoğrafını çekin: liderin şarjı biterse başka bir oyuncu takım linkini açar, «Lider kodunu gir»e basar ve oyun kaldığı yerden sürer."],
      ["Объявите бонус на всю игру " + b("kedi", "ru") + ": найти и сфотографировать 8 видов уличных котов Стамбула — в приложении под каждым образцом своя кнопка «Добавить фото»; все 8 — 1 алмаз (карточку с фото котов отдайте команде). Через 15 минут выходит Тень Цистерны: легенда и общий старт.",
        "Oyun boyunca sürecek " + b("kedi", "tr") + " bonusunu duyurun: İstanbul'un 8 sokak kedisi türünü bulup fotoğraflamak — uygulamada her örneğin altında kendi «Fotoğraf ekle» düğmesi var; 8'i tamam → 1 elmas (kedi fotoğraflı kartı takıma verin). 15 dakika sonra Sarnıcın Gölgesi çıkar: hikâye ve ortak başlangıç."],
      ["Предложите команде создать свой чат в Telegram (и добавить вас) — так никто не потеряется, и удобно делиться фото.",
        "Takıma kendi Telegram grubunu kurmasını önerin (sizi de eklesinler): kimse kaybolmaz, fotoğraflar kolayca paylaşılır."]]],
    ["На точке", "Noktada", [
      ["Вы — ведущий и судья, а не игрок: читаете легенду, объясняете правила, засекаете время, следите за честностью, записываете результат в лист команды, вручаете алмазы. Не подсказывайте сверх карточки и не показывайте ответы (особенно дегустационный чек-лист).",
        "Siz oyuncu değil, oyunu oynatan ve denetleyen kişisiniz: hikâyeyi okur, kuralları anlatır, süreyi tutar, kurallara uyulmasını izler, sonucu takım listesine yazar, elmasları verirsiniz. Kartta yazandan fazla ipucu vermeyin, cevapları (özellikle tadım listesini) göstermeyin."],
      ["Карточки в пакете помечены: «Отдать команде» — выдайте на точке; «Показать команде» — покажите и заберите; «Только координатору» — команде не показывайте.",
        "Paketteki kartlar işaretli: «Takıma verin» — noktada verin; «Takıma gösterin» — gösterip geri alın; «Yalnız koordinatör» — takıma göstermeyin."],
      ["Порядок: лидер нажимает «Мы на точке» → легенда и задание → результат в лист → награда → лидер загружает фото команды с наградой → точка завершена.",
        "Sıra: lider «Noktaya vardık»a basar → hikâye ve görev → sonuç listeye → ödül → lider ödülle takım fotoğrafını yükler → nokta tamam."],
      ["В лавках до начала задания незаметно передайте награду продавцу — при успехе он сам вручит её игрокам: мороженщик — золотой перстень, лавка специй — баночка специй, продавец сумок — зеркальный кулон (прячет в сумку, на которую указывают подсказки). В Palude жемчужину передайте официанту. Монеты у симитчи выдаёт агент Мурат, серьгу в Цистерне — Тень, в амфитеатре задание проводит ведущий.",
        "Dükkânlarda görev başlamadan ödülü sessizce satıcıya verin; takım başarırsa ödülü oyunculara o verir: dondurmacı — altın yüzük, baharatçı — baharat kavanozu, çantacı — aynalı kolye (ipuçlarının gösterdiği çantaya saklar). Palude'de inciyi garsona verin. Simitçide altın paraları ajan Murat, Sarnıçta küpeyi Gölge verir; amfitiyatroda görevi sunucu yürütür."],
      ["Каждую выдачу алмазов сразу сообщайте организатору — он вносит их в игру (1 алмаз = 1 000).",
        "Verdiğiniz her elması hemen yöneticiye bildirin; oyuna o girer (1 elmas = 1.000)."],
      ["Пришли раньше плана — на точке может быть другая команда: не мешайте ей, подождите (приложение покажет время) или выполните бонус по пути.",
        "Plandan erken geldiyseniz noktada başka takım olabilir: onu rahatsız etmeyin, bekleyin (uygulama saati gösterir) ya da yoldaki bonusu yapın."],
      ["Скажите игрокам, что в лавках (сумки, специи, симиты, мороженое) можно купить что-то и для себя — после задания и не задерживая маршрут.",
        "Oyunculara dükkânlardan (çanta, baharat, simit, dondurma) kendileri için de alışveriş yapabileceklerini söyleyin: görevden sonra ve rotayı geciktirmeden."]]],
    ["В пути", "Yolda", [
      ["Только прогулочным шагом: не бегать, не шуметь, не привлекать внимания. Мокрые камни, ступени, трамвайные пути, машины — осторожно. Цель — пройти игру правильно, скорость не важна.",
        "Yalnız yürüyüş temposu: koşmak, bağırmak, dikkat çekmek yok. Islak taşlar, merdivenler, tramvay yolu, arabalar — dikkat. Amaç oyunu doğru tamamlamak; hız önemli değil."],
      ["Держите группу вместе и пересчитывайте людей на каждой точке. Сбились с маршрута — помогите найти дорогу (карта в приложении).",
        "Grubu bir arada tutun, her noktada kişileri sayın. Rotadan sapılırsa yolu bulmalarına yardım edin (uygulamadaki harita)."],
      ["Бонусы — по пути или после всех основных заданий, если команде не хватает артефактов: " + b("kubbe", "ru") + " — после обелиска, " + b("kaptan", "ru") + " — до или после симитчи, котики — всю игру. Проверяете и выдаёте алмазы вы.",
        "Bonuslar yolda ya da bütün ana görevlerden sonra, takımın artefaktı eksikse: " + b("kubbe", "tr") + " dikilitaştan sonra, " + b("kaptan", "tr") + " simitçiden önce ya da sonra, kediler oyun boyunca. Kontrol eden ve elmas veren sizsiniz."],
      ["В толпе (Араста, площадь Султанахмет) следите за вещами; у мечетей — тише.",
        "Kalabalıkta (Arasta, Sultanahmet Meydanı) eşyalara dikkat edin; cami çevresinde sessiz olun."]]],
    ["Финал", "Final", [
      ["Приведите команду в Цистерну вовремя (время финала — на карточке участников). Проверьте, что у команды все артефакты, свёрток с разгаданным словом и пять символов с рынка: всё это кладут в сундук.",
        "Takımı finale zamanında Sarnıca getirin (final saati oyuncu kartında). Bütün artefaktların, çözülen kelimenin yazılı olduğu rulonun ve çarşıdan alınan beş sembolün takımda olduğundan emin olun: hepsi sandığa konur."],
      ["Подсчитайте алмазы вместе с командой, впишите итог в лист команды и сдайте лист организатору. Алмазы суммируются — ими можно восполнить недостающий артефакт.",
        "Elmasları takımla birlikte sayın, toplamı takım listesine yazın ve listeyi yöneticiye teslim edin. Elmaslar toplanır; eksik bir artefaktın yerine sayılabilir."],
      ["Травма, потерялся участник, любая проблема — сразу звоните организатору. Экстренная служба — 112.",
        "Yaralanma, kaybolan oyuncu ya da herhangi bir sorun: hemen yöneticiyi arayın. Acil: 112."]]]
  ];
}
function kEtiket() { return ik("Для координаторов", "Koordinatörler için"); }
// bölüm başlığı ilk maddesiyle aynı blokta kalır (kart sonunda yalnız kalmasın)
function gorevTanimiKartlari() {
  let no = 0;
  const madde = (m) => '<div class="gt-m"><span class="no">' + (++no) + "</span><div>" + E(ik(m[0], m[1])) + "</div></div>";
  const bloklar = gorevTanimi().reduce((a, [ru, tr, maddeler]) => a.concat('<div class="gt-bas">' + E(ik(ru, tr)) + "</div>" + madde(maddeler[0]), maddeler.slice(1).map(madde)), []);
  return akis((i, n) => '<div class="gk-ust"><div><div class="ust-etiket">' + kEtiket() + sira(i, n) + "</div><h1>" + ik("Задачи координатора", "Koordinatörün görevleri") + "</h1></div></div>", bloklar, "gk gt");
}
// Bütün takımların rotası: satır = takım (renk adıyla), sütun = sıra; hücrede nokta numarası (nokta kartları ve takım listesiyle aynı).
// Takım setinde o takımın satırı vurgulu.
function rotalarKarti(ben) {
  const ids = istIdleri(), no = (id) => ids.indexOf(id) + 1;
  const bas = "<tr><th>" + ik("Команда", "Takım") + "</th>" + ids.map((_, i) => "<th>" + (i + 1) + "</th>").join("") + "</tr>";
  const satirlar = takimNolari().map((n) => {
    const c = takimRenk(n);
    return "<tr" + (n === ben ? ' class="ben"' : "") + '><td class="rt-tk"><span class="rt-nokta" style="background:' + c.hex + '"></span><b>' + E(n) + "</b> " + E(L(c).toLowerCase()) + "</td>" +
      VERI.rotalar[n].map((id) => "<td>" + no(id) + "</td>").join("") + "</tr>";
  }).join("");
  const aciklama = ids.map((id, i) => "<span><b>" + (i + 1) + "</b> " + E(L(ist(id).baslik)) + " <small>· " + E(L(ist(id).yer)) + "</small></span>").join("");
  return '<div class="cerceve gk rt"><div class="gk-ust"><div><div class="ust-etiket">' + kEtiket() + "</div><h1>" + ik("Маршруты всех команд", "Bütün takımların rotası") + "</h1></div></div>" +
    '<p class="tr">' + ik("Строка — команда, столбец — порядок точек. Числа — номера точек, как на карточках и в листе команды. Старт и финал — Цистерна; точка каждые " + noktaDk() + " минут.",
      "Satır takım, sütun noktaların sırası. Sayılar nokta numaraları (kartlar ve takım listesiyle aynı). Başlangıç ve final Sarnıç; her " + noktaDk() + " dakikada bir nokta.") + "</p>" +
    '<table class="rt-tablo"><thead>' + bas + "</thead><tbody>" + satirlar + '</tbody></table><div class="rt-aciklama">' + aciklama + "</div></div>";
}
// takım listesi (form): 10 nokta + 3 bonus; sonuç, artefakt ✓, elmas. Takım setinde takımın adıyla ve rota sırasıyla
// (ilk sütun: istasyon sırası, ★ bonus); takımdan bağımsız listede nokta numaraları ve takım numarası elle yazılır.
function serit(n) {
  if (!n) return '<div class="td-serit genel"><b>' + ik("Команда №", "Takım No") + " ________</b></div>";
  const c = takimRenk(n);
  return '<div class="td-serit" style="background:' + c.hex + ";color:" + c.yazi + '"><b>' + E(takimEtiket(n, PDIL)) + "</b></div>";
}
function kListe(n) {
  const th = (x) => "<th>" + x + "</th>";
  const ids = (n ? VERI.rotalar[n] : istIdleri()).concat(bonusIdleri());
  const satir = (id, i) => '<tr><td class="no">' + (!n ? kartNo(id) : bonusMu(id) ? "★" : i + 1) + "</td><td><b>" + E(L(oge(id).baslik)) + '</b></td><td class="yaz"></td><td><span class="kare"></span></td><td class="yaz"></td></tr>';
  return '<div class="cerceve k-liste">' + serit(n) + '<div class="ust-etiket">' + kEtiket() + " · " + ik("лист команды", "takım listesi") + "</div>" +
    '<table class="liste-tablo sik"><thead><tr>' + th(n ? ik("Этап", "Sıra") : "№") + th(ik("Точка", "Nokta")) + th(ik("Результат", "Sonuç")) + th(ik("Арт.", "Art.")) + th(ik("Алмазы", "Elmas")) + "</tr></thead><tbody>" +
    ids.map(satir).join("") + "</tbody></table>" +
    '<p class="k-toplam">' + ik("Итого алмазов", "Toplam elmas") + ": ________</p>" +
    '<p class="tr">' + (n ? ik("Строки — в порядке маршрута команды, ★ — бонусы. В конце сдайте лист организатору. Алмазы сразу сообщайте организатору (1 = 1 000 в игре).",
      "Satırlar takımın rota sırasıyla, ★ bonus. Sonda listeyi yöneticiye teslim edin. Elmasları hemen yöneticiye bildirin (1 = oyunda 1.000).")
      : ik("Номера — как на карточках точек (11–13 — бонусы), это не порядок маршрута. Алмазы сразу сообщайте организатору (1 = 1 000 в игре).",
      "Numaralar nokta kartlarındaki gibi (11–13 bonus), rota sırası değildir. Elmasları hemen yöneticiye bildirin (1 = oyunda 1.000).")) + "</p></div>";
}
// Paket 2: kapak + hazırlık bir kartın iki yüzü; ortak link (toplanma yerinde gösterilir), başlangıç konuşması, Gölge'nin oyunları
// (Gölge'ye verilir) ve final ayrı kartlarda
function mariiaGrubu(z) {
  return grup(z, null, [[a6(mKapak()), a6(mHazirlik())], [a6(linkKart())], sunucuKartlari(), istasyonKartlari("oyun", ik("Для Тени · игры", "Gölge için · oyunlar")), finalKartlari()]);
}

// ---------- Paket 3: lider kartları ve oyuncu link kartları (Rusça; renkli basılır) ----------
// takımın renginde üst şerit: numara, «Жёлтая команда», alt satır (yoksa «Команда №1»)
function takimUst(n, alt) {
  const c = takimRenk(n);
  return '<div class="zarf-ust" style="background:' + c.hex + ";color:" + c.yazi + '"><div class="no">' + E(n) + "</div><div><h1>" + E(takimRenkAdi(n, PDIL)) + "</h1><small>" +
    E(alt || ik("Команда №", "Takım No ") + n) + "</small></div></div>";
}
function kurallar() {
  return "<li>На каждую точку — " + noktaDk() + " минут: дорога и задание вместе.</li>" +
    "<li>На точке лидер нажимает «Мы на точке» — это отметка о прибытии.</li>" +
    "<li>После задания лидер загружает фото команды с наградой — точка завершена.</li>" +
    "<li>Бонусы — по пути или после основных заданий; за них и за успехи — алмазы (1 алмаз = 1 000).</li>";
}
// Lider kodu: güvenli modda Firebase'den gelir; gelmezse kart boş kodla basılmasın, kırmızı uyarı görünsün
function liderKodu(n) { return String((VERI.lider_kodlari || {})[n] || ""); }
function eksikKodlar() { return takimNolari().filter((n) => !liderKodu(n)); }
function liderQr(n) {
  const kod = liderKodu(n);
  return kod ? '<div class="qr">' + qr(SITE + "?t=" + n + "&k=" + kod) + '</div><div class="kod">' + E(kod) + "</div>"
    : '<div class="qr kod-yok">KOD YÜKLENEMEDİ<br>Sayfayı yenileyin — bu kartı basmayın</div><div class="kod kod-yok-yazi">— — —</div>';
}
// lider kartı: kişisel link (QR + kod), kurallar. Yalnız liderde kalır.
function liderKart(n) {
  return '<div class="cerceve tk-lider">' + takimUst(n) +
    '<div class="lider-qr"><div class="ust-etiket">Личная ссылка лидера</div>' + liderQr(n) +
    '<div class="tr">Код лидера</div><div class="uyari">Не передавайте эту ссылку никому: только лидер отмечает точки.</div></div>' +
    '<div class="ust-etiket">Правила</div><ul class="kurallar">' + kurallar() + "</ul></div>";
}
// oyuncu kartı: rota ve planlanan süreler + takım üyeleri için oyun ekranı QR'ı (herkese gösterilebilir)
function rotaKart(n) {
  const r = VERI.rotalar[n];
  let rota = '<li class="uc"><span class="n">◆</span><span><b>Старт:</b> ' + E(VERI.baslangic.ad.ru) + "</span></li>";
  r.forEach((id, i) => {
    const s = ist(id);
    rota += '<li><span class="n">' + (i + 1) + "</span><span><b>" + E(s.baslik.ru) + "</b><small>" + E(s.yer.ru) + '</small></span><span class="sure">+' + dk(beklenen(i)) + "</span></li>";
  });
  rota += '<li class="uc"><span class="n">◆</span><span><b>Финал:</b> ' + E(VERI.baslangic.ad.ru) + '</span><span class="sure">+' + dk(beklenen(r.length)) + "</span></li>";
  return '<div class="cerceve tk-rota">' + takimUst(n) + '<div class="ust-etiket">Ваш маршрут · время от старта</div><ol class="rota-l">' + rota + "</ol>" +
    '<div class="uye-qr"><div class="qr">' + qr(SITE + "?t=" + n) + "</div><div><b>Участникам команды: ваш экран игры</b><br>Отсканируйте — увидите маршрут, задания и таймер.</div></div></div>";
}

// ---------- Paket 5: amfitiyatro sunucusu (atasözü noktasında oyun boyunca bekleyen kişi; RU ve TR ayrı paket) ----------
// Takımlar bu noktaya rota sırasıyla tek tek gelir (her zaman diliminde bir takım). Sunucu atasözünün başını okur, takım devam ettirir.
const SUNUCU_ID = "amfi";
// okunacak baş ve cevap. Türkçe: «devam» varsa tr baştır; yoksa ilk «kes» kelime baş, kalanı cevap.
// Rusça satır noktalarla (…… ya da ....) ya da « — » ile bölünür (senaryo belgesindeki gibi).
function atasozuBol(a) {
  let trBas = a.tr.replace(/…$/, ""), trSon = a.devam || "";
  if (!a.devam && a.kes) { const k = a.tr.split(" "); trBas = k.slice(0, a.kes).join(" ").replace(/,$/, ""); trSon = k.slice(a.kes).join(" "); }
  const m = a.ru.match(/^(.*?)\s*(?:[.…]{2,}|\s—\s)\s*(.*)$/);
  return { trBas: trBas, trSon: trSon, ruBas: m ? m[1] : a.ru, ruSon: m ? m[2] : "" };
}
// takımların bu noktaya geliş sırası (rotadaki sırasına göre) ve zaman dilimi
function sunucuSira() {
  return takimNolari().map((n) => ({ n: n, i: VERI.rotalar[n].indexOf(SUNUCU_ID) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
}
function sunucuUst(baslik, i, n) {
  return '<div class="gk-ust"><div><div class="ust-etiket">' + ik("Ведущий · точка ", "Sunucu · nokta ") + kartNo(SUNUCU_ID) + sira(i || 1, n || 1) + "</div><h1>" + baslik + "</h1></div></div>";
}
function sunucuRolKartlari() {
  const s = ist(SUNUCU_ID), d = noktaDk(), sr = sunucuSira();
  const harita = "https://www.google.com/maps/search/?api=1&query=" + s.lat + "," + s.lng;
  const adim = ik([
    "Команда пришла: узнайте её по цвету дождевиков и найдите строку в листе результатов. Лидер нажимает в приложении «Мы на точке».",
    "Поздоровайтесь, прочитайте легенду и объясните правила (следующая карточка).",
    "Читайте пословицы по порядку, 1–" + M.atasozleri.length + ": начало по-турецки, затем по-русски — до многоточия. На каждую — 15 секунд, засекайте.",
    "Верное или близкое по смыслу продолжение — 1 балл. После 15 секунд можно назвать ответ и коротко смысл.",
    "Скажите результат координатору (он запишет его в лист команды) и запишите у себя. 5 и больше — задание выполнено, фрагмент артефакта команда получает в приложении. Меньше 5 — скажите координатору, дальше решает он.",
    "Команда фотографируется (можно с вами) — лидер загружает фото, точка завершена. Бонус со скороговорками проводит координатор."
  ], [
    "Takım geldi: yağmurluklarının renginden tanıyın, sonuç listesinde satırını bulun. Lider uygulamada «Noktaya vardık»a basar.",
    "Takımı karşılayın; hikâyeyi ve kuralları koordinatör Rusça okur (sonraki kartta Türkçesi var). Rusça biliyorsanız siz de okuyabilirsiniz.",
    "Atasözlerini sırayla okuyun (1–" + M.atasozleri.length + "): Türkçe başını siz okuyun, Rusçasını (… işaretine kadar) koordinatör okusun. Her birine 15 saniye, kronometreyle.",
    "Doğru ya da anlamca yakın devam 1 puan. 15 saniye dolunca cevabı söyleyebilirsiniz.",
    "Sonucu koordinatöre söyleyin (takım listesine o yazar) ve kendi listenize de yazın. 5 ve üstü: görev tamam, artefakt parçası uygulamada açılır. 5'ten az: koordinatöre söyleyin, kararı o verir.",
    "Takım fotoğraf çekilir (sizinle de olabilir); lider fotoğrafı yükler, nokta tamamlanır. Tekerleme bonusunu koordinatör yürütür."
  ]);
  return akis((i, n) => sunucuUst(i === 1 ? '<span class="emo">' + E(s.emoji || "") + "</span> " + E(L(s.baslik)) : ik("Ведущий задания", "Görev sunucusu"), i, n), [
    '<div class="su-yer"><div class="qr">' + qr(harita) + "</div><div><b>" + E(L(s.yer)) + "</b><br>" + ik("QR — место на карте.", "QR: haritada yer.") + "</div></div>",
    "<h3>" + ik("Ваша роль", "Göreviniz") + "</h3><p>" + ik("Весь квест вы на этой точке и проводите задание для всех " + sr.length + " команд. Команды приходят по одной, примерно каждые " + d + " минут, каждая — со своим координатором. Порядок и время — в листе результатов (последняя карточка).",
      "Oyun boyunca bu noktadasınız ve görevi " + sr.length + " takımın hepsine siz yaptırırsınız. Takımlar tek tek, yaklaşık " + d + " dakikada bir gelir; her birinin yanında kendi koordinatörü vardır. Sıra ve saatler sonuç listesinde (son kart).") + "</p>",
    "<h3>" + ik("С собой", "Yanınızda") + "</h3>" + maddeListe([
      ik("Эти карточки: пословицы с ответами — только у вас", "Bu kartlar: cevaplı atasözleri yalnız sizde"),
      ik("Заряженный телефон с секундомером", "Şarjlı telefon ve kronometre"),
      ik("Ручка — записывать результаты", "Kalem: sonuçları yazmak için")]),
    "<h3>" + ik("Как проходит", "Nasıl yapılır") + '</h3><ol class="su-adim">' + li(adim) + "</ol>",
    '<p class="kutu-not">' + ik("Не показывайте карточки команде и не подсказывайте до конца 15 секунд. Пришла следующая команда, а вы заняты — попросите подождать в стороне. Вопросы и проблемы — к координатору команды или организатору.",
      "Kartları takıma göstermeyin, 15 saniye dolmadan ipucu vermeyin. Siz meşgulken sıradaki takım gelirse kenarda beklemesini rica edin. Soru ve sorunlar için takımın koordinatörüne ya da organizatöre başvurun.") + "</p>"
  ], "gk su");
}
// karşılama, hikâye ve kurallar (RU: sunucu okur; TR: koordinatör Rusça okur, sunucu Türkçesini bilir)
function sunucuHikayeKartlari() {
  const s = ist(SUNUCU_ID), n = M.atasozleri.length;
  return akis((i, k) => sunucuUst(ik("Легенда и правила", "Hikâye ve kurallar"), i, k), [
    "<h3>" + ik("Приветствие — можно своими словами", "Karşılama — kendi sözlerinizle de olur") + '</h3><p class="efsane">' +
      ik("«Добро пожаловать, путники! Я — хранитель мудрости старого Стамбула. Гевхерли Ханым любила отвечать пословицами. Послушайте её историю…»",
        "«Hoş geldiniz yolcular! Ben eski İstanbul'un bilgeliğinin bekçisiyim. Gevherli Hanım sorulara atasözleriyle cevap verirdi. Hikâyesini dinleyin…»") + "</p>",
    "<h3>" + ik("Легенда — прочитайте команде", "Hikâye — takıma Rusça okunur (koordinatörün kartında var)") + '</h3><p class="efsane">' + E(L(s.hikaye)) + "</p>",
    "<h3>" + ik("Правила — скажите команде", "Kurallar — koordinatör Rusçaya çevirir") + "</h3><ul>" + li(ik([
      "Я читаю начало турецкой пословицы — по-турецки и по-русски. Всего " + n + " пословиц.",
      "На каждую — 15 секунд: продолжите её и, если сможете, объясните смысл.",
      "Верное или близкое по смыслу продолжение — 1 балл. 5 баллов — фрагмент артефакта."
    ], [
      "Bir Türk atasözünün başını Türkçe ve Rusça okuyorum. Toplam " + n + " atasözü.",
      "Her birine 15 saniye: devamını getirin, yapabilirseniz anlamını açıklayın.",
      "Doğru ya da anlamca yakın devam 1 puan. 5 puan: artefakt parçası."
    ])) + "</ul>"
  ], "gk su");
}
// atasözü: okunacak baş (TR + RU) ve cevap; anlamı (yalnız Rusça var)
function sunucuAtasozuOge(a, i) {
  const b = atasozuBol(a);
  const sat = (et, tr, ru) => '<span class="su-sat"><span class="su-et">' + et + "</span><b>" + E(tr) + "</b>" + (ru ? ' <span class="su-ru">' + E(ru) + "</span>" : "") + "</span>";
  return '<div class="k-as su-as"><span class="no">' + (i + 1) + "</span><div>" +
    sat(ik("Читайте", "Okuyun"), b.trBas + (b.trSon ? "…" : ""), b.ruSon ? b.ruBas + "…" : b.ruBas) +
    (b.trSon || b.ruSon ? sat(ik("Ответ", "Cevap"), b.trSon, b.ruSon) : "") +
    (PDIL === "tr" ? "" : "<small>Смысл: " + E(a.anlam) + "</small>") + "</div></div>";
}
function sunucuAtasozuKartlari() {
  return akis((i, n) => sunucuUst(ik("Пословицы с ответами", "Cevaplı atasözleri"), i, n) +
    (i === 1 ? '<p class="tr">' + ik("Только для ведущего, команде не показывать. Читайте по порядку; 15 секунд на каждую.", "Yalnız sunucu için, takıma göstermeyin. Sırayla okuyun; her birine 15 saniye.") + "</p>" : ""),
  M.atasozleri.map(sunucuAtasozuOge), "gk su k-lst");
}
// sonuç listesi: takımlar geliş sırasıyla, zaman dilimi (ortak başlangıçtan), geliş saati, puan, ✓
function sunucuListe() {
  const d = noktaDk(), th = (x) => "<th>" + x + "</th>";
  const satir = (x, j) => {
    const c = takimRenk(x.n);
    return '<tr><td class="no">' + (j + 1) + '</td><td><span class="rt-nokta" style="background:' + c.hex + '"></span><b>' + E(x.n) + "</b> " + E(L(c).toLowerCase()) +
      '</td><td class="sure">+' + dk(x.i * d) + '</td><td class="yaz"></td><td class="yaz"></td><td><span class="kare"></span></td></tr>';
  };
  return '<div class="cerceve su-liste">' + sunucuUst(ik("Лист результатов", "Sonuç listesi")) +
    '<p class="k-toplam">' + ik("Общий старт в", "Ortak başlangıç saati") + " ____:____</p>" +
    '<table class="liste-tablo sik"><thead><tr>' + th("№") + th(ik("Команда", "Takım")) + th(ik("Время", "Saat")) + th(ik("Пришли", "Geldi")) + th(ik("Баллы", "Puan")) + th("≥5") + "</tr></thead><tbody>" +
    sunucuSira().map(satir).join("") + "</tbody></table>" +
    '<p class="tr">' + ik("Команды приходят в этом порядке. «+0:15» — через 15 минут после общего старта; команда может прийти чуть раньше или позже. Баллы — из " + M.atasozleri.length + ".",
      "Takımlar bu sırayla gelir. «+0:15»: ortak başlangıçtan 15 dakika sonra; takım biraz erken ya da geç gelebilir. Puan " + M.atasozleri.length + " üzerinden.") + "</p></div>";
}
// rol, hikâye, atasözleri art arda (önlü arkalı); sonuç listesi ayrı kartta (arkası boş, üzerine yazılır)
function sunucuPaketi() {
  return ciftYuz([grup(ik("Ведущий амфитеатра", "Amfitiyatro sunucusu"), null, [sunucuRolKartlari().concat(sunucuHikayeKartlari(), sunucuAtasozuKartlari()), [a6(sunucuListe())]])]);
}

// ---------- Paketler ----------
// takım başına tek kart (lider, oyuncu): alt şeritte takımın adı, renginde
function takimKartlari(tur, f) { return ciftYuz(takimNolari().map((n) => grup(takimEtiket(n, PDIL) + " · " + tur, takimRenk(n), [[a6(f(n))]]))); }
const PAKETLER = [
  { id: "koordinator", ad: "1 · Koordinatör paketi (RU) — 10 takım, her biri kendi renginde ve rota sırasıyla (her takım yeni A4'ten)",
    f: () => dilIle("ru", koordinatorPaketi) },
  { id: "mariia", ad: "2 · Mariia paketi (RU) — hazırlık, ortak link, başlangıç ve final metni, Gölge oyunları",
    f: () => dilIle("ru", () => ciftYuz([mariiaGrubu("Пакет Марии")])) },
  { id: "lider", ad: "3 · Lider kartları (10 takım: link + kod) — yalnız canlı sayfadan, PIN ile",
    f: () => dilIle("ru", () => takimKartlari("карточка лидера", liderKart)) },
  { id: "oyuncu", ad: "3 · Oyuncu link kartları (10 takım)",
    f: () => dilIle("ru", () => takimKartlari("карточка участников", rotaKart)) },
  { id: "okay", ad: "4 · Okay paketi (TR) — koordinatör kartları (nokta sırasıyla) ve Mariia paketinin Türkçesi",
    f: () => dilIle("tr", () => okayKoordinator().concat(ciftYuz([mariiaGrubu("Okay · Mariia paketi")]))) },
  { id: "amfi", ad: "5 · Amfitiyatro sunucusu (RU) — atasözü noktasında oyun boyunca bekleyen kişi: görev, hikâye, cevaplı atasözleri, sonuç listesi",
    f: () => dilIle("ru", sunucuPaketi) },
  { id: "amfitr", ad: "5 · Amfitiyatro sunucusu (TR) — aynısının Türkçesi (hikâyeyi ve Rusça satırları koordinatör okur)",
    f: () => dilIle("tr", sunucuPaketi) }
];

// ---------- Arayüz ----------
let SECIM = null;
function ciz() {
  BIRIM.clear(); // seçilen fotoğraf vb. değişmiş olabilir
  let h = "";
  const sayilar = {};
  PAKETLER.forEach((b) => {
    const sayfalar = b.f();
    sayilar[b.id] = sayfalar.length;
    h += '<div class="bolum' + (SECIM.has(b.id) ? "" : " gizli") + '" data-bolum="' + b.id + '">' + sayfalar.join("") + "</div>";
  });
  $("sayfalar").innerHTML = h;
  if (OLCER) OLCER.innerHTML = ""; // ölçüm hücresi baskıya girmesin
  const eksik = eksikKodlar(), ku = $("kodUyari");
  if (ku) {
    ku.classList.toggle("gizli", !eksik.length);
    ku.textContent = eksik.length ? "⚠ " + (eksik.length === takimNolari().length ? "Lider kodları" : "Takım " + eksik.join(", ") + " lider kodu") +
      " yüklenemedi. Lider kartlarını bu hâlde BASMAYIN: sayfayı yenileyin (internet bağlantısını kontrol edin)." : "";
  }
  const toplam = PAKETLER.filter((b) => SECIM.has(b.id)).reduce((s, b) => s + sayilar[b.id], 0);
  $("secim").innerHTML = PAKETLER.map((b) => '<label><input type="checkbox" data-id="' + b.id + '"' + (SECIM.has(b.id) ? " checked" : "") + "> " +
    E(b.ad) + " <small>(" + sayilar[b.id] / 2 + " A4 kâğıt, arkalı önlü)</small></label>").join("") + "<label><b>Seçili: " + toplam / 2 + " A4 kâğıt = " + toplam + " sayfa (ön + arka)</b></label>";
  $("secim").querySelectorAll("input").forEach((i) => (i.onchange = () => { i.checked ? SECIM.add(i.dataset.id) : SECIM.delete(i.dataset.id); ciz(); }));
}
function fotoOku(inp, tur) {
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { FOTO[tur] = r.result; ciz(); };
    r.readAsDataURL(f);
  };
}
function baslat() {
  $("kilit").classList.add("gizli");
  $("arac").classList.remove("gizli");
  const q = new URLSearchParams(location.search).get("paket");
  SECIM = new Set(q ? q.split(",") : PAKETLER.map((b) => b.id));
  const tq = new URLSearchParams(location.search).get("takim");
  TAKIM_SECIM = tq ? tq.split(",").map((x) => x.trim()).filter((x) => VERI.rotalar[x]) : null;
  FOTO.iz = (VERI.istasyonlar.iz || {}).gorsel || null;
  fotoOku($("fotoYol"), "iz");
  $("yazdirBtn").onclick = () => window.print();
  $("hepsi").onclick = () => { SECIM = new Set(PAKETLER.map((b) => b.id)); ciz(); };
  $("hicbiri").onclick = () => { SECIM = new Set(); ciz(); };
  ciz();
  document.body.dataset.hazir = "1";
}
function yaziTipleri() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const ornek = "Aa Яя Şş";
  return Promise.all(["400 10pt Nunito", "600 10pt Nunito", "700 10pt Nunito", "800 10pt Nunito", "600 10pt 'Cormorant Garamond'", "700 10pt 'Cormorant Garamond'"].map((f) => document.fonts.load(f, ornek).catch(() => null)));
}

(async function () {
  try {
    await veriYukle();
    const r = await fetch("materyal.json?t=" + Date.now());
    M = await r.json();
    await yaziTipleri();
  } catch (e) {
    document.body.innerHTML = "<p style='padding:24px'>data.json / materyal.json yüklenemedi.</p>";
    return;
  }
  SITE = (VERI.etkinlik.site_url || location.origin + location.pathname.replace(/[^/]*$/, "")).replace(/\/?$/, "/");
  if (await yoneticiOturumu()) { baslat(); return; }
  pinFormuBagla($("kilitForm"), async () => {
    let ok = false;
    try { ok = await yoneticiDogrula($("kilitPin").value); } catch (e2) { $("kilitHata").textContent = "Bağlantı hatası"; return; }
    if (!ok) { $("kilitHata").textContent = "PIN yanlış"; return; }
    baslat();
  });
  $("kilitPin").focus();
})();
