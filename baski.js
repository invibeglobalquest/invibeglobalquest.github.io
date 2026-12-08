// Baskı paketi: data.json + materyal.json'dan yazdırılabilir A4 sayfalar üretir
"use strict";
GUVEN.anahtar = "kv_oturum_y";

let M = null, SITE = "";
const FOTO = { iz: null }; // data.json'daki görev fotoğrafı (Görev 5 eski fotoğraf); sayfada başkası seçilebilir
const E = esc;
// Dil modu: "iki" = Rusça + Türkçe (organizatör için), "ru" = yalnızca Rusça (oyunculara basılacak set).
// Türkçe yalnızca oyunun kendisi olduğu yerde kalır: tekerlemeler, atasözlerinin aslı, baharatçıya söylenecek adlar.
let RU = false;
function ik(ru, tr, ayrac) { return RU ? ru : ru + (ayrac === undefined ? " · " : ayrac) + tr; }
function trY(html) { return RU ? "" : html; }
function ruKisim(s) { return RU ? String(s).split(" · ")[0] : s; }
// Kâğıt: A6 (varsayılan) = bütün kartlar A6 (105 × 148,5 mm), A4'e 4 kart, kesik çizgilerden kesilir.
// Yazılı kartlar dikey A6; fotoğraflı kartlar yatay A6 (hücrede 90° döndürülür, kesilince yatay kart olur; zarf adı kartla birlikte döner).
// Afişler ve yönetici kapağı A4 kalır. «Büyük» seçeneği eski A5 düzenidir (A4'e 2 kart).
let KUCUK = true;
function a6(h, yatay) { return { h: h, yatay: !!yatay }; }
function a6Sayfalar(kartlar, etiket) {
  const not = ZARF ? "✉ " + ik(ZARF.ru, ZARF.tr) : trY(etiket || "");
  return parcala(kartlar, 4).map((p) => '<section class="sayfa a6-sayfa">' +
    p.map((k) => { const nt = not ? '<div class="a6-not">' + E(not) + "</div>" : "";
      return '<div class="a6' + (k.yatay ? " yatay" : "") + '"><div class="a6-ic">' + k.h + (k.yatay ? nt : "") + "</div>" + (k.yatay ? "" : nt) + "</div>"; }).join("") +
    '<div class="a6"></div>'.repeat(4 - p.length) + "</section>");
}
function kartSayfalari(kartlar, etiket) { return KUCUK ? a6Sayfalar(kartlar.map((h) => a6(h)), etiket) : yarimlar(kartlar, etiket); }
// Uzun içerik (koordinatör kartı, bonus, konuşma metinleri) A6'ya sığdığı kadar bölünür: ölçüm gizli bir hücrede yapılır
let OLCER = null;
function olcer() {
  if (!OLCER) { OLCER = document.createElement("div"); OLCER.className = "olcer"; OLCER.setAttribute("aria-hidden", "true"); document.body.appendChild(OLCER); }
  return OLCER;
}
function sigarMi(h, yatay) {
  olcer();
  OLCER.innerHTML = '<section class="sayfa a6-sayfa"><div class="a6' + (yatay ? " yatay" : "") + '"><div class="a6-ic">' + h + "</div></div></section>";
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
// Zarf düzeninde her sayfanın altında hangi zarfa ait olduğu yazar
let ZARF = null;
function zarfIle(z, f) { ZARF = z; try { return f(); } finally { ZARF = null; } }
function ikiSutun(ru, tr) { return RU ? '<div class="gk-iki tek"><div>' + ru + "</div></div>" : '<div class="gk-iki"><div>' + ru + "</div><div>" + tr + "</div></div>"; }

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
function ist(id) { return VERI.istasyonlar[id]; }
function renk(n) { return M.renkler[(parseInt(n, 10) - 1) % M.renkler.length]; }
function dk(m) { return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); }
// i. noktaya beklenen varış (başlangıçtan dakika)
function beklenen(i) { return i * noktaDk(); }

function sayfa(ic, etiket) {
  return '<section class="sayfa">' + ic + '<div class="alt-not"><span>' + E(VERI.etkinlik.ad.ru) + trY(" · " + E(VERI.etkinlik.ad.tr)) +
    "</span><span>" + (ZARF ? "✉ " + E(ik(ZARF.ru, ZARF.tr)) : trY(E(etiket || ""))) + "</span></div></section>";
}
function yarimlar(parcalar, etiket) {
  return parcala(parcalar, 2).map((p) => sayfa('<div class="iki-yarim"><div>' + p[0] + "</div><div>" + (p[1] || "") + "</div></div>", etiket));
}
function izgara(kartlar, sinif, adet, etiket) {
  return parcala(kartlar, adet).map((p) => sayfa('<div class="izgara ' + sinif + '">' + p.map((k) => "<div>" + k + "</div>").join("") +
    "<div></div>".repeat(adet - p.length) + "</div>", etiket));
}
function yarimBaslik(ru, sag) { return '<div class="yarim-baslik"><h2>' + E(ru) + '</h2><div class="t">' + sag + "</div></div>"; }
function fotoAlan(tur, yukseklik) {
  const src = FOTO[tur];
  return '<div class="foto-alan foto-' + tur + '"' + (yukseklik ? ' style="height:' + yukseklik + 'mm"' : "") + ">" +
    (src ? '<img src="' + src + '" alt="">' : (RU ? "<div>Фото<br><small>(вклейте сюда распечатанную фотографию)</small></div>" : "<div>Фото · Fotoğraf<br><small>(baski.html sayfasında seçin ya da basılı fotoğrafı buraya yapıştırın)</small></div>")) + "</div>";
}

// ---------- Bölümler ----------
function afis() {
  const temiz = SITE.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return [sayfa('<div class="afis cerceve"><div><div class="ust-etiket">' + E(VERI.etkinlik.alt.ru) + "</div>" +
    "<h1>" + E(VERI.etkinlik.ad.ru) + "</h1>" + trY('<div class="alt">' + E(VERI.etkinlik.ad.tr) + "</div>") + "</div>" +
    '<div class="qr">' + qr(SITE) + '</div><div class="url">' + E(temiz) + "</div>" +
    "<div><ol><li>Наведите камеру телефона на QR-код или откройте ссылку.</li>" +
    "<li>Выберите свою команду — увидите маршрут, задания и таймер.</li>" +
    "<li>Точки отмечает только лидер команды по своей личной ссылке.</li></ol>" +
    trY('<div class="tr-blok">Telefon kamerasını QR koda tutun veya linki açın · Takımınızı seçin: rota, görevler ve sayaç · Noktaları yalnızca takım lideri işaretler.</div>') + "</div></div>",
  "Ortak link afişi")];
}

