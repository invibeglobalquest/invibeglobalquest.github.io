// Bütün oyunun raporu: yönetici paneli «Rapor» sekmesi ile rapor.html'in ortak hesapları,
// Excel (.xlsx) dosyası ve «hepsini indir» ZIP'i (Excel + tüm fotoğraflar). Sunucu gerekmez: her şey tarayıcıda üretilir.
// Sayfa betiği TAKIMLAR, KUCUK, YONETIM değişkenlerini tanımlar; buradaki işlevler onları yalnızca okur.
"use strict";
const RP = (() => {
  const SOZ = {
    ru: {
      acik: "Полный отчёт по всей игре: итоги, рейтинг, станции, время каждой команды на каждой точке, бонусы и хронология. Его можно распечатать (PDF), скачать в Excel или скачать всё вместе с фото (ZIP).",
      pdf: "PDF-отчёт (печать)", excel: "Скачать Excel", zip: "Скачать всё: Excel + все фото (ZIP)",
      zipNot: "Фото в полном размере: файл может быть большим. Лучше скачивать с компьютера по Wi‑Fi.",
      ozet: "Итоги игры", istasyonlar: "Станции", matris: "Минуты на каждую точку (с дорогой)",
      yolDahil: "с дорогой", rotaDk: "мин на точку (с дорогой)",
      istAcik: "Время на точку считается вместе с дорогой: от «Готово» на прошлой точке (на первой — от старта) до «Готово» на этой. Слот точки — {dk} мин.",
      matrisAcik: "★ — артефакт, ◆ — алмазы. Красным — дольше слота точки ({dk} мин).",
      geldi: "Пришли", bitti: "Выполнили", ort: "Среднее", enHizli: "Быстрее всех", enYavas: "Дольше всех", foto: "Фото",
      toplamElmas: "Алмазов всего", toplamArt: "Артефактов всего", enHizliTakim: "Самая быстрая команда", ortSure: "Среднее время",
      ilkBas: "Первый старт", sonFinal: "Последний финиш", bulunan: "Найдено", turler: "Что сфотографировали",
      hazirlaniyor: "Готовлю Excel…", fotoIndir: "Скачиваю фото: команда {i} из {n}…", zipHazirlaniyor: "Собираю ZIP…",
      hazir: "Готово: {f} фото, {mb} МБ", excelHazir: "Excel скачан", fotoHata: "Команда {n}: полные фото не скачались, в ZIP маленькие копии",
      hata: "Не удалось: {x}", bos: "Пока нет данных: ни одна команда не начала игру.",
      sOzet: "Сводка", sNokta: "Команды по точкам", sIstasyon: "Станции", sMatris: "Матрица", sBonus: "Бонусы", sAkis: "Хронология", sFoto: "Фото",
      takimNo: "№", takimAdi: "Название", sira2: "Порядок", nokta: "Точка", planBas: "План с", planBit: "План до",
      yolDk: "В пути, мин", gorevDk: "На точке, мин", topDk: "Всего, мин", gec: "Не уложились", mesafe: "GPS при прибытии, м",
      elmasAdet: "Алмазы (шт.)", sureDk: "Время, мин", gorev: "Задание", olay: "Событие", ayrinti: "Подробно", dosya: "Файл в ZIP",
      olusturma: "Отчёт создан", saat: "Время", akisTum: "Хронология: все события", evet: "да", adet: "шт.", varisFoto: "pribytie", odulFoto: "nagrada"
    },
    tr: {
      acik: "Bütün oyunun tam raporu: sonuçlar, sıralama, istasyonlar, her takımın her noktadaki süresi, bonuslar ve olay akışı. Yazdırabilir (PDF), Excel olarak ya da tüm fotoğraflarla birlikte (ZIP) indirebilirsiniz.",
      pdf: "PDF raporu (yazdır)", excel: "Excel indir", zip: "Hepsini indir: Excel + tüm fotoğraflar (ZIP)",
      zipNot: "Fotoğraflar tam boyutta: dosya büyük olabilir. Bilgisayardan ve Wi‑Fi ile indirmek daha iyi.",
      ozet: "Oyunun özeti", istasyonlar: "İstasyonlar", matris: "Her noktaya harcanan dakika (yol dahil)",
      yolDahil: "yol dahil", rotaDk: "noktaya dk (yol dahil)",
      istAcik: "Noktanın süresi yol dahil sayılır: önceki noktanın «Bitiş»inden (ilk noktada başlangıçtan) bu noktanın «Bitiş»ine. Noktanın süresi {dk} dk.",
      matrisAcik: "★ artefakt, ◆ elmas. Kırmızı: noktanın süresini ({dk} dk) aştı.",
      geldi: "Gelen", bitti: "Biten", ort: "Ortalama", enHizli: "En hızlı", enYavas: "En uzun", foto: "Foto",
      toplamElmas: "Toplam elmas", toplamArt: "Toplam artefakt", enHizliTakim: "En hızlı takım", ortSure: "Ortalama süre",
      ilkBas: "İlk başlangıç", sonFinal: "Son bitiş", bulunan: "Bulunan", turler: "Fotoğraflananlar",
      hazirlaniyor: "Excel hazırlanıyor…", fotoIndir: "Fotoğraflar iniyor: takım {i} / {n}…", zipHazirlaniyor: "ZIP hazırlanıyor…",
      hazir: "Hazır: {f} fotoğraf, {mb} MB", excelHazir: "Excel indirildi", fotoHata: "{n}. takım: büyük fotoğraflar inmedi, ZIP'e küçük kopyalar kondu",
      hata: "Olmadı: {x}", bos: "Henüz veri yok: hiçbir takım oyuna başlamadı.",
      sOzet: "Özet", sNokta: "Takım-nokta", sIstasyon: "İstasyonlar", sMatris: "Matris", sBonus: "Bonuslar", sAkis: "Olay akışı", sFoto: "Fotoğraflar",
      takimNo: "No", takimAdi: "Takım adı", sira2: "Sıra", nokta: "Nokta", planBas: "Plan başı", planBit: "Plan sonu",
      yolDk: "Yol (dk)", gorevDk: "Görev (dk)", topDk: "Toplam (dk)", gec: "Süreyi aştı", mesafe: "Varışta GPS (m)",
      elmasAdet: "Elmas (adet)", sureDk: "Süre (dk)", gorev: "Görev", olay: "Olay", ayrinti: "Ayrıntı", dosya: "ZIP'teki dosya",
      olusturma: "Rapor tarihi", saat: "Saat", akisTum: "Olay akışı: bütün olaylar", evet: "evet", adet: "adet", varisFoto: "varis", odulFoto: "odul"
    }
  };
  function rt(k, v) {
    let s = (SOZ[DIL] || SOZ.ru)[k] ?? SOZ.ru[k] ?? k;
    if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]);
    return s;
  }

  // ---------- veri ----------
  const kayit = (n) => (TAKIMLAR || {})[n] || {};
  const rota = (n) => rotaAl(n, (TAKIMLAR || {})[n]);
  const yon = (n, k) => (((YONETIM || {})[n] || {})[k]) || {};
  const kucuk = (n) => (KUCUK || {})[n] || {};
  function art(n, id) {
    const y = yon(n, id);
    if (typeof y.artefakt === "boolean") return y.artefakt;
    return !!(((kayit(n).adimlar || {})[id]) || {}).artefakt;
  }
  const bonusArtIdler = () => Object.keys(VERI.yol_gorevleri).filter((b) => VERI.yol_gorevleri[b].artefakt_var);
  const elmas = (n, k) => +(yon(n, k).puan || 0);
  function elmasTop(n) { let p = 0; const y = (YONETIM || {})[n] || {}; for (const k in y) p += +((y[k] || {}).puan || 0); return p; }
  const dk = (ms) => (ms == null ? null : Math.max(0, Math.round(ms / 60000)));
  function noktaFotoSay(n, id) {
    let s = 0;
    for (const k in kucuk(n)) if (k === id || k === id + "_tamam" || k.startsWith("b_" + id + "_")) s++;
    return s;
  }

  // Bir takımın her noktası: plan, varış, bitiş, yol/görev süreleri, gecikme, artefakt, elmas, foto sayısı
  function adimlar(n) {
    const k = kayit(n), L = [];
    let onceki = k.baslangic || null;
    rota(n).forEach((id, i) => {
      const a = (k.adimlar || {})[id] || {};
      const [pb, ps] = k.baslangic ? planDilim(k.baslangic, i) : [null, null];
      const yolMs = a.varis && onceki ? a.varis - onceki : null;
      const gorevMs = a.bitis && a.varis ? a.bitis - a.varis : null;
      const topMs = a.bitis && onceki ? a.bitis - onceki : null;
      L.push({ id, i, pb, ps, varis: a.varis || null, bitis: a.bitis || null, yolMs, gorevMs, topMs, gec: topMs != null && topMs > noktaMs(),
        mesafe: a.mesafe ?? null, art: k.baslangic ? art(n, id) : false, elmas: elmas(n, id), foto: noktaFotoSay(n, id) });
      if (a.bitis) onceki = a.bitis;
    });
    return L;
  }
  function takimOzet(n) {
    const k = kayit(n), r = rota(n), d = durumHesapla(k, r);
    const artYol = k.baslangic ? r.filter((id) => art(n, id)).length : 0;
    const artBonus = k.baslangic ? bonusArtIdler().filter((b) => yon(n, b).artefakt === true).length : 0;
    return { n, k, r, d, artYol, artBonus, art: artYol + artBonus, puan: elmasTop(n), sure: d.faz === "bitti" ? d.toplam : null,
      foto: Object.keys(kucuk(n)).length };
  }
  // yönetici panelindeki sıralamayla aynı: artefakt, elmas, süre
  function sirali() {
    return takimNolari().map(takimOzet).sort((a, b) => b.art - a.art || b.puan - a.puan || (a.sure ?? Infinity) - (b.sure ?? Infinity) || b.d.tamam - a.d.tamam || a.n - b.n);
  }
  function genel() {
    const S = takimNolari().map(takimOzet), bas = S.filter((s) => s.k.baslangic), bit = S.filter((s) => s.sure != null);
    const enHizli = bit.slice().sort((a, b) => a.sure - b.sure)[0] || null;
    const ilk = bas.length ? Math.min(...bas.map((s) => s.k.baslangic)) : null;
    const son = bit.length ? Math.max(...bit.map((s) => s.k.final)) : null;
    return { takim: S.length, basladi: bas.length, bitti: bit.length, foto: S.reduce((t2, s) => t2 + s.foto, 0), elmas: S.reduce((t2, s) => t2 + s.puan, 0),
      art: S.reduce((t2, s) => t2 + s.art, 0), artToplam: bas.reduce((t2, s) => t2 + s.r.length + bonusArtIdler().length, 0),
      enHizli, ortSure: bit.length ? bit.reduce((t2, s) => t2 + s.sure, 0) / bit.length : null, ilk, son };
  }
  // İstasyon başına: kaç takım geldi/bitirdi, ortalama/en kısa/en uzun görev süresi, artefakt, elmas, foto
  function istasyonlar() {
    const nolar = takimNolari().filter((n) => kayit(n).baslangic);
    const A = {};
    nolar.forEach((n) => adimlar(n).forEach((a) => (A[n + "/" + a.id] = a)));
    return Object.keys(VERI.istasyonlar).map((id) => {
      const L = nolar.map((n) => ({ n, a: A[n + "/" + id] })).filter((x) => x.a);
      // süre: yol dahil (önceki noktanın bitişinden bu noktanın bitişine); «Noktaya vardık» geç basılsa da doğru kalır
      const sureli = L.filter((x) => x.a.topMs != null).sort((x, y) => x.a.topMs - y.a.topMs);
      return { id, geldi: L.filter((x) => x.a.varis).length, bitti: L.filter((x) => x.a.bitis).length, takim: L.length,
        ort: sureli.length ? sureli.reduce((t2, x) => t2 + x.a.topMs, 0) / sureli.length : null,
        enHizli: sureli[0] ? { n: sureli[0].n, ms: sureli[0].a.topMs } : null,
        enYavas: sureli.length ? { n: sureli[sureli.length - 1].n, ms: sureli[sureli.length - 1].a.topMs } : null,
        art: L.filter((x) => x.a.art).length, elmas: L.reduce((t2, x) => t2 + x.a.elmas, 0), foto: L.reduce((t2, x) => t2 + x.a.foto, 0),
        hucre: Object.fromEntries(L.map((x) => [x.n, x.a])) };
    });
  }
  // Bonus görevleri (yol görevleri): takım başına foto, bulunan tür (kedi), artefakt, elmas
  function bonuslar() {
    const L = [];
    takimNolari().filter((n) => kayit(n).baslangic).forEach((n) => {
      for (const b in VERI.yol_gorevleri) {
        const g = VERI.yol_gorevleri[b], kay = ((kayit(n).bonus || {})[b]) || {}, tsler = Object.keys(kay).sort();
        const ogeler = tsler.map((x) => bonusOge(b, kay[x])).filter(Boolean);
        const turler = [...new Map(ogeler.map((o) => [o.id, o])).values()];
        L.push({ n, b, g, foto: tsler.length, turler, turSay: g.kediler ? turler.length + "/" + g.kediler.length : "",
          art: g.artefakt_var ? yon(n, b).artefakt === true : null, elmas: elmas(n, b) });
      }
    });
    return L;
  }
  // Bütün olaylar, saat sırasıyla (eskiden yeniye)
  function akis() {
    const L = [];
    takimNolari().forEach((n) => {
      const k = kayit(n);
      if (!k.baslangic) return;
      L.push({ ts: k.baslangic, n, olay: t("oBasla"), ayrinti: "" });
      for (const id in k.adimlar || {}) {
        const a = k.adimlar[id];
        if (a.varis) L.push({ ts: a.varis, n, olay: t("oVaris", { x: noktaAdi(id) }), ayrinti: a.mesafe != null ? "GPS " + a.mesafe + " m" : "" });
        if (a.bitis) L.push({ ts: a.bitis, n, olay: t("oBitis", { x: noktaAdi(id) }), ayrinti: (a.varis ? dk(a.bitis - a.varis) + " " + t("dk") : "") + (art(n, id) ? " ★" : "") });
      }
      for (const b in k.bonus || {}) for (const ts in k.bonus[b] || {}) {
        L.push({ ts: +ts, n, olay: t(VERI.yol_gorevleri[b] ? "oBonus" : "oEsya", { x: bonusEtiket(b, k.bonus[b][ts]) }), ayrinti: "" });
      }
      if (k.final) L.push({ ts: k.final, n, olay: t("oFinal"), ayrinti: sureYaz(k.final - k.baslangic) });
    });
    return L.sort((a, b) => a.ts - b.ts);
  }

  // ---------- fotoğraf dosya adları (ZIP) ----------
  const iki = (x) => String(x).padStart(2, "0");
  const slug = (s) => String(s || "").toLowerCase().replace(/[ıİ]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "foto";
  // Takımın bütün fotoğrafları: anahtar → { klasör içi dosya adı, etiket, saat }
  function fotoListesi(n) {
    const k = kayit(n), r = rota(n), kc = kucuk(n), L = [], sayac = {};
    const say = (s) => (sayac[s] = (sayac[s] || 0) + 1);
    Object.keys(kc).sort().forEach((key) => {
      let ad, et, ts = null, m;
      const tam = /^(.+)_tamam$/.exec(key);
      if ((m = /^b_(.+)_(\d+)$/.exec(key))) {
        const b = m[1], v = ((k.bonus || {})[b] || {})[m[2]], o = bonusOge(b, v), i = r.indexOf(b);
        ts = +m[2];
        et = bonusEtiket(b, v);
        const kok = (i >= 0 ? iki(i + 1) + "-" + b : "bonus-" + b) + (o ? "-" + slug(o.id) : "");
        ad = kok + "-" + say(kok);
      } else if (tam && VERI.istasyonlar[tam[1]]) {
        const id = tam[1];
        ts = (((k.adimlar || {})[id]) || {}).bitis || null;
        et = noktaAdi(id) + " · " + t("foto2");
        ad = iki(r.indexOf(id) + 1) + "-" + id + "-" + rt("odulFoto");
      } else if (VERI.istasyonlar[key]) {
        ts = (((k.adimlar || {})[key]) || {}).varis || null;
        et = noktaAdi(key) + " · " + t("foto1");
        ad = iki(r.indexOf(key) + 1) + "-" + key + "-" + rt("varisFoto");
      } else { et = key; ad = "diger-" + slug(key); }
      L.push({ key, ad, et, ts });
    });
    return L.sort((a, b) => (a.ad < b.ad ? -1 : a.ad > b.ad ? 1 : 0));
  }
  const klasor = (n) => "takim-" + iki(n);
  function uzanti(dataUrl) {
    const m = /^data:image\/(\w+)/.exec(dataUrl || "");
    return m ? (m[1] === "jpeg" ? "jpg" : m[1]) : "jpg";
  }

  // ---------- Excel sayfaları ----------
  function excelSayfalari() {
    const G = genel(), S = sirali(), simdi = Date.now();
    const tAd = (n) => takimRenkAdi(n), sa = (ts) => (ts ? saat(ts) : "");
    const ozet = [
      [TL(VERI.etkinlik.ad)],
      [rt("olusturma"), new Date(simdi).toLocaleString(DIL === "tr" ? "tr-TR" : "ru-RU")],
      [],
      [t("sBasladi"), G.basladi + "/" + G.takim],
      [t("sBitirdi"), G.bitti + "/" + G.takim],
      [rt("ilkBas"), sa(G.ilk)],
      [rt("sonFinal"), sa(G.son)],
      [rt("enHizliTakim"), G.enHizli ? takimEtiket(G.enHizli.n) + " · " + sureYaz(G.enHizli.sure) : ""],
      [rt("ortSure"), G.ortSure != null ? sureYaz(G.ortSure) : ""],
      [rt("toplamArt"), G.art],
      [rt("toplamElmas"), G.elmas * ELMAS_KAT],
      [t("sFoto"), G.foto],
      [],
      [t("sira"), rt("takimNo"), t("takim"), rt("takimAdi"), t("artefaktlar"), t("puan"), rt("elmasAdet"), t("tamamNokta"), t("raporBaslangic"), t("raporBitis"), t("toplamSure"), rt("sureDk"), t("sFoto")]
    ];
    const baslikSatir = ozet.length - 1;
    S.forEach((s, i) => ozet.push([i + 1, +s.n, tAd(s.n), s.k.ad || "", s.art, s.puan * ELMAS_KAT, s.puan, s.d.tamam + "/" + s.r.length,
      sa(s.k.baslangic), sa(s.k.final), s.sure != null ? sureYaz(s.sure) : "", s.sure != null ? dk(s.sure) : "", s.foto]));

    const nokta = [[rt("takimNo"), t("takim"), rt("sira2"), rt("nokta"), rt("planBas"), rt("planBit"), t("kVaris"), t("kBitis"), rt("yolDk"), rt("gorevDk"), rt("topDk"), rt("gec"), rt("mesafe"), t("artefakt"), t("puan"), rt("foto")]];
    takimNolari().filter((n) => kayit(n).baslangic).forEach((n) => adimlar(n).forEach((a) => nokta.push([+n, tAd(n), a.i + 1, noktaAdi(a.id), sa(a.pb), sa(a.ps), sa(a.varis), sa(a.bitis),
      dk(a.yolMs) ?? "", dk(a.gorevMs) ?? "", dk(a.topMs) ?? "", a.gec ? rt("evet") : "", a.mesafe ?? "", a.art ? "★" : "", a.elmas ? a.elmas * ELMAS_KAT : "", a.foto || ""])));

    const I = istasyonlar();
    const yd = " (" + rt("yolDahil") + "), " + t("dk");
    const ist = [[rt("nokta"), rt("geldi"), rt("bitti"), rt("ort") + yd, rt("enHizli"), rt("enHizli") + yd, rt("enYavas"), rt("enYavas") + yd, t("artefaktlar"), t("puan"), rt("foto")]];
    I.forEach((x) => ist.push([noktaAdi(x.id), x.geldi, x.bitti, dk(x.ort) ?? "", x.enHizli ? takimEtiket(x.enHizli.n) : "", x.enHizli ? dk(x.enHizli.ms) : "",
      x.enYavas ? takimEtiket(x.enYavas.n) : "", x.enYavas ? dk(x.enYavas.ms) : "", x.art, x.elmas * ELMAS_KAT, x.foto]));

    const nolar = takimNolari();
    const matris = [[rt("nokta")].concat(nolar.map((n) => takimEtiket(n)))];
    I.forEach((x) => matris.push([noktaAdi(x.id)].concat(nolar.map((n) => {
      const a = x.hucre[n];
      if (!a || a.topMs == null) return a && a.varis ? "…" : "";
      return dk(a.topMs) + (a.art ? " ★" : "") + (a.elmas ? " ◆" : "");
    }))));

    const bonus = [[rt("takimNo"), t("takim"), rt("gorev"), rt("foto"), rt("bulunan"), rt("turler"), t("artefakt"), t("puan")]];
    bonuslar().forEach((x) => bonus.push([+x.n, tAd(x.n), TL(x.g.baslik), x.foto, x.turSay, x.turler.map((o) => TL(o.ad)).join(", "), x.art == null ? "" : x.art ? "★" : "", x.elmas ? x.elmas * ELMAS_KAT : ""]));

    const ak = [[rt("saat"), rt("takimNo"), t("takim"), rt("olay"), rt("ayrinti")]];
    akis().forEach((o) => ak.push([saat(o.ts), +o.n, tAd(o.n), o.olay, o.ayrinti]));

    const foto = [[rt("takimNo"), t("takim"), rt("saat"), rt("ayrinti"), rt("dosya")]];
    takimNolari().forEach((n) => fotoListesi(n).forEach((f) => foto.push([+n, tAd(n), sa(f.ts), f.et, klasor(n) + "/" + f.ad + "." + uzanti(kucuk(n)[f.key])])));

    return [
      { ad: rt("sOzet"), satirlar: ozet, kalin: [0, baslikSatir], genislik: [26, 16, 18, 18, 12, 12, 12, 10, 12, 12, 13, 11, 8] },
      { ad: rt("sNokta"), satirlar: nokta, kalin: [0], dondur: true, genislik: [6, 18, 8, 34, 10, 10, 10, 10, 10, 11, 11, 12, 12, 10, 10, 7] },
      { ad: rt("sIstasyon"), satirlar: ist, kalin: [0], dondur: true, genislik: [34, 9, 10, 12, 22, 12, 22, 12, 12, 10, 8] },
      { ad: rt("sMatris"), satirlar: matris, kalin: [0], dondur: true, genislik: [34].concat(nolar.map(() => 16)) },
      { ad: rt("sBonus"), satirlar: bonus, kalin: [0], dondur: true, genislik: [6, 18, 30, 7, 10, 60, 10, 10] },
      { ad: rt("sAkis"), satirlar: ak, kalin: [0], dondur: true, genislik: [8, 6, 18, 60, 18] },
      { ad: rt("sFoto"), satirlar: foto, kalin: [0], dondur: true, genislik: [6, 18, 8, 50, 44] }
    ];
  }

  // ---------- ZIP (sıkıştırmasız, STORE) ----------
  const CRC = (() => { const T = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[i] = c >>> 0; } return T; })();
  function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  const enc = new TextEncoder();
  // dosyalar: [{ ad, veri: Uint8Array }] → Blob (application/zip)
  function zip(dosyalar, tur) {
    const d = new Date(), saatD = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const tarihD = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const parcalar = [], merkez = [];
    let ofset = 0;
    for (const f of dosyalar) {
      const ad = enc.encode(f.ad), v = f.veri, crc = crc32(v);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, saatD, true); h.setUint16(12, tarihD, true); h.setUint32(14, crc, true); h.setUint32(18, v.length, true); h.setUint32(22, v.length, true);
      h.setUint16(26, ad.length, true); h.setUint16(28, 0, true);
      parcalar.push(h.buffer, ad, v);
      const m = new DataView(new ArrayBuffer(46));
      m.setUint32(0, 0x02014b50, true); m.setUint16(4, 20, true); m.setUint16(6, 20, true); m.setUint16(8, 0x0800, true); m.setUint16(10, 0, true);
      m.setUint16(12, saatD, true); m.setUint16(14, tarihD, true); m.setUint32(16, crc, true); m.setUint32(20, v.length, true); m.setUint32(24, v.length, true);
      m.setUint16(28, ad.length, true); m.setUint32(42, ofset, true);
      merkez.push(m.buffer, ad);
      ofset += 30 + ad.length + v.length;
    }
    const mBoy = merkez.reduce((t2, x) => t2 + x.byteLength, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, dosyalar.length, true); e.setUint16(10, dosyalar.length, true);
    e.setUint32(12, mBoy, true); e.setUint32(16, ofset, true);
    return new Blob(parcalar.concat(merkez, [e.buffer]), { type: tur || "application/zip" });
  }

  // ---------- XLSX ----------
  const xe = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function sutun(i) { let s = ""; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sayfaXml(s) {
    const kalin = new Set(s.kalin || []);
    let x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">';
    x += s.dondur ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
    if (s.genislik && s.genislik.length) x += "<cols>" + s.genislik.map((g, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + g + '" customWidth="1"/>').join("") + "</cols>";
    x += "<sheetData>";
    s.satirlar.forEach((satir, r) => {
      x += '<row r="' + (r + 1) + '">';
      (satir || []).forEach((v, c) => {
        if (v === "" || v == null) return;
        const ref = sutun(c) + (r + 1), st = kalin.has(r) ? ' s="1"' : "";
        if (typeof v === "number" && isFinite(v)) x += '<c r="' + ref + '"' + st + "><v>" + v + "</v></c>";
        else x += '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xe(v) + "</t></is></c>";
      });
      x += "</row>";
    });
    return x + "</sheetData></worksheet>";
  }
  function xlsx(sayfalar) {
    const adlar = [];
    sayfalar.forEach((s, i) => {
      let ad = String(s.ad).replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "S" + (i + 1);
      while (adlar.includes(ad)) ad = ad.slice(0, 28) + " " + (i + 1);
      adlar.push(ad);
    });
    const ust = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const F = [];
    const ekle = (ad, metin) => F.push({ ad, veri: enc.encode(metin) });
    ekle("[Content_Types].xml", ust + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      sayfalar.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("") + "</Types>");
    ekle("_rels/.rels", ust + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    ekle("xl/workbook.xml", ust + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      adlar.map((ad, i) => '<sheet name="' + xe(ad) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join("") + "</sheets></workbook>");
    ekle("xl/_rels/workbook.xml.rels", ust + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      adlar.map((ad, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join("") +
      '<Relationship Id="rId' + (adlar.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    ekle("xl/styles.xml", ust + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3E7C9"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
    sayfalar.forEach((s, i) => ekle("xl/worksheets/sheet" + (i + 1) + ".xml", sayfaXml(s)));
    return zip(F, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }

  // ---------- indirme ----------
  function dosyaAdi(uzanti2) {
    const d = new Date(), tarih = d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate()) + "_" + iki(d.getHours()) + iki(d.getMinutes());
    return (DIL === "tr" ? "1001-direk-rapor_" : "1001-kolonna-otchet_") + tarih + "." + uzanti2;
  }
  function indir(blob, ad) {
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = ad; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  function excelBlob() { return xlsx(excelSayfalari()); }
  function excelIndir() { indir(excelBlob(), dosyaAdi("xlsx")); }
  function dataUrlBayt(u) {
    const i = u.indexOf(",");
    if (i < 0) return null;
    const ham = atob(u.slice(i + 1)), b = new Uint8Array(ham.length);
    for (let j = 0; j < ham.length; j++) b[j] = ham.charCodeAt(j);
    return b;
  }
  // Excel + her takımın bütün fotoğrafları (tam boy; inmezse küçük kopya), takım klasörlerinde
  async function hepsiniIndir(durum) {
    const yaz = (s) => durum && durum(s);
    yaz(rt("hazirlaniyor"));
    const kok = dosyaAdi("zip").replace(/\.zip$/, "") + "/";
    const F = [{ ad: kok + dosyaAdi("xlsx").replace(/_\d{4}-.*$/, "") + ".xlsx", veri: new Uint8Array(await excelBlob().arrayBuffer()) }];
    const nolar = takimNolari().filter((n) => Object.keys(kucuk(n)).length), uyarilar = [];
    let fotoSay = 0;
    for (let i = 0; i < nolar.length; i++) {
      const n = nolar[i];
      yaz(rt("fotoIndir", { i: i + 1, n: nolar.length }));
      let buyuk = {};
      if (DB.var()) { try { buyuk = (await DB.istek("GET", "foto/" + n, undefined, 120000)) || {}; } catch (e) { uyarilar.push(rt("fotoHata", { n })); } }
      for (const f of fotoListesi(n)) {
        const src = buyuk[f.key] || kucuk(n)[f.key], b = src && dataUrlBayt(src);
        if (!b) continue;
        F.push({ ad: kok + klasor(n) + "/" + f.ad + "." + uzanti(src), veri: b });
        fotoSay++;
      }
      buyuk = null;
    }
    yaz(rt("zipHazirlaniyor"));
    await new Promise((r) => setTimeout(r, 30));
    const blob = zip(F);
    indir(blob, dosyaAdi("zip"));
    yaz(rt("hazir", { f: fotoSay, mb: (blob.size / 1048576).toFixed(1) }) + (uyarilar.length ? " · " + uyarilar.join(" · ") : ""));
    return { blob, fotoSay, dosyaSay: F.length };
  }

  return { rt, adimlar, takimOzet, sirali, genel, istasyonlar, bonuslar, akis, fotoListesi, excelSayfalari, excelBlob, excelIndir, hepsiniIndir, xlsx, zip, dk, crc32 };
})();
