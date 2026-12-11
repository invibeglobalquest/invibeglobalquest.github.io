// Davet girişi — misafir sayfası (davet.html) ve yönetim paneli (davet-panel.html) ortak kodu.
// Quest ile aynı Firebase Realtime Database'i kullanır; veriler "davet/" dalında durur.
//   davet/ayar     { ad, kapali, oturum }      herkes okur, yalnızca yönetici yazar
//   davet/girisler { <id>: { ad, zaman, cihaz?, kaynak? } }  herkes YENİ kayıt ekleyebilir, yalnızca yönetici okur/siler
//   davet/liste    { <id>: { ad, not? } }       ön davetli listesi (isteğe bağlı), yalnızca yönetici
"use strict";

const DV = {
  cfg: null,
  async ayarYukle() {
    if (this.cfg) return this.cfg;
    const r = await fetch("data.json?t=" + Date.now(), { cache: "no-store" });
    const j = await r.json();
    const e = j.etkinlik || {};
    this.cfg = {
      url: String(e.senkron_url || "").trim().replace(/\/+$/, ""),
      key: String(e.firebase_api_key || "").trim(),
      alan: e.hesap_alani || "invibequest.app",
      site: (e.site_url || location.origin + location.pathname.replace(/[^/]*$/, "")).replace(/\/?$/, "/") // site_url boşsa bulunduğu klasör (başka sitede alt klasöre kopya)
    };
    return this.cfg;
  },
  async istek(method, yol, govde, tk) {
    const ac = new AbortController();
    const z = setTimeout(() => ac.abort(), 15000);
    try {
      const opt = { method, signal: ac.signal, headers: {} };
      if (govde !== undefined) { opt.body = JSON.stringify(govde); opt.headers["Content-Type"] = "application/json"; }
      const r = await fetch(this.cfg.url + "/" + yol + ".json" + (tk ? "?auth=" + encodeURIComponent(tk) : ""), opt);
      if (!r.ok) { const e = new Error("HTTP " + r.status); e.durum = r.status; throw e; }
      const t = await r.text();
      return t ? JSON.parse(t) : null;
    } finally { clearTimeout(z); }
  }
};

