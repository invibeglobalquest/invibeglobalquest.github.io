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
      site: (e.site_url || location.origin + "/").replace(/\/?$/, "/")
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
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
function dvBaslikHarf(s) {
  return String(s || "").replace(/\s+/g, " ").trim().split(" ")
    .map((w) => w ? w.charAt(0).toLocaleUpperCase("tr") + w.slice(1) : w).join(" ");
}
function dvSaat(ms) {
  if (!ms) return "";
  try { return new Date(ms).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
}
function dvEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
const $d = (id) => document.getElementById(id);

// ---------- Misafir sayfası ----------
async function misafirBaslat() {
  const form = $d("form"), ad = $d("ad"), btn = $d("gonder"), msg = $d("mesaj");
  let ayar = {}, mesgul = false;
  const hafiza = () => { try { return JSON.parse(localStorage.getItem("dv_giris") || "null"); } catch (e) { return null; } };
  const hatirla = (v) => { try { localStorage.setItem("dv_giris", JSON.stringify(v)); } catch (e) {} };
  let cihaz = null;
  try { cihaz = localStorage.getItem("dv_cihaz"); if (!cihaz) { cihaz = Math.random().toString(36).slice(2, 12); localStorage.setItem("dv_cihaz", cihaz); } } catch (e) {}

  const goster = (hangi) => { ["girisKutu", "tamamKutu", "kapaliKutu"].forEach((k) => ($d(k).hidden = k !== hangi)); };
  const tamam = (kayit, yeni) => {
    $d("tamamBaslik").textContent = "Hoş geldiniz, " + kayit.ad.split(" ")[0] + "!";
    $d("tamamAlt").textContent = (yeni ? "Girişiniz kaydedildi" : "Girişiniz zaten kayıtlı") + (kayit.zaman ? " · " + dvSaat(kayit.zaman) : "") + ". İyi eğlenceler!";
    $d("tamamAd").textContent = kayit.ad;
    goster("tamamKutu");
  };

  $d("baskasi").onclick = () => { ad.value = ""; msg.textContent = ""; goster("girisKutu"); ad.focus(); };

  try {
    await DV.ayarYukle();
    ayar = (await DV.istek("GET", "davet/ayar")) || {};
  } catch (e) { /* ayar okunamazsa varsayılanla devam */ }
  if (ayar.ad) { $d("etkinlikAd").textContent = ayar.ad; document.title = ayar.ad + " · Giriş"; }
  const h = hafiza();
  if (ayar.kapali) goster("kapaliKutu");
  else if (h && h.ad && (h.oturum || "") === (ayar.oturum || "")) tamam(h, false);
  else goster("girisKutu");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (mesgul) return;
    const deger = dvBaslikHarf(ad.value);
    if (deger.split(" ").length < 2 || deger.length < 5) { msg.textContent = "Lütfen adınızı ve soyadınızı birlikte yazın."; ad.focus(); return; }
    if (deger.length > 80) { msg.textContent = "İsim çok uzun görünüyor."; return; }
    mesgul = true; btn.disabled = true; btn.textContent = "Gönderiliyor…"; msg.textContent = "";
    try {
      if (!DV.cfg) await DV.ayarYukle();
      const govde = { ad: deger, zaman: { ".sv": "timestamp" } };
      if (cihaz) govde.cihaz = cihaz;
      await DV.istek("POST", "davet/girisler", govde);
      const kayit = { ad: deger, zaman: Date.now(), oturum: ayar.oturum || "" };
      hatirla(kayit);
      tamam(kayit, true);
    } catch (err) {
      if (err.durum === 401 || err.durum === 403) msg.textContent = "Giriş şu an kapalı. Lütfen kapıdaki görevliye adınızı söyleyin.";
      else msg.textContent = "Gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.";
    } finally {
      mesgul = false; btn.disabled = false; btn.textContent = "Giriş yap";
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
        $d("pinHata").textContent = /INVALID|PASSWORD|NOT_FOUND|CREDENTIAL/.test(err.kod || "") ? "PIN yanlış." : "Bağlanılamadı, internet bağlantısını kontrol edin.";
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

  async yenile() {
    try {
      const v = (await this.db("GET", "davet")) || {};
      this.veri = { ayar: v.ayar || {}, liste: v.liste || {}, girisler: v.girisler || {} };
      this.sonBasari = Date.now();
      $d("kurulum").hidden = true;
      $d("baglanti").textContent = "Canlı · " + dvSaat(Date.now());
      $d("baglanti").className = "baglanti iyi";
      this.ciz();
    } catch (e) {
      if (e.durum === 401 || e.durum === 403) {
        // ya oturum düştü ya da Firebase kurallarına davet dalı eklenmemiş
        $d("kurulum").hidden = false;
        $d("kuralMetni").value = DAVET_KURALLARI(DV.cfg.alan);
      }
      $d("baglanti").textContent = this.sonBasari ? "Bağlantı yok · son güncelleme " + dvSaat(this.sonBasari) : "Bağlanılamadı";
      $d("baglanti").className = "baglanti kotu";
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
    return { liste, gelenler: [...kisiler.values()].sort((a, b) => b.zaman - a.zaman), gelmeyenler: liste.filter((l) => !gelenListe.has(l.id)).sort((a, b) => a.ad.localeCompare(b.ad, "tr")) };
  },

  ciz() {
    const { ayar } = this.veri;
    const h = this.hesapla();
    if (document.activeElement !== $d("etkinlikAdi")) $d("etkinlikAdi").value = ayar.ad || "";
    $d("kapaliDurum").textContent = ayar.kapali ? "Giriş kapalı: misafirler kayıt yapamıyor" : "Giriş açık: misafirler linkten kayıt yapabiliyor";
    $d("kapaliBtn").textContent = ayar.kapali ? "Girişi aç" : "Girişi kapat";
    $d("kapaliDurum").className = ayar.kapali ? "durum kapali" : "durum acik";

    const gelen = h.gelenler.length, davetli = h.liste.length, listeden = h.gelenler.filter((p) => p.listede).length;
    $d("sayGelen").textContent = gelen;
    $d("sayAlt").textContent = davetli ? listeden + " / " + davetli + " davetli geldi · " + (gelen - listeden) + " kişi listede yok" : "kişi giriş yaptı";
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
        if (!p.listede && davetli) ad.append(dvEl("span", "etiket uyari", "Listede yok"));
        if (p.kayitlar.length > 1) ad.append(dvEl("span", "etiket", p.kayitlar.length + " kez yazdı"));
        sol.append(ad);
        const alt = dvEl("div", "alt");
        alt.append(dvEl("span", "saat", dvSaat(p.zaman)));
        const yazilan = p.kayitlar.map((k) => k.ad).filter((a) => a !== p.ad);
        if (yazilan.length) alt.append(" · yazdığı: " + [...new Set(yazilan)].join(", "));
        if (p.kayitlar.some((k) => k.kaynak === "gorevli")) alt.append(" · görevli işaretledi");
        if (p.not) alt.append(" · " + p.not);
        sol.append(alt);
        li.append(sol, this.silDugmesi(p));
        kutu.append(li);
      }
      if (!n) bos.textContent = q ? "Aramaya uyan giriş yok." : "Henüz kimse giriş yapmadı. Misafir linkini paylaştığınızda girişler burada anında görünür.";
    } else if (this.sekme === "gelmeyen") {
      for (const l of h.gelmeyenler) {
        if (!uyar(l.ad + " " + l.not)) continue; n++;
        const li = dvEl("li", "satir");
        const sol = dvEl("div", "kim");
        sol.append(dvEl("div", "ad", l.ad));
        if (l.not) sol.append(dvEl("div", "alt", l.not));
        const b = dvEl("button", "btn ana", "Giriş yaptır"); b.type = "button";
        b.onclick = async () => { b.disabled = true; try { await this.db("POST", "davet/girisler", { ad: l.ad, zaman: { ".sv": "timestamp" }, kaynak: "gorevli" }); await this.yenile(); } catch (e) { b.disabled = false; this.bildir("Kaydedilemedi, tekrar deneyin."); } };
        li.append(sol, b);
        kutu.append(li);
      }
      if (!n) bos.textContent = !davetli ? "Ön liste yüklemediniz. Davetli listesini “Liste” sekmesinden eklerseniz kimin gelmediğini burada görürsünüz." : q ? "Aramaya uyan kişi yok." : "Listedeki herkes geldi.";
    }
    bos.hidden = this.sekme === "liste" || n > 0;
    $d("listeAlani").hidden = this.sekme !== "liste";
    $d("aramaSatir").hidden = this.sekme === "liste";
    kutu.hidden = this.sekme === "liste";
  },

  silDugmesi(p) {
    const b = dvEl("button", "btn sade", "Sil"); b.type = "button";
    b.setAttribute("aria-label", p.ad + " girişini sil");
    let hazir = 0;
    b.onclick = async () => {
      if (Date.now() - hazir > 3000) { hazir = Date.now(); b.textContent = "Emin misiniz?"; b.classList.add("tehlike"); setTimeout(() => { b.textContent = "Sil"; b.classList.remove("tehlike"); }, 3000); return; }
      b.disabled = true;
      try { for (const k of p.kayitlar) await this.db("DELETE", "davet/girisler/" + k.id); await this.yenile(); }
      catch (e) { b.disabled = false; this.bildir("Silinemedi, tekrar deneyin."); }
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
    const h = dvEl("button", "btn sade", "Vazgeç"); h.type = "button";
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
      if (i === 0 && /^(ad|adi|ad soyad|isim|name|misafir|davetli)\b/.test(dvNorm(ad))) return;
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
      try { await navigator.clipboard.writeText(l); this.bildir("Link kopyalandı"); }
      catch (e) { const r = document.createRange(); r.selectNodeContents($d("misafirLink")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    };
    $d("paylasBtn").hidden = !navigator.share;
    $d("paylasBtn").onclick = () => navigator.share({ title: this.veri.ayar.ad || "Davet girişi", text: "Girişte adınızı ve soyadınızı bu linkten yazın:", url: $d("misafirLink").textContent }).catch(() => {});
    $d("kapaliBtn").onclick = async () => {
      try { await this.db("PATCH", "davet/ayar", { kapali: !this.veri.ayar.kapali }); await this.yenile(); } catch (e) { this.bildir("Kaydedilemedi."); }
    };
    $d("etkinlikAdi").addEventListener("change", async (e) => {
      try { await this.db("PATCH", "davet/ayar", { ad: e.target.value.trim().slice(0, 80) }); this.bildir("Etkinlik adı kaydedildi"); await this.yenile(); } catch (err) { this.bildir("Kaydedilemedi."); }
    });
    $d("dosya").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { $d("yapistir").value = r.result; }; r.readAsText(f, "utf-8"); e.target.value = "";
    };
    $d("ekleBtn").onclick = async () => {
      const yeni = this.ayristir($d("yapistir").value);
      if (!yeni.length) { $d("ekleMesaj").textContent = "Eklenecek isim bulunamadı."; return; }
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
        $d("ekleMesaj").textContent = say + " kişi eklendi" + (tekrar ? ", " + tekrar + " kişi zaten listedeydi" : "") + ".";
        $d("yapistir").value = "";
        await this.yenile();
      } catch (e) { $d("ekleMesaj").textContent = "Eklenemedi, tekrar deneyin."; }
      $d("ekleBtn").disabled = false;
    };
    $d("indirBtn").onclick = () => {
      const h = this.hesapla(), q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      const satir = [["Ad Soyad", "Not", "Durum", "Giriş saati", "Listede"].map(q).join(";")];
      for (const p of h.gelenler.slice().reverse()) satir.push([p.ad, p.not, "Geldi", dvSaat(p.zaman), p.listede ? "Evet" : (h.liste.length ? "Hayır" : "")].map(q).join(";"));
      for (const l of h.gelmeyenler) satir.push([l.ad, l.not, "Gelmedi", "", "Evet"].map(q).join(";"));
      const blob = new Blob(["﻿" + satir.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "davet-girisleri.csv"; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    $d("listeSilBtn").onclick = () => this.onay("Ön davetli listesi silinecek (girişler kalır).", "Listeyi sil", async () => {
      try { await this.db("DELETE", "davet/liste"); await this.yenile(); this.bildir("Liste silindi"); } catch (e) { this.bildir("Silinemedi."); }
    });
    $d("girisSilBtn").onclick = () => this.onay("Tüm girişler silinecek ve misafir telefonlarındaki “giriş yaptınız” işareti sıfırlanacak. Yeni etkinlik için kullanın.", "Girişleri sıfırla", async () => {
      try { await this.db("DELETE", "davet/girisler"); await this.db("PATCH", "davet/ayar", { oturum: Date.now().toString(36) }); await this.yenile(); this.bildir("Girişler sıfırlandı"); } catch (e) { this.bildir("Silinemedi."); }
    });
    $d("kuralKopyala").onclick = async () => {
      try { await navigator.clipboard.writeText($d("kuralMetni").value); this.bildir("Kurallar kopyalandı"); } catch (e) { $d("kuralMetni").select(); }
    };
  }
};

// Firebase → Realtime Database → Rules: quest kuralları + davet dalı (tamamı)
function DAVET_KURALLARI(a) {
  const Y = "auth != null && auth.token.email == 'yonetici@" + a + "'";
  const T = "auth != null && (auth.token.email == 'takim' + $n + '@" + a + "' || auth.token.email == 'yonetici@" + a + "')";
  return JSON.stringify({ rules: {
    takimlar: { ".read": true, ".write": Y, "$n": { ".write": T } },
    kucuk: { ".read": true, ".write": Y, "$n": { ".write": T } },
    foto: { ".read": true, ".write": Y, "$n": { ".write": T } },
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