// ortak koordinatör paketinde takım numarası elle yazılır
function takimEt(n) { return n ? "Команда " + E(n) : "Команда № _____"; }
function takimUst(n) {
  const c = renk(n);
  return '<div class="zarf-ust" style="background:' + c.hex + '"><div class="no">' + E(n) + '</div><div><h1>Команда <span class="sayi">' + E(n) + "</span></h1><small>" +
    (RU ? E(c.ru) : "Takım " + E(n) + " · " + E(c.ru) + " / " + E(c.tr)) + "</small></div></div>";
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
// A6 · lider kartı: kişisel link (QR + kod), kurallar. Yalnız liderde kalır.
function liderKart(n) {
  return '<div class="cerceve tk-lider">' + takimUst(n) +
    '<div class="lider-qr"><div class="ust-etiket">' + ik("Личная ссылка лидера", "Lider linki") + "</div>" + liderQr(n) +
    '<div class="tr">' + ik("Код лидера", "Lider kodu") + '</div><div class="uyari">Не передавайте эту ссылку никому: только лидер отмечает точки.</div></div>' +
    '<div class="ust-etiket">Правила</div><ul class="kurallar">' + kurallar() + "</ul></div>";
}
// A6 · rota kartı: noktalar ve planlanan süreler + takım üyeleri için oyun ekranı QR'ı (herkese gösterilebilir)
function rotaKart(n) {
  const r = VERI.rotalar[n];
  let rota = '<li class="uc"><span class="n">◆</span><span><b>Старт:</b> ' + E(VERI.baslangic.ad.ru) + "</span></li>";
  r.forEach((id, i) => {
    const s = ist(id);
    rota += '<li><span class="n">' + (i + 1) + "</span><span><b>" + E(s.baslik.ru) + '</b><small>' + E(s.yer.ru) + '</small></span><span class="sure">+' + dk(beklenen(i)) + "</span></li>";
  });
  rota += '<li class="uc"><span class="n">◆</span><span><b>Финал:</b> ' + E(VERI.baslangic.ad.ru) + '</span><span class="sure">+' + dk(beklenen(r.length)) + "</span></li>";
  return '<div class="cerceve tk-rota">' + takimUst(n) + '<div class="ust-etiket">' + ik("Ваш маршрут · время от старта", "Rotanız · başlangıçtan süre") + '</div><ol class="rota-l">' + rota + "</ol>" +
    '<div class="uye-qr"><div class="qr">' + qr(SITE + "?t=" + n) + "</div><div><b>Участникам команды: ваш экран игры</b><br>Отсканируйте — увидите маршрут, задания и таймер.</div></div></div>";
}
function zarfKarti(n) {
  {
    const c = renk(n), r = VERI.rotalar[n], izle = SITE + "?t=" + n;
    let rota = '<li class="uc"><span class="n">◆</span><span><b>Старт:</b> ' + E(VERI.baslangic.ad.ru) + "</span></li>";
    r.forEach((id, i) => {
      const s = ist(id);
      rota += '<li><span class="n">' + (i + 1) + "</span><span><b>" + E(s.baslik.ru) + "</b><small>" + E(s.yer.ru) +
        " · план +" + dk(beklenen(i)) + "–" + dk(beklenen(i + 1)) + "</small></span></li>";
    });
    rota += '<li class="uc"><span class="n">◆</span><span><b>Финал:</b> ' + E(VERI.baslangic.ad.ru) + "</span></li>";
    return sayfa('<div class="zarf-ust" style="background:' + c.hex + '"><div class="no">' + E(n) + "</div><div><h1>Команда <span class=\"sayi\">" + E(n) + "</span>" +
      "</h1><small>" + (RU ? E(c.ru) : "Takım " + E(n) + " · " + E(c.ru) + " / " + E(c.tr)) + "</small></div></div>" +
      '<div class="zarf-govde"><div class="lider-qr"><div class="ust-etiket">Личная ссылка лидера</div>' + liderQr(n) +
      '<div class="tr">' + ik("Код лидера", "Lider kodu") + "</div>" +
      '<div class="uyari">Не передавайте эту ссылку никому: только лидер отмечает точки.</div></div>' +
      '<div><div class="ust-etiket">' + ik("Ваш маршрут", "Rotanız") + '</div><ol class="rota-l">' + rota + "</ol></div></div>" +
      '<div class="zarf-alt"><div><div class="ust-etiket">Правила</div><ul>' +
      "<li>На каждую точку — " + noktaDk() + " минут: дорога и задание вместе.</li>" +
      "<li>На точке лидер нажимает «Мы на точке» — это отметка о прибытии.</li>" +
      "<li>После задания лидер загружает фото команды с наградой — точка завершена.</li>" +
      "<li>Бонусы — по пути или после основных заданий; за них и за успехи — алмазы (1 алмаз = 1 000).</li></ul></div>" +
      '<div class="uye-qr"><div class="qr">' + qr(izle) + "</div>Участникам команды: ваш экран игры</div></div>",
    "Takım zarfı " + n);
  }
}

// fotoğraf görevi: A6'da yatay kart (büyük kâğıtta yarım sayfa)
// koordinatör takıma gösterir ve takımın çektiği fotoğrafı bununla karşılaştırır
function eskifotoKart(n) {
  const s = ist("iz");
  const ru = "Передайте команде (фото есть и в приложении). Команда находит место и повторяет снимок точь-в-точь: та же точка, тот же ракурс, 9 человек на тех же местах и в тех же позах. Совпало — лидер загружает снимок как фото с наградой, а эта фотография остаётся у команды как артефакт.";
  const tr = "Takıma verin (fotoğraf uygulamada da var). Takım yeri bulur ve fotoğrafı aynı noktadan, aynı açıyla, 9 kişi aynı yerlerde ve aynı pozlarda birebir yeniden çeker. Tutarsa lider ödül fotoğrafı olarak yükler; bu fotoğraf artefakt olarak takımda kalır.";
  const et = ik("Старинная фотография", "Eski fotoğraf");
  if (KUCUK) return '<div class="cerceve fk">' + yarimBaslik(s.baslik.ru, et + " · " + takimEt(n)) + fotoAlan("iz") +
    "<p>" + ru + "</p>" + trY('<p class="tr">' + tr + "</p>") + "</div>";
  return '<div class="cerceve">' + yarimBaslik(s.baslik.ru, et + "<br>" + takimEt(n)) +
    '<p class="giris">' + ru + "</p>" + fotoAlan("iz", 76) + trY('<p class="tr" style="margin-top:2mm">' + tr + "</p>") + "</div>";
}

// A6 · yatay: çekim noktasının bugünkü hâli, yalnız koordinatör için (eski fotoğraf kartından sonra)
function izBugunKart() {
  const s = ist("iz");
  return '<div class="cerceve fk">' + yarimBaslik(s.baslik.ru, ik("Точка съёмки сегодня", "Çekim noktası bugün") + " · " + ik("только для координатора", "yalnız koordinatör")) +
    '<div class="fk-govde"><div class="foto-alan"><img src="' + E(s.bugun_gorsel) + '" alt=""></div><div><p>' +
    ik("Так место старинного снимка выглядит сегодня. По нему вы узнаете точку и поможете команде, если она ищет не там.", "Eski fotoğrafın çekildiği yer bugün böyle görünüyor. Noktayı bununla tanır, takım yanlış yerde ararsa yardım edersiniz.") +
    '</p><p class="tr" style="margin-top:2mm">' + ik("Команде не показывайте: место она находит сама по старинной фотографии.", "Takıma göstermeyin: yeri eski fotoğraftan kendisi bulur.") + "</p></div></div></div>";
}
// Simitçi: Türkçe cümle, her kelimenin altında okunuşu (kişi başı en fazla bir kelime).
// Kartlar ajan Murat'ta (yönetici zarfında 10 adet; n === false → takım satırı yok)
function simitKart(n) {
  const c = M.simit_cumle;
  return '<div class="cerceve">' + yarimBaslik(ist("simit").baslik.ru, ik("Продавец симитов", "Simitçi") + (n === false ? "" : "<br>" + takimEt(n))) +
    '<p class="giris">Тайная фраза для продавца. Каждый говорит <b>не больше одного слова</b>: распределите слова и скажите фразу по цепочке, затем купите симиты. 3 попытки; с первой — алмаз.</p>' +
    '<div class="cumle">' + c.kelimeler.map((k, i) => '<div><span class="no">' + (i + 1) + '</span><b>' + E(k[0]) + "</b><small>" + E(k[1]) + "</small></div>").join("") + "</div>" +
    '<p class="tr" style="margin-top:2mm">' + E(c.ru) + "</p>" +
    trY('<p class="tr">Her kişi en fazla bir kelime söyler; cümleden sonra simit alın ve vedalaşın.</p>') + "</div>";
}

// büyük kâğıt: konuşma metni sığdığı kadar A4 sayfaya bölünür (Rusça paragraflar, ardından Türkçesi)
function metinSayfalari(baslik, trBaslik, ruEtiket, ru, tr, etiket) {
  const p = (s) => '<p class="' + (/^\(/.test(s) ? "sahne" : "") + '">' + E(s) + "</p>";
  const bloklar = ru.map((x) => ["ru", p(x)]).concat(RU ? [] : tr.map((x, i) => ["tr", (i === 0 ? '<div class="ust-etiket">Türkçesi</div>' : "") + p(x)]));
  const kisim = (g, k, sinif) => g.some((b) => b[0] === k) ? '<div class="' + sinif + '">' + g.filter((b) => b[0] === k).map((b) => b[1]).join("") + "</div>" : "";
  const sar = (i, n, g) => '<div class="metin"><div class="ust-etiket">' + E(RU ? ruEtiket : trBaslik) + sira(i, n) + "</div>" + (i === 1 ? "<h1>" + E(baslik) + "</h1>" : "") +
    kisim(g, "ru", "ru") + kisim(g, "tr", "tr-b") + "</div>";
  return bol(sar, bloklar).map(([i, n, g]) => sayfa(sar(i, n, g), etiket));
}
// blokları sayfalara böl: sar(i, n, grup) tam sayfa içeriği; sığmayan blok yeni sayfaya geçer → [i, n, grup]
function bol(sar, bloklar) {
  const gruplar = [];
  let g = [];
  bloklar.filter(Boolean).forEach((b) => { if (g.length && !sayfaSigarMi(sar(gruplar.length + 1, 9, g.concat([b])))) { gruplar.push(g); g = [b]; } else g.push(b); });
  if (g.length) gruplar.push(g);
  return gruplar.map((g, i) => [i + 1, gruplar.length, g]);
}
function metinKartlari(baslik, trBaslik, ruEtiket, ru, tr) {
  const p = (x, t) => '<p class="' + (/^\(/.test(x) ? "sahne" : "") + (t ? " trp" : "") + '">' + E(x) + "</p>";
  const ruK = akis((i, n) => '<div class="ust-etiket">' + E(ruEtiket) + sira(i, n) + "</div>" + (i === 1 ? "<h1>" + E(baslik) + "</h1>" : ""), ru.map((x) => p(x)), "metin-k");
  if (RU) return ruK;
  return ruK.concat(akis((i, n) => '<div class="ust-etiket">' + E(trBaslik) + " · Türkçesi" + sira(i, n) + "</div>", tr.map((x) => p(x, true)), "metin-k"));
}
const SUNUCU = ["Тень Цистерны: слово на старте", "Başlangıç · Sarnıcın Gölgesi", "Тень Цистерны · старт"];
const FINAL = ["Финал: Тень и Гевхерли Ханым", "Final · Gölge ve Gevherli Hanım", "Финал · Тень Цистерны и Гевхерли Ханым"];
function sunucuKartlari() { return metinKartlari(SUNUCU[0], SUNUCU[1], SUNUCU[2], M.sunucu.ru, M.sunucu.tr); }
function finalKartlari() { return metinKartlari(FINAL[0], FINAL[1], FINAL[2], M.final.ru, M.final.tr); }
function sunucu() { return KUCUK ? a6Sayfalar(sunucuKartlari(), "Sunucu metni") : metinSayfalari(SUNUCU[0], SUNUCU[1], SUNUCU[2], M.sunucu.ru, M.sunucu.tr, "Sunucu metni"); }
function final() { return KUCUK ? a6Sayfalar(finalKartlari(), "Final metni") : metinSayfalari(FINAL[0], FINAL[1], FINAL[2], M.final.ru, M.final.tr, "Final metni"); }

function ozelBolum(id) {
  switch (id) {
    case "dikilitas":
      return '<div class="cevap" style="margin-top:4mm"><b>' + ik("Ответ", "Cevap") + ":</b> " + E(M.sifre.mesaj) + trY(' <span class="tr">(' + E(M.sifre.anlam || "") + ")</span>") + cevapSimgeleri() + '<span class="tr">' + ik("Плакат «Послание обелиска» (в вашем конверте) покажите команде у ограды, не прикрепляйте к памятнику.", "Zarfınızdaki afişi takıma parmaklığın yanında gösterin, anıta yapıştırmayın.") + "</span></div>";
    case "canta": return cantaIpuclari();
    case "baharat":
      return '<div class="cevap" style="margin-top:4mm"><b>' + ik("Рецепт", "Tarif") + ":</b> " + M.baharatlar.map((b) => E(b.ru) + " " + b.g + " г").join(", ") + " = " + baharatToplam() + " г</div>";
    case "amfi": return '<p class="kutu-not" style="margin-top:4mm">' + ik("Легенду и пословицы на точке читает ведущий задания (у него свой список). Если ведущего нет — читайте сами по спискам на следующих карточках: пословицы (1–9 из сценария, дальше запасные) и скороговорки. Бонус: 3 скороговорки на выбор команды — 1 алмаз, его выдаёте вы.", "Hikâyeyi ve atasözlerini noktada görev sunucusu okur (listesi kendisinde). Sunucu yoksa sonraki kartlardaki listelerden siz okuyun: atasözleri (1–9 senaryodan, sonrakiler yedek) ve tekerlemeler. Bonus: takımın seçtiği 3 tekerleme — 1 elmas, siz verirsiniz.") + "</p>";
    case "simit": return '<div class="cevap" style="margin-top:4mm"><b>' + ik("Фраза", "Cümle") + ":</b> " + E(M.simit_cumle.kelimeler.map((k) => k[0]).join(" ")) + '<br><span class="tr">' + E(M.simit_cumle.ru) + "</span>" +
      '<br><span class="tr">' + ik("Конверт с фразой и монеты — у агента Мурата: он встречает команду на месте.", "Cümle zarfı ve altın paralar ajan Murat'ta: takımı noktada o karşılar.") + "</span></div>";
    // A6'da eski fotoğraf ve bugünkü hâl hemen arkadaki yatay kartlarda (talimat da orada): not gerekmez
    case "iz": return KUCUK ? "" : '<p class="kutu-not" style="margin-top:4mm">' + ik("Сверьте со старинной фотографией (следующая карточка): точка, ракурс, 9 человек, места и позы.", "Sonraki karttaki eski fotoğrafla karşılaştırın: nokta, açı, 9 kişi, yerler ve pozlar.") + "</p>" +
      // koordinatör için çekim noktasının bugünkü hâli (oyunculara gösterilmez); A6'da ayrı yatay kart (izBugunKart)
      (ist("iz").bugun_gorsel ? '<figure class="iz-bugun"><img src="' + E(ist("iz").bugun_gorsel) + '" alt=""><figcaption>' + ik("Точка съёмки сегодня", "Çekim noktası bugün") + "</figcaption></figure>" : "");
    case "ziyafet":
      return '<p class="kutu-not" style="margin-top:4mm">' + ik("Ответы (10 продуктов и ингредиенты) — в дегустационной карточке (следующая карточка): отмечайте там верные ответы, команде не показывайте.",
        "Cevaplar (10 ürün ve içindekiler) sonraki karttaki tadım kartında: doğruları orada işaretleyin, takıma göstermeyin.") + "</p>";
    case "oyun": return ""; // oyunlar: A6'da oyunBloklari(), büyük baskıda ayrı sayfa (oyunlarSayfasi)
    default: return "";
  }
}
// Gölgeyle Oyun: oyunlar masada, ayrı kart basılmaz; oynanacak oyunlar kurallarıyla koordinatör kartında (Gölge için yönetici zarfında bir kopya)
function oyunBloklari() {
  return ["<h3>" + ik("Игры", "Oyunlar") + "</h3>"].concat(M.oyunlar.map((o, i) =>
    '<div class="oyn"><b>' + (i + 1) + ". " + E(o.ru.ad) + "</b>" + trY(' <span class="tr">· ' + E(o.tr.ad) + "</span>") + " — " + E(o.ru.kural) +
    trY('<div class="tr-k">' + E(o.tr.kural) + "</div>") +
    (o.ipucu ? '<div class="ipucu">' + E(o.ipucu.ru) + trY(' <span class="tr">' + E(o.ipucu.tr) + "</span>") + "</div>" : "") +
    (o.bulmaca ? '<div class="kibrit">' + o.bulmaca.map((b) => '<span class="s">' + E(b.soru) + "</span><span>→ <b>" + E(b.cevap) + "</b></span>").join("") + "</div>" : "") + "</div>"));
}
// Büyük baskı: oyunlar ayrı sayfada, iki sütun (RU | TR)
function oyunlarSayfasi() {
  const s = ist("oyun");
  const kibrit = (o) => o.bulmaca ? '<div class="kibrit">' + o.bulmaca.map((b) => '<span class="s">' + E(b.soru) + "</span><span>→ <b>" + E(b.cevap) + "</b></span>").join("") + "</div>" : "";
  const dil = (d) => M.oyunlar.map((o, i) => '<div class="oyn"><b>' + (i + 1) + ". " + E(o[d].ad) + "</b> — " + E(o[d].kural) +
    (o.ipucu ? '<div class="ipucu">' + E(o.ipucu[d]) + "</div>" : "") + kibrit(o) + "</div>").join("");
  const g = M.gorevli.oyun || {};
  return sayfa('<div class="gk"><div class="gk-ust"><div><div class="ust-etiket">' + ik("Карточка координатора · игры", "Koordinatör kartı · oyunlar") + "</div><h1>" + E(s.baslik.ru) + "</h1>" + trY("<h2>" + E(s.baslik.tr) + "</h2>") + "</div></div>" +
    ikiSutun("<h3>Игры</h3>" + dil("ru"), '<h3>Oyunlar</h3><div class="tr-k">' + dil("tr") + "</div>") +
    (g.puan ? ikiSutun("<h3>Награды и алмазы</h3><p>" + E(g.puan.ru) + "</p>", '<h3>Ödül ve elmas</h3><p class="tr-k">' + E(g.puan.tr) + "</p>") : "") + "</div>",
    "Koordinatör kartı · " + s.baslik.tr + " · oyunlar");
}
// Çantacı: koordinatörün okuyacağı üç ipucu (ilki ilk denemeden önce) ve senaryodaki fotoğrafa göre cevap
function cantaIpuclari() {
  const satirlar = (x) => x.split(" / ").map(E).join("<br>");
  return "<h3>" + ik("Подсказки — читайте по одной", "İpuçları — birer birer okuyun") + '</h3><ol class="cevaplar">' + (M.canta_ipuclari || []).map((p) =>
    "<li>" + satirlar(p.ru) + trY('<br><span class="tr">' + satirlar(p.tr) + "</span>") + "</li>").join("") + "</ol>" +
    (M.canta_cevap ? '<p class="kutu-not">' + E(ik(M.canta_cevap.ru, M.canta_cevap.tr)) + "</p>" : "");
}
// Kedi bonusu: koordinatörün kontrolü için 8 tür (küçük örnek fotoğraf, ad, işaret kutusu); A6'da iki blok (kart sonunda bölünebilsin)
function kediListesi(id, buyuk) {
  const l = (VERI.yol_gorevleri[id] || {}).kediler;
  if (!l) return [];
  const sat = (c, i) => '<div class="kl-sat"><span class="kl-no">' + (i + 1) + '</span><img class="kl-foto" src="' + E(c.foto) + '" alt=""><div class="kl-ic"><b>' + E(c.ad.ru) + "</b>" +
    trY(" · " + E(c.ad.tr)) + "<small>" + E(c.not.ru) + "</small></div><span class=\"kare\"></span></div>";
  const not = '<p class="tr">' + ik("Фото каждого вида — в приложении под своим образцом (экран игры команды). Отметьте найденных; все 8 — 1 алмаз.",
    "Her türün fotoğrafı uygulamada kendi örneğinin altında (takımın oyun ekranı). Bulunanları işaretleyin; 8'i tamam → 1 elmas.") + "</p>";
  const bas = "<h3>" + ik("8 видов котов", "8 kedi türü") + "</h3>";
  if (buyuk) return [bas + '<div class="kedi-l">' + l.map(sat).join("") + "</div>" + not];
  return [bas + l.slice(0, 4).map(sat).join(""), l.slice(4).map((c, i) => sat(c, i + 4)).join("") + not];
}
function bonusCevap(id) {
  const c = (M.bonus_cevap || {})[id];
  return c ? '<p class="kutu-not"><b>' + E(ik(c.ru, c.tr)) + "</b></p>" : "";
}
// koordinatörün kontrolü için cevabın simgeleri (afişteki sırayla)
function cevapSimgeleri() {
  const { harita } = sifreParca();
  return '<div class="cevap-simge">' + Array.from(M.sifre.mesaj.replace(/\s+/g, "")).map((h) => "<span>" + (harita[h] ? simge(harita[h], 0.06, 9) : "") + "<b>" + E(h) + "</b></span>").join("") + "</div>";
}
function baharatToplam() { return M.baharatlar.reduce((t, b) => t + b.g, 0); }
// A6 koordinatör kartı (bir nokta): başlık her kartta, içerik sığdığı kadar bölünür (Rusça setinde genellikle 2 kart)
// no: takımın rotasındaki sıra (koordinatör zarfında "3/10")
function noktaKartlari(id, no) {
  const s = ist(id), g = M.gorevli[id] || {};
  const li = (a) => a.map((x) => "<li>" + E(x) + "</li>").join("");
  const bas = (i, n) => '<div class="gk-ust"><div><div class="ust-etiket">' + (no ? '<span class="k-no">№' + no + "</span> " : "") + ik("Карточка координатора", "Koordinatör kartı") + sira(i, n) + "</div><h1>" + E(s.baslik.ru) + "</h1>" +
    (i === 1 ? trY("<h2>" + E(s.baslik.tr) + "</h2>") + '<div class="yer">' + ik(E(s.yer.ru), E(s.yer.tr)) + "</div>" : "") + "</div>" +
    (i === 1 ? '<div class="art-k"><div class="ust-etiket">Артефакт</div><b>' + E(s.artefakt.ru) + "</b>" + trY('<div class="tr">' + E(s.artefakt.tr) + "</div>") + "</div>" : "") + "</div>";
  const bloklar = [
    '<h3>Легенда — прочитайте команде</h3><p class="efsane">' + E(s.hikaye.ru) + "</p>",
    "<h3>Задание</h3><ul>" + li(s.gorev.ru) + "</ul>" + (s.kosul ? '<p class="kutu-not">' + E(s.kosul.ru) + "</p>" : ""),
    RU ? "" : '<h3>Görev</h3><ul class="tr-k">' + li(s.gorev.tr) + "</ul>" + (s.kosul ? '<p class="kutu-not tr-k">' + E(s.kosul.tr) + "</p>" : ""),
    ...(id === "oyun" ? oyunBloklari() : []),
    g.malzeme ? "<h3>Реквизит" + trY(" · Malzeme") + "</h3><p>" + E(g.malzeme.ru) + "</p>" + trY('<p class="tr-k">' + E(g.malzeme.tr) + "</p>") : "",
    g.puan ? "<h3>Награды и алмазы" + trY(" · Ödül ve elmas") + "</h3><p>" + E(g.puan.ru) + "</p>" + trY('<p class="tr-k">' + E(g.puan.tr) + "</p>") : "",
    id === "oyun" ? "" : ozelBolum(id)
  ];
  return akis(bas, bloklar, "gk");
}
// Büyük kâğıt: bir noktanın koordinatör kartı tam sayfa, sığmazsa devam sayfası (oyunlarda kurallar ayrı sayfa)
function noktaSayfalari(id, no) {
  const s = ist(id), g = M.gorevli[id] || {};
  const li = (a) => a.map((x) => "<li>" + E(x) + "</li>").join("");
  const bas = (i, n) => '<div class="gk-ust"><div><div class="ust-etiket">' + (no ? '<span class="k-no">№' + no + "</span> " : "") + ik("Карточка координатора", "Koordinatör kartı") + sira(i, n) + "</div><h1>" + E(s.baslik.ru) +
    "</h1>" + (i === 1 ? trY("<h2>" + E(s.baslik.tr) + "</h2>") + '<div class="yer">' + ik(E(s.yer.ru), E(s.yer.tr)) + "</div>" : "") + "</div>" +
    (i === 1 ? '<div style="text-align:right;max-width:55mm"><div class="ust-etiket">Артефакт</div><b>' + E(s.artefakt.ru) + "</b>" + trY('<div class="tr">' + E(s.artefakt.tr) + "</div>") + "</div>" : "") + "</div>";
  const bloklar = [
    '<h3>Легенда — прочитайте команде</h3><p class="efsane">' + E(s.hikaye.ru) + "</p>",
    ikiSutun("<h3>Задание</h3><ul>" + li(s.gorev.ru) + "</ul>" + (s.kosul ? '<p class="kutu-not" style="margin-top:2mm">' + E(s.kosul.ru) + "</p>" : ""),
      '<h3>Görev</h3><ul class="tr-k">' + li(s.gorev.tr) + "</ul>" + (s.kosul ? '<p class="kutu-not tr-k" style="margin-top:2mm">' + E(s.kosul.tr) + "</p>" : "")),
    g.malzeme ? ikiSutun("<h3>Реквизит</h3><p>" + E(g.malzeme.ru) + "</p>", '<h3>Malzeme</h3><p class="tr-k">' + E(g.malzeme.tr) + "</p>") : "",
    g.puan ? ikiSutun("<h3>Награды и алмазы</h3><p>" + E(g.puan.ru) + "</p>", '<h3>Ödül ve elmas</h3><p class="tr-k">' + E(g.puan.tr) + "</p>") : "",
    ozelBolum(id)
  ];
  const sar = (i, n, b) => '<div class="gk">' + bas(i, n) + b.join("") + "</div>";
  return bol(sar, bloklar).map(([i, n, b]) => sayfa(sar(i, n, b), "Koordinatör kartı · " + s.baslik.tr)).concat(id === "oyun" ? [oyunlarSayfasi()] : []);
}



// Şifre simgesi: x = [harf, svg dosyası, kaynak genişlik px, kaynak yükseklik px]; simgeler kaynaktaki boy oranlarıyla basılır
function simge(x, mmPx, enFazla) {
  const y = Math.min(x[3] * mmPx, enFazla || 999);
  return '<img src="' + E(x[1]) + '" alt="" style="height:' + y.toFixed(1) + 'mm">';
}
function sifreParca() {
  const harita = {};
  M.sifre.alfabe.forEach((x) => (harita[x[0]] = x));
  const alfabe = '<div class="alfabe">' + M.sifre.alfabe.map((x) => '<div><span class="h">' + simge(x, KUCUK ? 0.072 : 0.085, KUCUK ? 9.6 : 11) + '</span><span class="l">' + E(x[0]) + "</span></div>").join("") + "</div>";
  const kelimeler = M.sifre.mesaj.split(/\s+/);
  const kutular = '<div class="kutular">' + kelimeler.map((k) => '<div class="kelime">' + "<span></span>".repeat(Array.from(k).length) + "</div>").join("") + "</div>";
  return { harita, alfabe, kutular, kelimeler };
}
function sifreKart(n) {
  const { alfabe, kutular } = sifreParca();
  return '<div class="cerceve">' + yarimBaslik("Послание из прошлого", "Египетский обелиск<br>" + takimEt(n)) +
    '<p class="giris">Последнее слово Гевхерли зашифровано древними символами. Расшифруйте послание обелиска по этому алфавиту, запишите слово на листке и сверните — в финале свёрток кладут в сундук.</p>' +
    alfabe + '<div class="ust-etiket">' + ik("Ваш ответ", "Cevabınız") + "</div>" + kutular +
    trY('<p class="tr" style="margin-top:2mm">Mesajı bu alfabeyle çözün; kelimeyi kâğıda yazıp rulo yapın.</p>') + "</div>";
}
function sifreAfisi() {
  const { harita, kelimeler } = sifreParca();
  return sayfa('<div class="mesaj-afis cerceve"><div class="ust-etiket">' + ik("Египетский обелиск", "Dikilitaş") + "</div><h1>Послание обелиска</h1>" +
    trY('<div class="tr">Dikilitaşın mesajı</div>') + '<div class="kelimeler">' +
    kelimeler.map((k) => "<div>" + Array.from(k).map((h) => (harita[h] ? simge(harita[h], 0.29) : E(h))).join("") + "</div>").join("") + "</div>" +
    "<p>Расшифруйте послание с помощью шифр-карточки — её выдаёт координатор.</p>" + trY('<p class="tr">Koordinatörün verdiği şifre kartındaki alfabeyle mesajı çözün.</p>') + "</div>", "Dikilitaş mesajı (afiş)");
}

function baharatKart(n) {
  const satirlar = M.baharatlar.map((b, i) => "<tr><td>" + (i + 1) + "</td><td><b>" + E(b.ru) + '</b></td><td class="tr">' + E(b.tr) + '</td><td class="g">' + b.g + ' г</td><td><span class="kare"></span></td></tr>').join("");
  // Türkçe adlar Rusça sette de kalır: oyuncular baharatçıya bu adları söyler
  return '<div class="cerceve">' + yarimBaslik("Последний рецепт Гевхерли", ik("Лавка специй", "Baharatçı") + "<br>" + takimEt(n)) +
    '<p class="giris" style="margin-bottom:1mm">Один участник — одна специя: отмерьте на весах и смешайте. Общий вес — <b>ровно ' + baharatToplam() + ' граммов</b>: точно — баночка и алмаз, ошибка до 10 г — только баночка.</p>' +
    '<table class="liste-tablo sik"><thead><tr><th>№</th><th>Специя</th><th>' + (RU ? "По-турецки (для продавца)" : "Baharat") + '</th><th style="text-align:right">Вес</th><th>✓</th></tr></thead><tbody>' + satirlar +
    '<tr><td></td><td colspan="2"><b>' + ik("Итого", "Toplam") + "</b>" + trY(' <span class="tr">(her baharatı tartıp karıştırın; toplam tam ' + baharatToplam() + ' g)</span>') + '</td><td class="g">' + baharatToplam() + ' г</td><td></td></tr></tbody></table></div>';
}

function alisverisKart(n) {
  const satirlar = M.alisveris.kalemler.map((k) => '<tr><td><span class="kare"></span></td><td><b>' + E(k.ru) + "</b>" + trY('<br><span class="tr">' + E(k.tr) + "</span>") +
    '</td><td class="yaz" style="width:46%"></td><td class="yaz" style="width:16%"></td></tr>').join("");
  return '<div class="cerceve">' + yarimBaslik("Торг с судьбой", ik("Базар Араста", "Arasta Çarşısı") + "<br>" + takimEt(n)) +
    '<p class="giris">Купите пять предметов-символов. Бюджет команды: <b>' + E(M.alisveris.butce) + "</b>. Торговаться можно и нужно, выходить за бюджет нельзя. Объясните координатору, почему каждый предмет подходит. Быстрее 10 минут — алмаз.</p>" +
    '<table class="liste-tablo"><thead><tr><th>✓</th><th>' + ik("Категория", "Kategori") + "</th><th>" + ik("Что купили", "Ne aldınız") + "</th><th>Цена, TL</th></tr></thead><tbody>" + satirlar + "</tbody></table>" +
    '<p style="margin-top:3mm;font-weight:800">' + ik("Итого потрачено", "Toplam") + ": ____________ TL</p></div>";
}

// A6 · koordinatör tadım kartı (Gevherli'nin Son Ziyafeti, Palude): 10 ürün + içindekiler; koordinatör doğruları işaretler.
// Lider de oyuncu olduğu için cevaplar yalnız koordinatörde (koordinatör zarfı, Palude kartından hemen sonra).
function tadimMenu() { return ist("ziyafet").menu || []; }
// tek = true: bölmeden tek kart (büyük kâğıt: yarım A4 sayfa geniş, hepsi sığar)
function tadimKart(n, tek) {
  const m = tadimMenu(), z = ist("ziyafet");
  // ince şerit (tam başlık 10 satırı tek karta sığdırmıyordu); ortak pakette takım no elle yazılır
  const bas = (i, k) => serit() +
    '<div class="td-bas"><div class="ust-etiket">' + ik("Дегустация — карточка координатора", "Koordinatör tadım kartı") + sira(i, k) + "</div>" +
    (i === 1 ? "<h2>" + E(z.baslik.ru) + "</h2>" + trY('<div class="tr">' + E(z.baslik.tr) + " · " + E(z.yer.tr) + "</div>") : "") + "</div>";
  const satir = (u, i) => '<div class="td-sat"><span class="td-no">' + (i + 1) + "</span>" + (u.foto ? '<img class="td-foto" src="' + E(u.foto) + '" alt="">' : "") +
    '<div class="td-ic"><b>' + E(u.ad.ru) + "</b>" + trY(' <span class="tr">· ' + E(u.ad.tr) + "</span>") + "<small>" + E(u.icerik.ru) + "</small>" +
    trY('<small class="tr">' + E(u.icerik.tr) + "</small>") + '</div><span class="kare"></span></div>';
  const bloklar = [
    '<p class="giris">Только для координатора — команде не показывайте. Все пробуют с завязанными глазами 1 минуту, затем по очереди называют главный ингредиент. Верно — ✓.</p>' +
      trY('<p class="tr">Yalnızca koordinatör için — takıma göstermeyin. Herkes gözü bağlı 1 dakika tadar, sonra sırayla ana malzemeyi söyler. Doğruysa ✓ koyun.</p>'),
    ...m.map(satir),
    '<div class="td-sonuc"><b>' + ik("Верно", "Doğru") + ": ______ / " + m.length + "</b><span>" + ik("≥ 5 — жемчужина · 8 — 1 алмаз · 10 — 2 алмаза", "≥ 5 inci · 8 → 1 elmas · 10 → 2 elmas") + "</span></div>" +
      '<p class="tr">' + ik("Результат перенесите в лист команды.", "Sonucu takım kontrol listesine yazın.") + "</p>"
  ];
  // büyük kâğıtta ürünler iki sütun
  return tek ? '<div class="cerceve td td-tek">' + bas(1, 1) + bloklar[0] + '<div class="td-liste">' + bloklar.slice(1, -1).join("") + "</div>" + bloklar[bloklar.length - 1] + "</div>" : akis(bas, bloklar, "td");
}

function bonusKartlari() {
  return Object.keys(VERI.yol_gorevleri).reduce((a, id) => {
    const g = VERI.yol_gorevleri[id];
    const bas = (i, n) => '<div class="gk-ust"><div><div class="ust-etiket">' + ik("Бонус · карточка координатора", "Bonus · koordinatör kartı") + sira(i, n) + "</div><h1>" + E(g.baslik.ru) + "</h1>" +
      (i === 1 ? trY("<h2>" + E(g.baslik.tr) + "</h2>") : "") + "</div></div>";
    return a.concat(akis(bas, [
      "<p>" + E(g.aciklama.ru) + "</p>" + trY('<p class="tr-k">' + E(g.aciklama.tr) + "</p>"),
      '<p class="kutu-not"><b>' + ik("Награда", "Ödül") + ":</b> " + E(g.artefakt.ru) + trY(' <span class="tr">· ' + E(g.artefakt.tr) + "</span>") + "</p>",
      bonusCevap(id),
      ...kediListesi(id),
      g.kediler ? "" : '<p class="tr">' + ik("Бонусы — по пути или после всех основных заданий. Выданные алмазы сразу сообщайте организатору (1 алмаз = 1 000 в игре).",
        "Bonuslar yolda ya da bütün ana görevlerden sonra yapılır. Verilen elmasları hemen yöneticiye bildirin (1 elmas = oyunda 1.000).") + "</p>"
    ].filter(Boolean), "gk"));
  }, []);
}
function bonusSayfasi() {
  const bas = (i, n) => '<div class="gk-ust"><div><div class="ust-etiket">' + ik("Карточка координатора", "Koordinatör kartı") + sira(i, n) + "</div><h1>" + ik("Бонусные задания", "Bonus görevler", "<br>") + "</h1></div>" +
    (i === 1 ? '<div style="text-align:right;max-width:60mm"><div class="ust-etiket">' + ik("Награда", "Ödül") + "</div><b>" + ik("1 алмаз = 1 000 в игре", "1 elmas = oyunda 1.000") + "</b></div>" : "") + "</div>";
  const bloklar = ['<p class="kutu-not">' + ik("Бонусы — по пути или после всех основных заданий, если команде не хватает артефактов. Выданные алмазы сразу сообщайте организатору: он вводит их число в панели.", "Bonuslar yolda ya da bütün ana görevlerden sonra, takımın artefaktı eksikse yapılır. Verilen elmasları hemen yöneticiye bildirin; sayıyı panele o girer.") + "</p>"];
  for (const id in VERI.yol_gorevleri) {
    const g = VERI.yol_gorevleri[id];
    bloklar.push("<h3>" + E(g.baslik.ru) + trY(' <span class="tr">· ' + E(g.baslik.tr) + "</span>") + "</h3>" +
      ikiSutun("<p>" + E(g.aciklama.ru) + "</p><p><b>" + E(g.artefakt.ru) + "</b></p>", '<p class="tr-k">' + E(g.aciklama.tr) + '</p><p class="tr-k"><b>' + E(g.artefakt.tr) + "</b></p>") + bonusCevap(id));
    bloklar.push(...kediListesi(id, true));
  }
  const sar = (i, n, b) => '<div class="gk sik">' + bas(i, n) + b.join("") + "</div>";
  return bol(sar, bloklar).map(([i, n, b]) => sayfa(sar(i, n, b), "Bonus görevler · koordinatör kartı"));
}

// ---------- Koordinatör ----------
// Her takıma bir koordinatör eşlik eder: hikâyeyi okur, görevi yürütür, puanlar, ödül ve elmasları verir. Lider de oyuncudur
// (yalnız noktaları işaretler ve fotoğraf yükler). Koordinatör zarfı takım başına: kapak, takım kontrol listesi, rota sırasıyla
// 10 noktanın kartları ve o noktanın ek kartları (eski fotoğraf, atasözü/tekerleme listesi, dikilitaş afişi, tadım cevap kartı), bonus kartları.
// ortak paketteki formların şeridi: takım numarası elle yazılır (fotokopiye uygun: dolgu yok)
function serit() { return '<div class="td-serit genel"><b>' + ik("Команда №", "Takım №") + " ________</b></div>"; }
function kKapak() {
  const sat = (ru, tr) => '<li><span class="kare"></span><span>' + ik(ru, tr) + "</span></li>";
  return '<div class="cerceve zarf-etiket k-kapak"><div class="zarf-ust genel"><div class="no">✉</div><div>' +
    '<div class="ze-ad">' + ik("Конверт координатора", "Koordinatör görev zarfı") + "</div><h1>" + ik("Все точки квеста", "Bütün noktalar") + "</h1><small>" + ik("Команда №", "Takım №") + " ________</small></div></div>" +
    '<div class="ust-etiket" style="margin-top:3mm">' + ik("Содержимое", "İçindekiler") + '</div><ul class="ze-liste">' +
    sat("Задачи координатора и маршруты всех команд", "Koordinatörün görevleri ve bütün takımların rotası") +
    sat("Лист команды: результаты, артефакты, алмазы", "Takım kontrol listesi: sonuç, artefakt, elmas") +
    sat("Карточки 10 точек: легенда, задание, ответы, подсказки, награды", "10 noktanın kartı: hikâye, görev, cevaplar, ipuçları, ödüller") +
    sat("Карточки для команды — выдайте на точке: старинное фото, список покупок, рецепт специй, шифр", "Noktada takıma verilecek kartlar: eski fotoğraf, alışveriş listesi, baharat tarifi, şifre kartı") +
    sat("Пословицы и скороговорки, плакат обелиска (A4), дегустационный чек-лист", "Atasözü ve tekerleme listesi, dikilitaş afişi (A4), tadım kontrol listesi") +
    sat("3 бонусных задания с ответами", "3 bonus görev kartı (cevaplı)") + "</ul>" +
    '<p class="k-not">' + ik("Сначала прочитайте «Задачи координатора». Карточки точек лежат в одном порядке для всех; маршрут вашей команды — в таблице маршрутов и на карточке участников. Все алмазы — у вас.",
      "Önce «Koordinatörün görevleri»ni okuyun. Nokta kartları herkes için aynı sırada; takımınızın rotası rota tablosunda ve oyuncu kartında. Bütün elmaslar sizde.") + "</p></div>";
}
// Koordinatör görev tanımı (organizatörün maddeleri + oyuna göre eklemeler); bölüm başlığı ilk maddesiyle aynı blokta kalır (kart sonunda yalnız kalmasın)
function gorevTanimi() {
  const renkler = (dil) => M.renkler.map((c, i) => (i + 1) + " " + c[dil].toLowerCase()).join(" · ");
  const b = (id, dil) => "«" + ((VERI.yol_gorevleri[id] || {}).baslik || {})[dil] + "»";
  const dk = noktaDk();
  return [
    ["До квеста", "Questten önce", [
      ["Заранее знайте все 10 точек и маршруты команд: карточки точек в этом конверте, таблица «Маршруты всех команд» (следующая карточка), карта в приложении. Номер своей команды впишите на обложку и в лист команды.",
        "10 noktanın hepsini ve takımların rotalarını önceden bilin: bu zarftaki nokta kartları, «Bütün takımların rotası» tablosu (sonraki kart), uygulamadaki harita. Takım numaranızı kapağa ve kontrol listesine yazın."],
      ["Возьмите у организатора дождевики цвета своей команды, награды для лавок (перстень, баночка специй, кулон, жемчужина), конверт с 300 TL для рынка и алмазы. Зарядите телефон, возьмите пауэрбанк, сохраните номер организатора.",
        "Yöneticiden takım renginizdeki yağmurlukları, dükkân ödüllerini (yüzük, baharat kavanozu, kolye, inci), çarşı için 300 TL'lik zarfı ve elmasları alın. Telefonunuzu şarj edin, powerbank alın, yöneticinin numarasını kaydedin."]]],
    ["Старт — Цистерна 1001 колонны", "Başlangıç — Binbirdirek Sarnıcı", [
      ["Раздайте дождевики своего цвета — участники объединяются в команду по цвету. Попросите лидера при старте вписать цвет в приложении как название команды (поле «Название команды»), например «Красные». Цвета: " + renkler("ru") + ".",
        "Kendi renginizdeki yağmurlukları dağıtın; katılımcılar renge göre takım olur. Lider başlarken uygulamada rengi takım adı olarak yazsın («Takım adı» alanı), ör. «Kırmızılar». Renkler: " + renkler("tr") + "."],
      ["Пересчитайте участников, спросите об аллергиях (дегустация в Palude) и самочувствии. Объясните: на точку около " + dk + " минут вместе с дорогой, финал — снова здесь, в Цистерне.",
        "Kişileri sayın; alerjiyi (Palude'deki tadım) ve sağlık durumunu sorun. Anlatın: nokta başına yol dahil yaklaşık " + dk + " dakika, final yine burada, Sarnıçta."],
      ["Передайте лидеру карточку лидера (ссылка на приложение), команде — карточку участников. Откройте на своём телефоне экран игры команды (QR на карточке участников) и следите по нему за маршрутом, заданиями и таймером. Сфотографируйте карточку лидера: если у лидера сядет телефон, другой участник откроет ссылку команды, нажмёт «Ввести код лидера» — и игра продолжится с того же места.",
        "Lidere lider kartını (uygulama linki), takıma oyuncu kartını verin. Kendi telefonunuzda takımın oyun ekranını açın (oyuncu kartındaki QR); rotayı, görevleri ve sayacı oradan izleyin. Lider kartının fotoğrafını çekin: liderin şarjı biterse başka bir oyuncu takım linkini açar, «Lider kodunu gir»e basar ve oyun kaldığı yerden sürer."],
      ["Объявите бонус на всю игру " + b("kedi", "ru") + ": найти и сфотографировать 8 видов уличных котов Стамбула — в приложении под каждым образцом своя кнопка «Добавить фото»; все 8 — 1 алмаз. Через 15 минут выходит Тень Цистерны: легенда и общий старт.",
        "Oyun boyunca sürecek " + b("kedi", "tr") + " bonusunu duyurun: İstanbul'un 8 sokak kedisi türünü bulup fotoğraflamak — uygulamada her örneğin altında kendi «Fotoğraf ekle» düğmesi var; 8'i tamam → 1 elmas. 15 dakika sonra Sarnıcın Gölgesi çıkar: hikâye ve ortak başlangıç."],
      ["Предложите команде создать свой чат в Telegram (и добавить вас) — так никто не потеряется, и удобно делиться фото.",
        "Takıma kendi Telegram grubunu kurmasını önerin (sizi de eklesinler): kimse kaybolmaz, fotoğraflar kolayca paylaşılır."]]],
    ["На точке", "Noktada", [
      ["Вы — ведущий и судья, а не игрок: читаете легенду, объясняете правила, засекаете время, следите за честностью, записываете результат в лист команды, вручаете алмазы. Не подсказывайте сверх карточки и не показывайте ответы (особенно дегустационный чек-лист).",
        "Siz oyuncu değil, oyunu oynatan ve denetleyen kişisiniz: hikâyeyi okur, kuralları anlatır, süreyi tutar, kurallara uyulmasını izler, sonucu kontrol listesine yazar, elmasları verirsiniz. Kartta yazandan fazla ipucu vermeyin, cevapları (özellikle tadım listesini) göstermeyin."],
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
        "Elmasları takımla birlikte sayın, toplamı kontrol listesine yazın ve listeyi yöneticiye teslim edin. Elmaslar toplanır; eksik bir artefaktın yerine sayılabilir."],
      ["Травма, потерялся участник, любая проблема — сразу звоните организатору. Экстренная служба — 112.",
        "Yaralanma, kaybolan oyuncu ya da herhangi bir sorun: hemen yöneticiyi arayın. Acil: 112."]]]
  ];
}
function gorevTanimiBloklari() {
  let no = 0;
  const madde = (m) => '<div class="gt-m"><span class="no">' + (++no) + "</span><div>" + E(m[0]) + trY('<small class="tr">' + E(m[1]) + "</small>") + "</div></div>";
  return gorevTanimi().reduce((a, [ru, tr, maddeler]) => a.concat('<div class="gt-bas">' + E(ik(ru, tr)) + "</div>" + madde(maddeler[0]), maddeler.slice(1).map(madde)), []);
}
function gorevTanimiBas(i, n) {
  return '<div class="gk-ust"><div><div class="ust-etiket">' + ik("Конверт координатора", "Koordinatör görev zarfı") + sira(i, n) + "</div><h1>" + ik("Задачи координатора", "Koordinatörün görevleri") + "</h1></div></div>";
}
function gorevTanimiKartlari() { return akis(gorevTanimiBas, gorevTanimiBloklari(), "gk gt"); }
// büyük kâğıt: iki sütun, sığdığı kadar A4 sayfaya bölünür
function sayfaSigarMi(h) {
  olcer().innerHTML = '<section class="sayfa">' + h + '<div class="alt-not"><span>.</span></div></section>';
  const s = OLCER.querySelector(".sayfa");
  return s.scrollHeight <= s.clientHeight + 1;
}
function gorevTanimiSayfalari() {
  const sar = (i, n, b) => '<div class="gk gt">' + gorevTanimiBas(i, n) + '<div class="gt-iki">' + b.join("") + "</div></div>";
  return bol(sar, gorevTanimiBloklari()).map(([i, n, b]) => sayfa(sar(i, n, b), ""));
}
// Bütün takımların rotası: satır = takım (renk adıyla), sütun = sıra; hücrede nokta numarası (nokta kartları ve kontrol listesiyle aynı №)
function rotalarKarti() {
  const ids = istIdleri(), no = (id) => ids.indexOf(id) + 1;
  const bas = "<tr><th>" + ik("Команда", "Takım", "<br>") + "</th>" + ids.map((_, i) => "<th>" + (i + 1) + "</th>").join("") + "</tr>";
  const satirlar = takimNolari().map((n) => {
    const c = renk(n);
    return '<tr><td class="rt-tk"><span class="rt-nokta" style="background:' + c.hex + '"></span><b>' + E(n) + "</b> " + E(c.ru.toLowerCase()) + "</td>" +
      VERI.rotalar[n].map((id) => "<td>" + no(id) + "</td>").join("") + "</tr>";
  }).join("");
  const aciklama = ids.map((id, i) => "<span><b>" + (i + 1) + "</b> " + E(ist(id).baslik.ru) + (RU ? " <small>· " + E(ist(id).yer.ru) + "</small>" : "") + "</span>").join("");
  return '<div class="cerceve gk rt"><div class="gk-ust"><div><div class="ust-etiket">' + ik("Конверт координатора", "Koordinatör görev zarfı") + "</div><h1>" + ik("Маршруты всех команд", "Bütün takımların rotası") + "</h1></div></div>" +
    '<p class="tr">' + ik("Строка — команда, столбец — порядок точек. Числа — номера точек, как на карточках и в листе команды. Старт и финал — Цистерна; точка каждые " + noktaDk() + " минут.",
      "Satır takım, sütun noktaların sırası. Sayılar nokta numaraları (kartlar ve kontrol listesiyle aynı). Başlangıç ve final Sarnıç; her " + noktaDk() + " dakikada bir nokta.") + "</p>" +
    '<table class="rt-tablo"><thead>' + bas + "</thead><tbody>" + satirlar + '</tbody></table><div class="rt-aciklama' + (RU ? "" : " iki") + '">' + aciklama + "</div></div>";
}
// takım kontrol listesi (form): 10 nokta + bonuslar; sonuç, artefakt ✓, elmas (A6'da yalnız Rusça adlar: sığsın; numaralar nokta kartlarındaki №… ile aynı)
function kListe() {
  const th = (ru, tr) => "<th>" + ik(ru, tr, "<br>") + "</th>";
  const satir = (no, ad, adTr) => '<tr><td class="no">' + no + "</td><td><b>" + E(ad) + "</b>" + (KUCUK ? "" : trY(' <span class="tr">· ' + E(adTr) + "</span>")) +
    '</td><td class="yaz"></td><td><span class="kare"></span></td><td class="yaz"></td></tr>';
  const satirlar = istIdleri().map((id, i) => satir(i + 1, ist(id).baslik.ru, ist(id).baslik.tr)).join("") +
    Object.keys(VERI.yol_gorevleri).map((id) => satir("★", VERI.yol_gorevleri[id].baslik.ru, VERI.yol_gorevleri[id].baslik.tr)).join("");
  return '<div class="cerceve k-liste">' + serit() + '<div class="ust-etiket">' + ik("Лист команды", "Takım kontrol listesi") + "</div>" +
    '<table class="liste-tablo sik"><thead><tr>' + th("№", "") + th("Точка", "Nokta") + th("Результат", "Sonuç") + th("Арт.", "Art.") + th("Алмазы", "Elmas") + "</tr></thead><tbody>" + satirlar + "</tbody></table>" +
    '<p class="k-toplam">' + ik("Итого алмазов", "Toplam elmas") + ": ________</p>" +
    '<p class="tr">' + ik("Номера — как на карточках точек, это не порядок маршрута. Алмазы сразу сообщайте организатору (1 = 1 000 в игре).", "Numaralar nokta kartlarındaki gibi, rota sırası değildir. Elmasları hemen yöneticiye bildirin.") + "</p></div>";
}
// Amfitiyatro: koordinatör atasözünün başını okur (cevap ve anlam yalnız onda); tekerlemeleri takıma gösterir
function atasozuOge(a, i) { return '<div class="k-as"><span class="no">' + (i + 1) + "</span><div><b>" + E(a.bas) + "</b> " + E(a.devam) + "<small><i>" + E(a.tr) + "</i> — " + E(a.anlam) + "</small></div></div>"; }
function tekerlemeOge(k, i) { return '<div class="k-tk"><span class="no">' + (i + 1) + "</span><div><b>" + E(k.tr) + '</b><span class="kiril">' + E(k.kiril) + "</span><small>" + E(k.ru) + "</small></div></div>"; }
const LISTELER = {
  atasozu: { etiket: () => ZARF && ZARF.tr === "Yönetici" ? ik("Ведущий задания · амфитеатр", "Görev sunucusu · amfitiyatro") : ik("Карточка координатора", "Koordinatör kartı"), baslik: () => ik("Пословицы", "Atasözleri"), not: () => ik("Читайте начало — команда продолжает и объясняет смысл; 15 секунд на пословицу. 1–9 — из сценария, дальше запасные.", "Başını okuyun; takım devamını getirir ve anlamını açıklar; atasözü başına 15 saniye. 1–9 senaryodan, sonrakiler yedek."), ogeler: () => M.atasozleri.map(atasozuOge) },
  tekerleme: { etiket: () => ik("Покажите команде · бонус", "Takıma gösterin · bonus"), baslik: () => ik("Скороговорки", "Tekerlemeler"), not: () => ik("Команда выбирает 3 и произносит по-турецки — 1 алмаз.", "Takım 3 tanesini seçip Türkçe söyler — 1 elmas."), ogeler: () => M.tekerlemeler.map(tekerlemeOge) }
};
// A6: sığdığı kadar karta bölünür
function listeKartlari(tur) {
  const L = LISTELER[tur];
  const bas = (i, k) => '<div class="gk-ust"><div><div class="ust-etiket">' + L.etiket() + sira(i, k) + "</div><h1>" + L.baslik() + "</h1></div></div>" + (i === 1 ? '<p class="tr">' + L.not() + "</p>" : "");
  return akis(bas, L.ogeler(), "gk k-lst");
}
// büyük kâğıt: tam sayfa, iki sütun
function listeSayfasi(tur) {
  const L = LISTELER[tur];
  return sayfa('<div class="gk k-lst"><div class="gk-ust"><div><div class="ust-etiket">' + L.etiket() + "</div><h1>" + L.baslik() + '</h1></div></div><p class="tr">' + L.not() + '</p><div class="k-iki">' + L.ogeler().join("") + "</div></div>", "");
}
// noktanın ek kartları (A6) / sayfaları (büyük kâğıt): koordinatörün listeleri ve cevap kartı + noktada takıma verilen kartlar; fotoğraflılar yatay
const NOKTA_EKLERI = {
  amfi: { k: () => listeKartlari("atasozu").concat(listeKartlari("tekerleme")), f: () => [listeSayfasi("atasozu"), listeSayfasi("tekerleme")] },
  iz: { k: () => [a6(eskifotoKart(), true)].concat(ist("iz").bugun_gorsel ? [a6(izBugunKart(), true)] : []), f: () => yarimlar([eskifotoKart()], "") },
  pazar: { k: () => [a6(alisverisKart())], f: () => yarimlar([alisverisKart()], "") },
  ziyafet: { k: () => tadimKart(), f: () => [sayfa(tadimKart(null, true), "Koordinatör tadım kartı (Palude)")] },
  baharat: { k: () => [a6(baharatKart())], f: () => yarimlar([baharatKart()], "") },
  dikilitas: { k: () => [a6(sifreKart())], a4: () => [sifreAfisi()], f: () => yarimlar([sifreKart()], "") }
  // simitçi cümle kartları koordinatörde değil, ajan Murat'ta: yönetici zarfında 10 adet (muratKartlari)
};
// Koordinatör görev zarfı: tek ortak paket (fotokopiyle her koordinatöre çoğaltılır); takım no formlara elle yazılır
function koordinatorZarfi() {
  const r = istIdleri();
  if (KUCUK) {
    // A6: kapak + liste, sonra her nokta (kart(lar) + ek kartlar); A4 afiş kendi sayfasında, bonuslar sonda; fotoğraflılar yatay
    let kart = [a6(kKapak())].concat(gorevTanimiKartlari(), [a6(rotalarKarti()), a6(kListe())]), s = [];
    r.forEach((id, i) => {
      const ek = NOKTA_EKLERI[id] || {};
      kart = kart.concat(noktaKartlari(id, i + 1), ek.k ? ek.k() : []);
      if (ek.a4) { s = s.concat(a6Sayfalar(kart)); kart = []; s = s.concat(ek.a4()); }
    });
    return s.concat(a6Sayfalar(kart.concat(bonusKartlari())));
  }
  let s = [sayfa(kKapak(), ""), ...gorevTanimiSayfalari(), sayfa(rotalarKarti(), ""), sayfa(kListe(), "")];
  r.forEach((id, i) => {
    const ek = NOKTA_EKLERI[id] || {};
    s = s.concat(noktaSayfalari(id, i + 1), ek.a4 ? ek.a4() : [], ek.f ? ek.f() : []);
  });
  return s.concat(bonusSayfasi());
}
// 10 lider kartı (kişisel link + kod: yalnız canlı sayfadan PIN'le basılır) ve 10 oyuncu link kartı (oyun ekranı QR'ı + rota)
function liderKartlari() { return KUCUK ? a6Sayfalar(takimNolari().map((n) => a6(liderKart(n))), "Lider kartları") : takimNolari().map(zarfKarti); }
function oyuncuKartlari() { return KUCUK ? a6Sayfalar(takimNolari().map((n) => a6(rotaKart(n))), "Oyuncu link kartları") : yarimlar(takimNolari().map(rotaKart), "Oyuncu link kartları"); }
// Gölge (Binbirdirek): oyunlar kurallarıyla (koordinatör kartının bir kopyası)
function golgeOyun() { return KUCUK ? a6Sayfalar(noktaKartlari("oyun"), "Gölge · oyunlar") : noktaSayfalari("oyun"); }
// Ajan Murat (simitçi): her takıma bir zarf — 10 cümle kartı
function muratKartlari() { const k = Array.from({ length: 10 }, () => simitKart(false)); return KUCUK ? a6Sayfalar(k.map((h) => a6(h)), "Ajan Murat · simitçi cümlesi") : yarimlar(k, "Ajan Murat · simitçi cümlesi"); }
// Amfitiyatro görev sunucusu: atasözleri ve tekerlemeler
function amfiSunucu() { return KUCUK ? a6Sayfalar(listeKartlari("atasozu").concat(listeKartlari("tekerleme")), "Amfitiyatro sunucusu") : [listeSayfasi("atasozu"), listeSayfasi("tekerleme")]; }

const BOLUMLER = [
  { id: "afis", ad: "Ortak link afişi", f: afis },
  { id: "lider", ad: "Lider kartları (10 takım)", f: liderKartlari },
  { id: "oyuncu", ad: "Oyuncu link kartları (10 takım)", f: oyuncuKartlari },
  { id: "koordinator", ad: "Koordinatör görev zarfı (1 asıl)", f: koordinatorZarfi },
  { id: "sunucu", ad: "Başlangıç metni (Sarnıcın Gölgesi)", f: sunucu },
  { id: "golge", ad: "Gölge · oyunlar (Binbirdirek)", f: golgeOyun },
  { id: "murat", ad: "Ajan Murat · simitçi cümle kartları (10)", f: muratKartlari },
  { id: "amfiSunucu", ad: "Amfitiyatro sunucusu · atasözleri ve tekerlemeler", f: amfiSunucu },
  { id: "final", ad: "Final metni", f: final }
];

// ---------- Paket düzeni: 1 koordinatör görev zarfı (fotokopiyle çoğaltılır) + 10 lider kartı + 10 oyuncu link kartı + yönetici zarfı ----------
function yoneticiKapak() {
  // Organizatörün paketleme listesi: her iki dilde (oyunculara gitmez)
  const sat = (ru, tr) => '<li><span class="kare"></span><span><b>' + E(tr) + '</b><span class="ru-alt">' + E(ru) + "</span></span></li>";
  const h = '<div class="yz"><div class="ust-etiket">Yönetici zarfı · Конверт организатора</div><h1>İçindekiler <span>· Содержимое</span></h1>' +
    '<p class="tr">Sayfalar bu sırayla basılır; her sayfanın kenarında ✉ işaretiyle hangi pakete ait olduğu yazar. · Внизу каждой страницы — ✉ и название пакета.</p>' +
    '<h3>1 · Koordinatör görev zarfı — 1 asıl, fotokopiyle 10 · Конверт координатора — 1 оригинал, 10 копий</h3><p class="tr" style="margin:1mm 0 0">Bütün takımların görevi aynı olduğu için tek ortak paket: kapak, görev tanımı, rota tablosu, takım kontrol listesi (form; takım no elle yazılır), 10 noktanın koordinatör kartı (hikâye, görev, cevaplar, çanta ipuçları, ödül ve elmas), noktada takıma verilecek kartlar (eski fotoğraf, alışveriş listesi, baharat tarifi, şifre kartı + dikilitaş afişi A4), atasözü ve tekerleme listesi, tadım kontrol listesi, 3 bonus kartı (cevaplı). Her koordinatöre bir kopya. · Один общий пакет для всех: обложка, задачи, маршруты, лист команды, карточки 10 точек, карточки для команды, пословицы и скороговорки, дегустация, 3 бонуса.</p>' +
    '<h3>2 · Lider kartları (10) — her takımın liderine · Карточки лидеров</h3><p class="tr" style="margin:1mm 0 0">Kişisel link (QR + kod), kurallar. Lider kodları yalnız PIN girilen canlı sayfada yüklenir: bu kartları oradan basın. · Личная ссылка (QR + код), правила, телефон организатора.</p>' +
    '<h3>3 · Oyuncu link kartları (10) — her takıma bir tane · Карточки участников</h3><p class="tr" style="margin:1mm 0 0">Takım üyeleri için oyun ekranı QR\'ı ve takımın rotası. · QR экрана игры для участников и маршрут команды.</p>' +
    '<h3>Genel · Общее</h3><ul class="ze-liste">' +
    sat("Афиша с общей ссылкой — место сбора", "Ortak link afişi — toplanma yeri") +
    sat("Слово Тени Цистерны на старте", "Başlangıç metni — Sarnıcın Gölgesi") +
    sat("Финальный текст — Тень Цистерны и Гевхерли Ханым", "Final metni — Gölge ve Gevherli Hanım") +
    sat("Игры Тени (Binbirdirek): правила и ответы — для Тени", "Gölge için oyun kartı (Binbirdirek): kurallar ve cevaplar") +
    sat("Агенту Мурату (симиты): 10 карточек с фразой — по одной в конверт на каждую команду; у него же золотые монеты", "Ajan Murat'a (simitçi): 10 cümle kartı — her takım için bir zarfa; altın paralar da onda") +
    sat("Ведущему в амфитеатре: пословицы и скороговорки", "Amfitiyatro sunucusuna: atasözü ve tekerleme listesi") + "</ul>" +
    '<p class="kutu-not" style="margin-top:4mm">Fiziksel ödüller (inci — garsona, küpe — Gölge\'ye, altın yüzük — dondurmacıya, eski altın paralar — ajan Murat\'a, baharat kavanozu, aynalı kolye, çarşı için 300 TL\'lik zarflar ve elmaslar) basılmaz; koordinatör kartlarındaki malzeme listesine bakın (sayılar 10 takımın toplamıdır). 1 fiziksel elmas = oyunda 1.000 elmas. · Физические награды и алмазы не печатаются — см. реквизит в карточках координатора (количество — на все 10 команд).</p></div>';
  return sayfa(h, "");
}
function yoneticiZarfi() {
  if (KUCUK) return [yoneticiKapak()].concat(afis(), a6Sayfalar(sunucuKartlari().concat(finalKartlari(), noktaKartlari("oyun"))), muratKartlari(), amfiSunucu());
  return [yoneticiKapak()].concat(afis(), sunucu(), final(), noktaSayfalari("oyun"), muratKartlari(), amfiSunucu());
}
function zarfBirimleri() {
  return [
    { id: "koordinator", ad: "1 · Koordinatör görev zarfı (1 asıl — fotokopiyle 10)", f: () => zarfIle({ ru: "Конверт координатора", tr: "Koordinatör görev zarfı" }, koordinatorZarfi) },
    { id: "lider", ad: "2 · Lider kartları (10 takım: link + kod)", f: () => zarfIle({ ru: "Карточка лидера", tr: "Lider kartı" }, liderKartlari) },
    { id: "oyuncu", ad: "3 · Oyuncu link kartları (10 takım)", f: () => zarfIle({ ru: "Карточка участников", tr: "Oyuncu kartı" }, oyuncuKartlari) },
    { id: "yonetici", ad: "Yönetici zarfı", f: () => zarfIle({ ru: "Организатор", tr: "Yönetici" }, yoneticiZarfi) }
  ];
}

// ---------- Arayüz ----------
let DUZEN = "zarf";
const SECIM = { zarf: null, bolum: null };
function birimler() { return DUZEN === "zarf" ? zarfBirimleri() : BOLUMLER; }
function ciz() {
  let h = "";
  const sayilar = {}, B = birimler(), secili = SECIM[DUZEN];
  B.forEach((b) => {
    const sayfalar = b.f();
    sayilar[b.id] = sayfalar.length;
    h += '<div class="bolum' + (secili.has(b.id) ? "" : " gizli") + '" data-bolum="' + b.id + '">' + sayfalar.join("") + "</div>";
  });
  $("sayfalar").innerHTML = h;
  if (OLCER) OLCER.innerHTML = ""; // ölçüm hücresi baskıya girmesin
  const eksik = eksikKodlar(), ku = $("kodUyari");
  if (ku) {
    ku.classList.toggle("gizli", !eksik.length);
    ku.textContent = eksik.length ? "⚠ " + (eksik.length === takimNolari().length ? "Lider kodları" : "Takım " + eksik.join(", ") + " lider kodu") +
      " yüklenemedi. Lider kartlarını bu hâlde BASMAYIN: sayfayı yenileyin (internet bağlantısını kontrol edin)." : "";
  }
  const toplam = B.filter((b) => secili.has(b.id)).reduce((s, b) => s + sayilar[b.id], 0);
  $("secim").innerHTML = B.map((b) => '<label><input type="checkbox" data-id="' + b.id + '"' + (secili.has(b.id) ? " checked" : "") + "> " +
    E(b.ad) + " <small>(" + sayilar[b.id] + ")</small></label>").join("") + '<label><b>Seçili: ' + toplam + " sayfa</b></label>";
  $("secim").querySelectorAll("input").forEach((i) => (i.onchange = () => { i.checked ? secili.add(i.dataset.id) : secili.delete(i.dataset.id); ciz(); }));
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
  const q = new URLSearchParams(location.search).get("bolum"), qd = new URLSearchParams(location.search).get("duzen");
  SECIM.bolum = new Set(q ? q.split(",") : BOLUMLER.map((b) => b.id));
  SECIM.zarf = new Set(zarfBirimleri().map((b) => b.id));
  DUZEN = q || qd === "bolum" ? "bolum" : "zarf";
  $("duzen").value = DUZEN;
  $("duzen").onchange = () => { DUZEN = $("duzen").value; ciz(); };
  let kagit = new URLSearchParams(location.search).get("kagit");
  if (!kagit) { try { kagit = localStorage.getItem("kv_baski_kagit"); } catch (e) {} }
  KUCUK = kagit !== "buyuk";
  $("kagit").value = KUCUK ? "kucuk" : "buyuk";
  $("kagit").onchange = () => { KUCUK = $("kagit").value === "kucuk"; try { localStorage.setItem("kv_baski_kagit", KUCUK ? "kucuk" : "buyuk"); } catch (e) {} ciz(); };
  let dil = new URLSearchParams(location.search).get("dil");
  if (!dil) { try { dil = localStorage.getItem("kv_baski_dil"); } catch (e) {} }
  RU = dil === "ru";
  $("dilModu").value = RU ? "ru" : "iki";
  $("dilModu").onchange = () => { RU = $("dilModu").value === "ru"; try { localStorage.setItem("kv_baski_dil", RU ? "ru" : "iki"); } catch (e) {} document.body.classList.toggle("yalniz-ru", RU); ciz(); };
  document.body.classList.toggle("yalniz-ru", RU);
  FOTO.iz = (VERI.istasyonlar.iz || {}).gorsel || null;
  fotoOku($("fotoYol"), "iz");
  $("yazdirBtn").onclick = () => window.print();
  $("hepsi").onclick = () => { SECIM[DUZEN] = new Set(birimler().map((b) => b.id)); ciz(); };
  $("hicbiri").onclick = () => { SECIM[DUZEN] = new Set(); ciz(); };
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
    await KONUM_TAZE; // baskıdaki harita QR'ları panelin son konumlarını kullansın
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