// Türkçe harfleri ve büyük/küçük farkını yok sayan karşılaştırma anahtarı
function dvNorm(s) {
  return String(s || "").toLocaleLowerCase("tr")
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();
}
function dvBaslikHarf(s) {
  return String(s || "").replace(/\s+/g, " ").trim().split(" ")
    .map((w) => w ? w.charAt(0).toLocaleUpperCase("tr") + w.slice(1) : w).join(" ");
}
function dvSaat(ms) {
  if (!ms) return "";
  try { return new Date(ms).toLocaleTimeString(DV_DIL === "ru" ? "ru-RU" : "tr-TR", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
}
function dvEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
const $d = (id) => document.getElementById(id);

// ---------- Dil (RU / TR) — quest ile aynı tercih anahtarı (kv_dil) ----------
const DVT = {
  tr: {
    sayfaBaslik: "Davetli Listesi", hosgeldiniz: "Hoş geldiniz",
    aciklama: "Girişinizin kaydedilmesi için adınızı ve soyadınızı yazın.",
    adYer: "Adınız Soyadınız", gonder: "Giriş yap", gonderiliyor: "Gönderiliyor…",
    birlikte: "Birlikte geldiğiniz kişiler aynı telefondan sırayla giriş yapabilir.",
    hosgeldinizAd: "Hoş geldiniz, {ad}!", kaydedildi: "Girişiniz kaydedildi", zatenKayitli: "Girişiniz zaten kayıtlı", iyiEglenceler: "İyi eğlenceler!",
    baskasi: "Yanımdaki kişi için de giriş yap",
    kapali: "Giriş şu an kapalı. Lütfen kapıdaki görevliye adınızı söyleyin.",
    adSoyad: "Lütfen adınızı ve soyadınızı birlikte yazın.", uzun: "İsim çok uzun görünüyor.",
    gonderilemedi: "Gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.",
    panel: "Davet Paneli", pinAcik: "Quest yönetici PIN'iniz ile girin.", giris: "Giriş", pinYanlis: "PIN yanlış.",
    baglanamadi: "Bağlanılamadı, internet bağlantısını kontrol edin.", cikis: "Çıkış",
    canli: "Canlı · {s}", baglantiYok: "Bağlantı yok · son güncelleme {s}", baglanamadiKisa: "Bağlanılamadı", baglaniyor: "Bağlanıyor…",
    kurulumBaslik: "Bir kerelik kurulum gerekiyor",
    kurulumAcik: "Firebase veritabanı davet girişlerine henüz izin vermiyor. Firebase → Realtime Database → Rules sayfasına aşağıdaki kuralları yapıştırıp Publish'e basın, sonra bu sayfayı yenileyin.",
    kurallarKopyala: "Kuralları kopyala", kurallarKopyalandi: "Kurallar kopyalandı",
    girisYapan: "Giriş yapan", kisiGeldi: "kişi giriş yaptı", ozetListe: "{a} / {b} davetli geldi · {c} kişi listede yok",
    misafirLinki: "Misafir linki", linkKopyala: "Linki kopyala", paylas: "Paylaş", linkKopyalandi: "Link kopyalandı",
    paylasMetin: "Girişte adınızı ve soyadınızı bu linkten yazın / На входе отметьтесь по этой ссылке",
    etkinlikEtiket: "Etkinlik adı (misafirler görür)", etkinlikYer: "ör. Ayşe & Mehmet Düğünü", etkinlikKaydedildi: "Etkinlik adı kaydedildi",
    acikDurum: "Giriş açık: misafirler linkten kayıt yapabiliyor", kapaliDurum: "Giriş kapalı: misafirler kayıt yapamıyor",
    girisKapat: "Girişi kapat", girisAc: "Girişi aç",
    gelenler: "Gelenler", gelmeyenler: "Gelmeyenler", liste: "Liste", ara: "İsim ara…",
    listedeYok: "Listede yok", kezYazdi: "{n} kez yazdı", yazdigi: "yazdığı: {x}", gorevliIsaretledi: "görevli işaretledi",
    listedenCikar: "Listeden çıkar", listedenCikarildi: "{ad} listeden çıkarıldı",
    sil: "Sil", silAria: "{ad} girişini sil", emin: "Emin misiniz?",
    bosGelen: "Henüz kimse giriş yapmadı. Misafir linkini paylaştığınızda girişler burada anında görünür.",
    aramaBos: "Aramaya uyan kayıt yok.", girisYaptir: "Giriş yaptır",
    listeYok: "Davetli listesi yüklemediniz. “Liste” sekmesinden eklerseniz kimin gelmediğini burada görürsünüz.",
    herkesGeldi: "Listedeki herkes geldi.",
    kaydedilemedi: "Kaydedilemedi, tekrar deneyin.", silinemedi: "Silinemedi, tekrar deneyin.",
    listeAcik: "Davetli listesi isteğe bağlı. Yüklerseniz girişler listeyle eşleşir ve kimin gelmediğini görürsünüz; listede olmayanlar da giriş yapabilir. Her satıra bir kişi yazın, isterseniz noktalı virgülle not ekleyin (masa, +1…). Excel'den sütun kopyalamak ya da .csv dosyası seçmek de olur.",
    listeYer: "Ayşe Yılmaz; Masa 4\nАнна Петрова\nElif Kaya; +1",
    listeyeEkle: "Listeye ekle", dosyaSec: "Dosya seç", indir: "Excel için indir (CSV)", listeSil: "Listeyi sil", girisSifirla: "Girişleri sıfırla", vazgec: "Vazgeç",
    isimYok: "Eklenecek isim bulunamadı.", eklendi: "{n} kişi eklendi", zatenListede: ", {m} kişi zaten listedeydi", eklenemedi: "Eklenemedi, tekrar deneyin.",
    listeSilOnay: "Davetli listesi silinecek (girişler kalır).", listeSilindi: "Liste silindi",
    sifirlaOnay: "Tüm girişler silinecek ve misafir telefonlarındaki “giriş yaptınız” işareti sıfırlanacak. Yeni etkinlik için kullanın.", sifirlandi: "Girişler sıfırlandı",
    csv: ["Ad Soyad", "Not", "Durum", "Giriş saati", "Listede"], geldi: "Geldi", gelmedi: "Gelmedi", evet: "Evet", hayir: "Hayır", csvDosya: "davetli-listesi.csv"
  },
  ru: {
    sayfaBaslik: "Список гостей", hosgeldiniz: "Добро пожаловать",
    aciklama: "Чтобы отметить ваш приход, напишите имя и фамилию.",
    adYer: "Имя и фамилия", gonder: "Отметиться", gonderiliyor: "Отправляем…",
    birlikte: "Те, кто пришёл с вами, могут по очереди отметиться с этого же телефона.",
    hosgeldinizAd: "Добро пожаловать, {ad}!", kaydedildi: "Ваш приход отмечен", zatenKayitli: "Вы уже отмечены", iyiEglenceler: "Хорошего вечера!",
    baskasi: "Отметить человека рядом со мной",
    kapali: "Регистрация сейчас закрыта. Пожалуйста, назовите своё имя администратору на входе.",
    adSoyad: "Пожалуйста, напишите имя и фамилию полностью.", uzun: "Слишком длинное имя.",
    gonderilemedi: "Не удалось отправить. Проверьте интернет и попробуйте ещё раз.",
    panel: "Панель гостей", pinAcik: "Войдите с PIN-кодом организатора квеста.", giris: "Войти", pinYanlis: "Неверный PIN.",
    baglanamadi: "Нет соединения, проверьте интернет.", cikis: "Выйти",
    canli: "Онлайн · {s}", baglantiYok: "Нет связи · обновлено в {s}", baglanamadiKisa: "Нет соединения", baglaniyor: "Подключение…",
    kurulumBaslik: "Нужна однократная настройка",
    kurulumAcik: "База Firebase пока не принимает отметки гостей. Вставьте правила ниже в Firebase → Realtime Database → Rules, нажмите Publish и обновите эту страницу.",
    kurallarKopyala: "Скопировать правила", kurallarKopyalandi: "Правила скопированы",
    girisYapan: "Пришли", kisiGeldi: "человек отметились", ozetListe: "{a} из {b} приглашённых пришли · {c} нет в списке",
    misafirLinki: "Ссылка для гостей", linkKopyala: "Копировать ссылку", paylas: "Поделиться", linkKopyalandi: "Ссылка скопирована",
    paylasMetin: "На входе отметьтесь по этой ссылке / Girişte adınızı ve soyadınızı bu linkten yazın",
    etkinlikEtiket: "Название мероприятия (видят гости)", etkinlikYer: "напр. Свадьба Анны и Мехмета", etkinlikKaydedildi: "Название сохранено",
    acikDurum: "Регистрация открыта: гости отмечаются по ссылке", kapaliDurum: "Регистрация закрыта: гости не могут отмечаться",
    girisKapat: "Закрыть регистрацию", girisAc: "Открыть регистрацию",
    gelenler: "Пришли", gelmeyenler: "Не пришли", liste: "Список", ara: "Поиск по имени…",
    listedeYok: "Нет в списке", kezYazdi: "отметился {n} раза", yazdigi: "написал(а): {x}", gorevliIsaretledi: "отметил администратор",
    listedenCikar: "Убрать из списка", listedenCikarildi: "{ad} убран(а) из списка",
    sil: "Удалить", silAria: "Удалить отметку: {ad}", emin: "Точно?",
    bosGelen: "Пока никто не отметился. Когда вы отправите ссылку гостям, их отметки сразу появятся здесь.",
    aramaBos: "Ничего не найдено.", girisYaptir: "Отметить",
    listeYok: "Список гостей не загружен. Добавьте его во вкладке «Список» — здесь будет видно, кто ещё не пришёл.",
    herkesGeldi: "Все из списка пришли.",
    kaydedilemedi: "Не удалось сохранить, попробуйте ещё раз.", silinemedi: "Не удалось удалить, попробуйте ещё раз.",
    listeAcik: "Список гостей необязателен. Если его загрузить, отметки сопоставляются со списком и видно, кто не пришёл; отметиться могут и те, кого нет в списке. По одному человеку в строке, после точки с запятой можно добавить заметку (стол, +1…). Можно вставить столбец из Excel или выбрать файл .csv.",
    listeYer: "Анна Петрова; Стол 4\nAyşe Yılmaz\nИван Смирнов; +1",
    listeyeEkle: "Добавить в список", dosyaSec: "Выбрать файл", indir: "Скачать для Excel (CSV)", listeSil: "Удалить список", girisSifirla: "Сбросить отметки", vazgec: "Отмена",
    isimYok: "Не найдено ни одного имени.", eklendi: "Добавлено: {n}", zatenListede: ", уже были в списке: {m}", eklenemedi: "Не удалось добавить, попробуйте ещё раз.",
    listeSilOnay: "Список гостей будет удалён (отметки останутся).", listeSilindi: "Список удалён",
    sifirlaOnay: "Все отметки будут удалены, а метка «вы отметились» на телефонах гостей сбросится. Используйте для нового мероприятия.", sifirlandi: "Отметки сброшены",
    csv: ["Имя и фамилия", "Заметка", "Статус", "Время прихода", "В списке"], geldi: "Пришёл", gelmedi: "Не пришёл", evet: "Да", hayir: "Нет", csvDosya: "spisok-gostey.csv"
  }
};
let DV_DIL = (() => {
  try { const d = localStorage.getItem("kv_dil"); if (d === "tr" || d === "ru") return d; } catch (e) {}
  return (navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "ru";
})();
function dt(k, v) {
  let s = (DVT[DV_DIL] && DVT[DV_DIL][k]) ?? DVT.tr[k] ?? k;
  if (v && typeof s === "string") for (const x in v) s = s.split("{" + x + "}").join(v[x]);
  return s;
}
// data-t (metin), data-tp (placeholder), data-ta (aria-label) olan öğeleri çevirir; dil düğmelerini bağlar
function dvDilUygula(sonra) {
  document.documentElement.lang = DV_DIL;
  document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = dt(e.dataset.t)));
  document.querySelectorAll("[data-tp]").forEach((e) => (e.placeholder = dt(e.dataset.tp)));
  document.querySelectorAll("[data-ta]").forEach((e) => e.setAttribute("aria-label", dt(e.dataset.ta)));
  document.querySelectorAll(".dil-btn").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.dil === DV_DIL);
    b.onclick = () => {
      DV_DIL = b.dataset.dil;
      try { localStorage.setItem("kv_dil", DV_DIL); } catch (e) {}
      dvDilUygula(sonra);
    };
  });
  if (sonra) sonra();
}

// ---------- Misafir sayfası ----------
async function misafirBaslat() {
  const form = $d("form"), ad = $d("ad"), btn = $d("gonder"), msg = $d("mesaj");
  let ayar = {}, mesgul = false, sonKayit = null, sonYeni = false, msgKey = "";
  const hafiza = () => { try { return JSON.parse(localStorage.getItem("dv_giris") || "null"); } catch (e) { return null; } };
  const hatirla = (v) => { try { localStorage.setItem("dv_giris", JSON.stringify(v)); } catch (e) {} };
  let cihaz = null;
  try { cihaz = localStorage.getItem("dv_cihaz"); if (!cihaz) { cihaz = Math.random().toString(36).slice(2, 12); localStorage.setItem("dv_cihaz", cihaz); } } catch (e) {}

  const mesaj = (k) => { msgKey = k; msg.textContent = k ? dt(k) : ""; };
  const goster = (hangi) => { ["girisKutu", "tamamKutu", "kapaliKutu"].forEach((k) => ($d(k).hidden = k !== hangi)); };
  const tamamCiz = () => {
    if (!sonKayit) return;
    $d("tamamBaslik").textContent = dt("hosgeldinizAd", { ad: sonKayit.ad.split(" ")[0] });
    $d("tamamAlt").textContent = dt(sonYeni ? "kaydedildi" : "zatenKayitli") + (sonKayit.zaman ? " · " + dvSaat(sonKayit.zaman) : "") + ". " + dt("iyiEglenceler");
    $d("tamamAd").textContent = sonKayit.ad;
  };
  const tamam = (kayit, yeni) => { sonKayit = kayit; sonYeni = yeni; tamamCiz(); goster("tamamKutu"); };
  const yaziCiz = () => {
    $d("ustYazi").textContent = ayar.ad || dt("hosgeldiniz");
    document.title = dt("sayfaBaslik") + (ayar.ad ? " · " + ayar.ad : "");
    if (!mesgul) btn.textContent = dt("gonder");
    if (msgKey) msg.textContent = dt(msgKey);
    tamamCiz();
  };
  dvDilUygula(yaziCiz);

  $d("baskasi").onclick = () => { ad.value = ""; mesaj(""); goster("girisKutu"); ad.focus(); };

  try {
    await DV.ayarYukle();
    ayar = (await DV.istek("GET", "davet/ayar")) || {};
  } catch (e) { /* ayar okunamazsa varsayılanla devam */ }
  yaziCiz();
  const h = hafiza();
  if (ayar.kapali) goster("kapaliKutu");
  else if (h && h.ad && (h.oturum || "") === (ayar.oturum || "")) tamam(h, false);
  else goster("girisKutu");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (mesgul) return;
    const deger = dvBaslikHarf(ad.value);
    if (deger.split(" ").length < 2 || deger.length < 5) { mesaj("adSoyad"); ad.focus(); return; }
    if (deger.length > 80) { mesaj("uzun"); return; }
    mesgul = true; btn.disabled = true; btn.textContent = dt("gonderiliyor"); mesaj("");
    try {
      if (!DV.cfg) await DV.ayarYukle();
      const govde = { ad: deger, zaman: { ".sv": "timestamp" } };
      if (cihaz) govde.cihaz = cihaz;
      await DV.istek("POST", "davet/girisler", govde);
      const kayit = { ad: deger, zaman: Date.now(), oturum: ayar.oturum || "" };
      hatirla(kayit);
      tamam(kayit, true);
    } catch (err) {
      mesaj(err.durum === 401 || err.durum === 403 ? "kapali" : "gonderilemedi");
    } finally {
      mesgul = false; btn.disabled = false; btn.textContent = dt("gonder");
    }
  });
}

// ---------- Yönetim paneli ----------
const PANEL = {
  oturumAnahtar: "dv_oturum",
  oturum: null,
  veri: { ayar: {}, liste: {}, girisler: {} },
  sekme: "gelen",
  ara: "",
  zamanlayici: null,
  sonBasari: 0,
  durum: "baglaniyor",

  // Firebase Authentication (quest'in yönetici hesabı: yonetici@<alan>, şifre quest#PIN)
  async auth(yol, govde, form) {
    const url = (yol === "token" ? "https://securetoken.googleapis.com/v1/token" : "https://identitytoolkit.googleapis.com/v1/" + yol) + "?key=" + encodeURIComponent(DV.cfg.key);
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" },
      body: form ? new URLSearchParams(govde).toString() : JSON.stringify(govde)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || "HTTP " + r.status); e.kod = e.message; throw e; }
    return j;
  },
  kaydet(j) {
    this.oturum = { idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token, exp: Date.now() + (+(j.expiresIn || j.expires_in || 3600)) * 1000 - 120000 };
    try { localStorage.setItem(this.oturumAnahtar, JSON.stringify(this.oturum)); } catch (e) {}
  },
  async token() {
    if (!this.oturum) { try { this.oturum = JSON.parse(localStorage.getItem(this.oturumAnahtar) || "null"); } catch (e) {} }
    if (!this.oturum) return null;
    if (Date.now() > this.oturum.exp) this.kaydet(await this.auth("token", { grant_type: "refresh_token", refresh_token: this.oturum.refreshToken }, true));
    return this.oturum.idToken;
  },
  cikis() { this.oturum = null; try { localStorage.removeItem(this.oturumAnahtar); } catch (e) {} },
  async db(method, yol, govde) { return DV.istek(method, yol, govde, await this.token()); },

  async baslat() {
    dvDilUygula(() => { this.durumCiz(); if (!$d("panel").hidden) this.ciz(); });
    await DV.ayarYukle();
    $d("pinForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = $d("pinBtn"); if (b.disabled) return;
      b.disabled = true; $d("pinHata").textContent = "";
      try {
        this.kaydet(await this.auth("accounts:signInWithPassword", { email: "yonetici@" + DV.cfg.alan, password: "quest#" + $d("pin").value.trim(), returnSecureToken: true }));
        $d("pin").value = "";
        this.ac();
      } catch (err) {
        $d("pinHata").textContent = dt(/INVALID|PASSWORD|NOT_FOUND|CREDENTIAL/.test(err.kod || "") ? "pinYanlis" : "baglanamadi");
      } finally { b.disabled = false; }
    });
    $d("cikisBtn").onclick = () => { this.cikis(); clearInterval(this.zamanlayici); $d("panel").hidden = true; $d("girisEkran").hidden = false; };
    this.olaylariBagla();
    let var_ = false;
    try { var_ = !!(await this.token()); } catch (e) { this.cikis(); }
    if (var_) this.ac(); else $d("girisEkran").hidden = false;
  },

  ac() {
    $d("girisEkran").hidden = true; $d("panel").hidden = false;
    const link = DV.cfg.site + "davet.html";
    $d("misafirLink").textContent = link;
    try {
      const q = qrcode(0, "M"); q.addData(link); q.make();
      $d("qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (e) {}
    this.yenile();
    clearInterval(this.zamanlayici);
    this.zamanlayici = setInterval(() => { if (!document.hidden) this.yenile(); }, 4000);
  },

  durumCiz() {
    const b = $d("baglanti"); if (!b) return;
    if (this.durum === "iyi") { b.textContent = dt("canli", { s: dvSaat(this.sonBasari) }); b.className = "baglanti iyi"; }
    else if (this.durum === "kotu") { b.textContent = this.sonBasari ? dt("baglantiYok", { s: dvSaat(this.sonBasari) }) : dt("baglanamadiKisa"); b.className = "baglanti kotu"; }
    else { b.textContent = dt("baglaniyor"); b.className = "baglanti"; }
  },

  async yenile() {
    try {
      const v = (await this.db("GET", "davet")) || {};
      this.veri = { ayar: v.ayar || {}, liste: v.liste || {}, girisler: v.girisler || {} };
      this.sonBasari = Date.now(); this.durum = "iyi";
      $d("kurulum").hidden = true;
      this.durumCiz();
      this.ciz();
    } catch (e) {
      if (e.durum === 401 || e.durum === 403) {
        // ya oturum düştü ya da Firebase kurallarına davet dalı eklenmemiş
        $d("kurulum").hidden = false;
        $d("kuralMetni").value = DAVET_KURALLARI(DV.cfg.alan);
      }
      this.durum = "kotu"; this.durumCiz();
    }
  },

  // Girişleri listeyle eşleştirir: aynı kişi iki kez yazdıysa tek sayılır
  hesapla() {
    const liste = Object.entries(this.veri.liste).map(([id, l]) => ({ id, ad: l.ad || "", not: l.not || "", n: dvNorm(l.ad) }));
    const tamEs = new Map(liste.map((l) => [l.n, l]));
    const girisler = Object.entries(this.veri.girisler).map(([id, g]) => ({ id, ad: g.ad || "", zaman: +g.zaman || 0, kaynak: g.kaynak || "" })).sort((a, b) => a.zaman - b.zaman);
    const kisiler = new Map();
    for (const g of girisler) {
      const n = dvNorm(g.ad);
      let l = tamEs.get(n);
      if (!l) {
        const k = n.split(" ");
        const ad = liste.filter((x) => { const w = x.n.split(" "); return k.every((p) => w.includes(p)); });
        if (ad.length === 1) l = ad[0];
      }
      const anahtar = l ? "l:" + l.id : "n:" + n;
      const p = kisiler.get(anahtar);
      if (p) p.kayitlar.push(g);
      else kisiler.set(anahtar, { anahtar, ad: l ? l.ad : g.ad, not: l ? l.not : "", listede: !!l, liste: l || null, zaman: g.zaman, kayitlar: [g] });
    }
    const gelenListe = new Set([...kisiler.values()].filter((p) => p.liste).map((p) => p.liste.id));
    return { liste, gelenler: [...kisiler.values()].sort((a, b) => b.zaman - a.zaman), gelmeyenler: liste.filter((l) => !gelenListe.has(l.id)).sort((a, b) => a.ad.localeCompare(b.ad, DV_DIL)) };
  },

  ciz() {
    const { ayar } = this.veri;
    const h = this.hesapla();
    if (document.activeElement !== $d("etkinlikAdi")) $d("etkinlikAdi").value = ayar.ad || "";
    $d("kapaliDurum").textContent = dt(ayar.kapali ? "kapaliDurum" : "acikDurum");
    $d("kapaliBtn").textContent = dt(ayar.kapali ? "girisAc" : "girisKapat");
    $d("kapaliDurum").className = ayar.kapali ? "durum kapali" : "durum acik";

    const gelen = h.gelenler.length, davetli = h.liste.length, listeden = h.gelenler.filter((p) => p.listede).length;
    $d("sayGelen").textContent = gelen;
    $d("sayAlt").textContent = davetli ? dt("ozetListe", { a: listeden, b: davetli, c: gelen - listeden }) : dt("kisiGeldi");
    $d("bar").hidden = !davetli;
    $d("barIc").style.width = davetli ? Math.min(100, listeden / davetli * 100) + "%" : "0";
    $d("tGelen").textContent = gelen; $d("tGelmeyen").textContent = h.gelmeyenler.length; $d("tListe").textContent = davetli;

    const q = dvNorm(this.ara), kelime = q ? q.split(" ") : [];
    const uyar = (s) => !kelime.length || kelime.every((k) => dvNorm(s).includes(k));
    const kutu = $d("satirlar"); kutu.replaceChildren();
    const bos = $d("bos");
    let n = 0;
    if (this.sekme === "gelen") {
      for (const p of h.gelenler) {
        if (!uyar(p.ad + " " + p.not)) continue; n++;
        const li = dvEl("li", "satir");
        const sol = dvEl("div", "kim");
        const ad = dvEl("div", "ad", p.ad);
        if (!p.listede && davetli) ad.append(dvEl("span", "etiket uyari", dt("listedeYok")));
        if (p.kayitlar.length > 1) ad.append(dvEl("span", "etiket", dt("kezYazdi", { n: p.kayitlar.length })));
        sol.append(ad);
        const alt = dvEl("div", "alt");
        alt.append(dvEl("span", "saat", dvSaat(p.zaman)));
        const yazilan = p.kayitlar.map((k) => k.ad).filter((a) => a !== p.ad);
        if (yazilan.length) alt.append(" · " + dt("yazdigi", { x: [...new Set(yazilan)].join(", ") }));
        if (p.kayitlar.some((k) => k.kaynak === "gorevli")) alt.append(" · " + dt("gorevliIsaretledi"));
        if (p.not) alt.append(" · " + p.not);
        sol.append(alt);
        li.append(sol, this.silDugmesi(p));
        kutu.append(li);
      }
      if (!n) bos.textContent = dt(q ? "aramaBos" : "bosGelen");
    } else if (this.sekme === "gelmeyen") {
      for (const l of h.gelmeyenler) {
        if (!uyar(l.ad + " " + l.not)) continue; n++;
        const li = dvEl("li", "satir");
        const sol = dvEl("div", "kim");
        sol.append(dvEl("div", "ad", l.ad));
        if (l.not) sol.append(dvEl("div", "alt", l.not));
        const b = dvEl("button", "btn ana", dt("girisYaptir")); b.type = "button";
        b.onclick = async () => { b.disabled = true; try { await this.db("POST", "davet/girisler", { ad: l.ad, zaman: { ".sv": "timestamp" }, kaynak: "gorevli" }); await this.yenile(); } catch (e) { b.disabled = false; this.bildir(dt("kaydedilemedi")); } };
        li.append(sol, b, this.listedenSilDugmesi(l));
        kutu.append(li);
      }
      if (!n) bos.textContent = dt(!davetli ? "listeYok" : q ? "aramaBos" : "herkesGeldi");
    }
    bos.hidden = this.sekme === "liste" || n > 0;
    $d("listeAlani").hidden = this.sekme !== "liste";
    $d("aramaSatir").hidden = this.sekme === "liste";
    kutu.hidden = this.sekme === "liste";
  },

  silDugmesi(p) {
    const b = dvEl("button", "btn sade", dt("sil")); b.type = "button";
    b.setAttribute("aria-label", dt("silAria", { ad: p.ad }));
    let hazir = 0;
    b.onclick = async () => {
      if (Date.now() - hazir > 3000) { hazir = Date.now(); b.textContent = dt("emin"); b.classList.add("tehlike"); setTimeout(() => { b.textContent = dt("sil"); b.classList.remove("tehlike"); }, 3000); return; }
      b.disabled = true;
      try { for (const k of p.kayitlar) await this.db("DELETE", "davet/girisler/" + k.id); await this.yenile(); }
      catch (e) { b.disabled = false; this.bildir(dt("silinemedi")); }
    };
    return b;
  },

  // Ön listeden tek kişiyi çıkarır (başlık satırı, yanlış yazım, tekrar)
  listedenSilDugmesi(l) {
    const b = dvEl("button", "btn sade", "×"); b.type = "button";
    b.title = dt("listedenCikar"); b.setAttribute("aria-label", dt("listedenCikar") + ": " + l.ad);
    let hazir = 0;
    b.onclick = async () => {
      if (Date.now() - hazir > 3000) { hazir = Date.now(); b.textContent = dt("emin"); b.classList.add("tehlike"); setTimeout(() => { b.textContent = "×"; b.classList.remove("tehlike"); }, 3000); return; }
      b.disabled = true;
      try { await this.db("DELETE", "davet/liste/" + l.id); await this.yenile(); this.bildir(dt("listedenCikarildi", { ad: l.ad })); }
      catch (e) { b.disabled = false; this.bildir(dt("silinemedi")); }
    };
    return b;
  },

  bildir(m) {
    const t = $d("bildirim"); t.textContent = m; t.hidden = false;
    clearTimeout(this._bt); this._bt = setTimeout(() => (t.hidden = true), 4000);
  },

  onay(metin, etiket, fn) {
    const k = $d("onayKutu"); k.replaceChildren(dvEl("span", null, metin));
    const e = dvEl("button", "btn tehlike", etiket); e.type = "button";
    const h = dvEl("button", "btn sade", dt("vazgec")); h.type = "button";
    e.onclick = async () => { k.hidden = true; await fn(); };
    h.onclick = () => (k.hidden = true);
    k.append(e, h); k.hidden = false;
  },

  ayristir(metin) {
    const cikti = [];
    metin.replace(/^﻿/, "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean).forEach((satir, i) => {
      let p = satir.split(/\t|;/);
      if (p.length === 1) p = satir.split(",");
      p = p.map((x) => x.replace(/^"|"$/g, "").trim());
      const ad = dvBaslikHarf(p[0]), not = p.slice(1).filter(Boolean).join(" · ");
      if (i === 0 && /^(ad|adi|ad soyad|isim|name|misafir|davetli|имя|фио|гость)\b/u.test(dvNorm(ad))) return;
      if (ad) cikti.push({ ad, not });
    });
    return cikti;
  },

  olaylariBagla() {
    document.querySelectorAll(".sekme").forEach((s) => (s.onclick = () => {
      this.sekme = s.dataset.s;
      document.querySelectorAll(".sekme").forEach((x) => x.setAttribute("aria-selected", x === s));
      this.ciz();
    }));
    $d("ara").addEventListener("input", (e) => { this.ara = e.target.value; this.ciz(); });
    $d("kopyalaBtn").onclick = async () => {
      const l = $d("misafirLink").textContent;
      try { await navigator.clipboard.writeText(l); this.bildir(dt("linkKopyalandi")); }
      catch (e) { const r = document.createRange(); r.selectNodeContents($d("misafirLink")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    };
    $d("paylasBtn").hidden = !navigator.share;
    $d("paylasBtn").onclick = () => navigator.share({ title: this.veri.ayar.ad || dt("sayfaBaslik"), text: dt("paylasMetin"), url: $d("misafirLink").textContent }).catch(() => {});
    $d("kapaliBtn").onclick = async () => {
      try { await this.db("PATCH", "davet/ayar", { kapali: !this.veri.ayar.kapali }); await this.yenile(); } catch (e) { this.bildir(dt("kaydedilemedi")); }
    };
    $d("etkinlikAdi").addEventListener("change", async (e) => {
      try { await this.db("PATCH", "davet/ayar", { ad: e.target.value.trim().slice(0, 80) }); this.bildir(dt("etkinlikKaydedildi")); await this.yenile(); } catch (err) { this.bildir(dt("kaydedilemedi")); }
    });
    $d("dosya").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { $d("yapistir").value = r.result; }; r.readAsText(f, "utf-8"); e.target.value = "";
    };
    $d("ekleBtn").onclick = async () => {
      const yeni = this.ayristir($d("yapistir").value);
      if (!yeni.length) { $d("ekleMesaj").textContent = dt("isimYok"); return; }
      const var_ = new Set(Object.values(this.veri.liste).map((l) => dvNorm(l.ad)));
      const yama = {}; let tekrar = 0, say = 0;
      for (const k of yeni) {
        const n = dvNorm(k.ad); if (var_.has(n)) { tekrar++; continue; } var_.add(n);
        const id = "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        yama[id] = k.not ? k : { ad: k.ad }; say++;
      }
      $d("ekleBtn").disabled = true;
      try {
        if (say) await this.db("PATCH", "davet/liste", yama);
        $d("ekleMesaj").textContent = dt("eklendi", { n: say }) + (tekrar ? dt("zatenListede", { m: tekrar }) : "") + ".";
        $d("yapistir").value = "";
        await this.yenile();
      } catch (e) { $d("ekleMesaj").textContent = dt("eklenemedi"); }
      $d("ekleBtn").disabled = false;
    };
    $d("indirBtn").onclick = () => {
      const h = this.hesapla(), q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const satir = [dt("csv").map(q).join(";")];
      for (const p of h.gelenler.slice().reverse()) satir.push([p.ad, p.not, dt("geldi"), dvSaat(p.zaman), p.listede ? dt("evet") : (h.liste.length ? dt("hayir") : "")].map(q).join(";"));
      for (const l of h.gelmeyenler) satir.push([l.ad, l.not, dt("gelmedi"), "", dt("evet")].map(q).join(";"));
      const blob = new Blob(["﻿" + satir.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = dt("csvDosya"); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    $d("listeSilBtn").onclick = () => this.onay(dt("listeSilOnay"), dt("listeSil"), async () => {
      try { await this.db("DELETE", "davet/liste"); await this.yenile(); this.bildir(dt("listeSilindi")); } catch (e) { this.bildir(dt("silinemedi")); }
    });
    $d("girisSilBtn").onclick = () => this.onay(dt("sifirlaOnay"), dt("girisSifirla"), async () => {
      try { await this.db("DELETE", "davet/girisler"); await this.db("PATCH", "davet/ayar", { oturum: Date.now().toString(36) }); await this.yenile(); this.bildir(dt("sifirlandi")); } catch (e) { this.bildir(dt("silinemedi")); }
    });
    $d("kuralKopyala").onclick = async () => {
      try { await navigator.clipboard.writeText($d("kuralMetni").value); this.bildir(dt("kurallarKopyalandi")); } catch (e) { $d("kuralMetni").select(); }
    };
  }
};

// Firebase → Realtime Database → Rules: quest kuralları + davet dalı (tamamı)
// yonetici.js → kurallarMetni ile birebir aynı olmalı (üyenin kedi fotoğrafı izni dahil)
function DAVET_KURALLARI(a) {
  const Y = "auth != null && auth.token.email == 'yonetici@" + a + "'";
  const T = "auth != null && (auth.token.email == 'takim' + $n + '@" + a + "' || auth.token.email == 'yonetici@" + a + "')";
  const bas = "root.child('takimlar/' + $n + '/baslangic').exists()", yeni = "(!data.exists() || data.val() == newData.val())";
  const UK = bas + " && $ts.matches(/^[0-9]+$/) && $ts.length == 13 && newData.isString() && newData.val().matches(/^[a-z0-9_]+$/) && newData.val().length <= 30 && " + yeni;
  const UR = (sinir) => bas + " && $k.matches(/^b_kedi_[0-9]+$/) && $k.length == 20 && newData.isString() && newData.val().beginsWith('data:image/') && newData.val().length < " + sinir + " && " + yeni;
  return JSON.stringify({ rules: {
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
