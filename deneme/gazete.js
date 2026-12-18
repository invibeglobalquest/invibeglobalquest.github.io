// Kapanış sunumu: veri.gazete.sayfalar sırayla masaya düşer (gazete, arşiv, not, saat, kart); altta anlatım yazılır.
// Kullanım: Gazete.ac({ veri, dil, medya(yol) → Promise<url>, ses() → AudioContext|null, bitti(), kapatilabilir, foto, fotoAlt })
(function () {
  "use strict";
  const Y = (o, d) => (o == null ? "" : typeof o === "string" || typeof o === "number" ? String(o) : o[d] || o.tr || "");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const az = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- sesler (WebAudio, dosya yok) ----------
  function SesKur(al) {
    let kendi = null, tampon = null, ugultu = null;
    const c = () => { let a = null; try { a = al && al(); } catch (e) {} if (!a) { try { kendi = kendi || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} a = kendi; } if (a && a.state === "suspended") a.resume(); return a; };
    const gur = (a) => { if (tampon) return tampon; const n = a.sampleRate | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (tampon = b); };
    const zarf = (a, g, z, tepe, sure) => { g.gain.setValueAtTime(0.0001, z); g.gain.exponentialRampToValueAtTime(tepe, z + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, z + sure); };
    return {
      hisirti(sure = 1.1) {   // dönen kâğıdın hışırtısı
        const a = c(); if (!a) return; const z = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        s.buffer = gur(a); s.loop = true; f.type = "bandpass"; f.Q.value = 0.9;
        f.frequency.setValueAtTime(300, z); f.frequency.exponentialRampToValueAtTime(2600, z + sure * 0.55); f.frequency.exponentialRampToValueAtTime(500, z + sure);
        g.gain.setValueAtTime(0.0001, z); g.gain.exponentialRampToValueAtTime(0.32, z + sure * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, z + sure);
        s.connect(f); f.connect(g); g.connect(a.destination); s.start(z); s.stop(z + sure + 0.05);
      },
      gum(guc = 1) {   // masaya düşüş
        const a = c(); if (!a) return; const z = a.currentTime, o = a.createOscillator(), g = a.createGain(), s = a.createBufferSource(), f = a.createBiquadFilter(), g2 = a.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(95, z); o.frequency.exponentialRampToValueAtTime(42, z + 0.25); zarf(a, g, z, 0.5 * guc, 0.35); o.connect(g); g.connect(a.destination); o.start(z); o.stop(z + 0.4);
        s.buffer = gur(a); f.type = "lowpass"; f.frequency.value = 900; zarf(a, g2, z, 0.25 * guc, 0.18); s.connect(f); f.connect(g2); g2.connect(a.destination); s.start(z, Math.random() * 0.5, 0.25);
      },
      tus(guc = 0.14) {   // daktilo
        const a = c(); if (!a) return; const z = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        s.buffer = gur(a); f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 1600; f.Q.value = 1.2;
        g.gain.setValueAtTime(0.0001, z); g.gain.exponentialRampToValueAtTime(guc, z + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, z + 0.04);
        s.connect(f); f.connect(g); g.connect(a.destination); s.start(z, Math.random() * 0.5, 0.05);
      },
      tik(yuksek) {   // saat
        const a = c(); if (!a) return; const z = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = "square"; o.frequency.value = yuksek ? 2400 : 1700; zarf(a, g, z, 0.05, 0.035); o.connect(g); g.connect(a.destination); o.start(z); o.stop(z + 0.05);
      },
      ugultu(ac) {   // çok kısık, gizemli alt ses
        const a = c(); if (!a) return;
        if (!ac) { if (ugultu) { const u = ugultu; u.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.8); setTimeout(() => u.o.forEach((x) => { try { x.stop(); } catch (e) {} }), 4000); ugultu = null; } return; }
        if (ugultu) return;
        const g = a.createGain(), f = a.createBiquadFilter(), lfo = a.createOscillator(), lg = a.createGain(), o = [];
        f.type = "lowpass"; f.frequency.value = 520; lfo.frequency.value = 0.07; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency);
        [[55, 0], [82.4, 4], [110, -5], [164.8, 3]].forEach(([fr, dt], i) => { const x = a.createOscillator(), xg = a.createGain(); x.type = i ? "triangle" : "sine"; x.frequency.value = fr; x.detune.value = dt; xg.gain.value = i ? 0.22 : 0.5; x.connect(xg); xg.connect(f); x.start(); o.push(x); });
        f.connect(g); g.connect(a.destination); g.gain.value = 0.0001; g.gain.setTargetAtTime(0.06, a.currentTime, 2.5); lfo.start(); o.push(lfo);
        ugultu = { g, o };
      },
    };
  }

  // ---------- sayfa yapımı ----------
  function resHTML(yol, cls, stil) { return '<div class="gzt-res ' + (cls || "") + '"' + (stil ? ' style="' + stil + '"' : "") + '><img alt="" data-gzt-src="' + esc(yol) + '"></div>'; }
  function bugunYaz(d) {
    try { const s = new Intl.DateTimeFormat(d === "ru" ? "ru-RU" : "tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()); return d === "ru" ? s : s.toLocaleUpperCase("tr"); }
    catch (e) { return new Date().toDateString(); }
  }
  function gazeteHTML(p, d, ek) {
    const st = String(p.stil || "tabloid"), bugun = /bugun/.test(st), dl = ek.dolgu || [];
    const tarih = p.tarih === "bugun" ? bugunYaz(d) : Y(p.tarih, d);
    const metin = Array.isArray(p.metin) ? p.metin : (p.metin && (p.metin[d] || p.metin.tr)) || [];
    const yan = p.yan ? '<aside class="gzt-yan"><h3>' + esc(Y(p.yan.baslik, d)) + "</h3>" + (Array.isArray(p.yan.metin) ? p.yan.metin : (p.yan.metin && (p.yan.metin[d] || p.yan.metin.tr)) || []).map((x) => "<p>" + esc(x) + "</p>").join("") + "</aside>" : "";
    const sd = bugun ? '<span class="sd">' + esc(Y(p.slogan, d)) + "</span>" : "<span>" + esc(Y(p.slogan, d)) + "</span>";
    let h = '<header><div class="gzt-ustserit"><span>' + esc(Y(p.no, d)) + "</span>" + sd + "<span>" + esc(Y(p.fiyat, d) || (bugun ? "" : "")) + "</span></div>" +
      '<h1 class="gzt-ad">' + esc(Y(p.ad, d)) + '</h1><div class="gzt-tarih"><span>' + esc(tarih) + "</span></div></header>" +
      '<h2 class="gzt-manset">' + esc(Y(p.baslik, d)) + "</h2>";
    if (p.katlar) h += '<div class="gzt-katlar">' + p.katlar.map((x) => "<p>" + esc(Y(x, d)) + "</p>").join("") + "</div>";
    if (p.alt) h += '<p class="gzt-spot">' + esc(Y(p.alt, d)) + "</p>";
    const fig = (yol, alt, cls, kucuk) => '<figure>' + resHTML(yol, cls) + (kucuk ? '<div class="gzt-kucuk gzt-res"><img alt="" data-gzt-src="' + esc(kucuk) + '"></div>' : "") + "<figcaption>" + esc(Y(alt, d)) + "</figcaption></figure>";
    const paragraflar = (l) => l.map((x) => "<p>" + esc(x) + "</p>").join("");
    const dolguHTML = (l, ilan) => l.map(([b, x], i) => '<p class="' + (ilan && i % 2 ? "ilan" : "") + '"><b>' + esc(b) + "</b>" + esc(x) + "</p>").join("");
    if (/broadsheet/.test(st)) {
      h += '<div class="gzt-govde"><div class="gzt-yazi a">' + paragraflar(metin.slice(0, 2)) + "</div>" + fig(p.foto, p.foto_alt) +
        '<div class="gzt-alt">' + metin.slice(2).map((x) => "<p>" + esc(x) + "</p>").join("") + dl.map(([b, x]) => '<p class="gzt-dolgu-p"><b>' + esc(b) + "</b>" + esc(x) + "</p>").join("") + "</div></div>";
    } else if (st === "tr79") {
      h += '<div class="gzt-govde">' + fig(p.foto, p.foto_alt, "", p.foto2) + '<div class="gzt-yazi">' + paragraflar(metin) + "</div>" + yan + "</div>";
    } else if (bugun) {
      const kim = ek.foto ? '<div class="gzt-kim"><img alt="" src="' + esc(ek.foto) + '"><span>' + esc(ek.fotoAlt || "") + "</span></div>" : "";
      h += '<div class="gzt-govde">' + fig(p.foto, p.foto_alt) + '<div><div class="gzt-yazi">' + paragraflar(metin) + "</div>" + yan + kim + "</div></div>";
    } else {
      const sag = p.foto2 ? fig(p.foto2, p.foto2_alt, "iki") : "";
      h += '<div class="gzt-govde">' + fig(p.foto, p.foto_alt) + '<div class="gzt-yazi">' + paragraflar(metin) + "</div>" + (yan || '<div class="gzt-dolgu">' + dolguHTML(dl.slice(0, 3), true) + "</div>") +
        '<div>' + sag + '<div class="gzt-dolgu" style="margin-top:10px">' + dolguHTML(dl.slice(3).concat(dl.slice(0, 1)), true) + "</div></div></div>";
    }
    return { cls: "gzt-gazete gzt-" + st.split(" ").join(" gzt-"), w: 900, h: 1200, html: h };
  }
  function sayfaYap(p, d, ek) {
    if (p.tip === "gazete") return gazeteHTML(p, d, ek);
    if (p.tip === "kolaj") return { cls: "gzt-kolaj", w: 1400, h: 860, html: '<p class="gzt-etiket">' + esc(Y(p.etiket, d)) + "</p>" + (p.fotolar || []).map((y) => '<div class="gzt-pol"><img alt="" data-gzt-src="' + esc(y) + '"></div>').join("") };
    if (p.tip === "arsiv") return { cls: "gzt-arsiv", w: 1140, h: 820, html: '<p class="gzt-etiket">' + esc(Y(p.etiket, d)) + "</p>" + (p.fotolar || []).map((y) => '<div class="gzt-baski"><img alt="" data-gzt-src="' + esc(y) + '"></div>').join("") };
    if (p.tip === "not") {
      const l = (p.satirlar && (p.satirlar[d] || p.satirlar.tr)) || [];
      return { cls: "gzt-not", w: 1000, h: 720, html: "<h2>" + esc(Y(p.baslik, d)) + '</h2><div class="gzt-polaroid"><img alt="" data-gzt-src="' + esc(p.foto) + '"></div><ol>' + l.map(() => "<li></li>").join("") + '</ol><div class="gzt-damga">' + esc(Y(p.damga, d)) + "</div>", satirlar: l };
    }
    if (p.tip === "saat") {
      let cizgi = "";
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x1 = 100 + 80 * Math.sin(a), y1 = 100 - 80 * Math.cos(a), x2 = 100 + 88 * Math.sin(a), y2 = 100 - 88 * Math.cos(a); cizgi += '<line class="cizgi" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>'; }
      const rak = ["XII", "III", "VI", "IX"].map((r, i) => { const a = (i / 4) * Math.PI * 2; return '<text text-anchor="middle" x="' + (100 + 66 * Math.sin(a)).toFixed(1) + '" y="' + (105 - 66 * Math.cos(a)).toFixed(1) + '">' + r + "</text>"; }).join("");
      const l = (p.satirlar && (p.satirlar[d] || p.satirlar.tr)) || [];
      return { tam: true, cls: "gzt-saatS", html: '<div class="gzt-saat-ic"><svg class="gzt-saat" viewBox="0 0 200 200" aria-hidden="true"><circle class="kadran" cx="100" cy="100" r="94"/>' + cizgi + rak +
        '<line class="akrep" x1="100" y1="100" x2="100" y2="58"/><line class="yelkovan" x1="100" y1="100" x2="100" y2="30"/><circle cx="100" cy="100" r="5" fill="#c49d5c"/></svg><div class="gzt-yil">' + esc((p.yillar || [])[0] || "") +
        '</div><div class="gzt-sorular">' + l.map((x) => "<p>" + esc(x) + "</p>").join("") + "</div></div>" };
    }
    const l = (p.satirlar && (p.satirlar[d] || p.satirlar.tr)) || [];
    return { tam: true, cls: p.tip === "son" ? "gzt-son" : "gzt-kart", html: '<div><div class="gzt-satirlar">' + l.map((x, i) => '<p class="s' + Math.min(i, 2) + '">' + esc(x) + "</p>").join("") + "</div>" + (p.damga ? '<div class="gzt-damga">' + esc(Y(p.damga, d)) + "</div>" : "") + "</div>" };
  }

  // ---------- oynatıcı ----------
  function ac(o) {
    const V = o.veri || {}, D = o.dil === "ru" ? "ru" : "tr", S = (V.sayfalar || []).slice(), ses = SesKur(o.ses);
    const kok = document.createElement("div");
    kok.className = "gzt-kok";
    kok.setAttribute("role", "dialog");
    kok.setAttribute("aria-label", Y(V.ust, D));
    kok.innerHTML = '<div class="gzt-sahne"></div><div class="gzt-isik"></div><div class="gzt-tane"></div><p class="gzt-ust"><span>' + esc(Y(V.ust, D)) + '</span><i></i></p>' +
      (o.kapatilabilir ? '<button type="button" class="gzt-kapat" aria-label="' + esc(Y(V.kapat, D)) + '">✕</button>' : "") +
      '<p class="gzt-anlatim" aria-live="polite"></p><div class="gzt-ilerleme">' + S.map(() => "<b></b>").join("") + "</div>";
    document.body.appendChild(kok);
    requestAnimationFrame(() => kok.classList.add("acik"));
    const sahne = kok.querySelector(".gzt-sahne"), anl = kok.querySelector(".gzt-anlatim"), say = kok.querySelector(".gzt-ust i");
    let bitti = false, atla = null, yaziBitir = null, aktif = null, sira = -1;
    const zamanlar = new Set();
    const bekle = (ms) => new Promise((ok) => { if (bitti) return ok(); const t = setTimeout(() => { zamanlar.delete(t); atla = null; ok(); }, ms); zamanlar.add(t); atla = () => { clearTimeout(t); zamanlar.delete(t); atla = null; ok(); }; });
    // görseller önceden çözülsün (sayfa düştüğünde hazır olsun)
    const medya = {};
    const yolAl = (y) => (medya[y] = medya[y] || Promise.resolve(o.medya ? o.medya(y) : y));
    S.forEach((p) => [p.foto, p.foto2].concat(p.fotolar || []).filter(Boolean).forEach(yolAl));
    const resimBagla = (el) => el.querySelectorAll("img[data-gzt-src]").forEach((im) => { const y = im.getAttribute("data-gzt-src"); im.removeAttribute("data-gzt-src"); yolAl(y).then((u) => { im.src = u; }, () => { const f = im.closest(".gzt-kucuk, .gzt-res, .gzt-baski, .gzt-polaroid"); if (f) f.style.visibility = "hidden"; }); });

    // gazete adı tek satır: sığmazsa yazıyı küçült (yazı tipi geç yüklenirse yeniden)
    function sigdir(el) {
      el.querySelectorAll(".gzt-ad").forEach((h) => {
        h.style.fontSize = "";
        let fs = parseFloat(getComputedStyle(h).fontSize), n = 0;
        while (h.scrollWidth > h.clientWidth + 1 && fs > 30 && n++ < 60) { fs -= 2; h.style.fontSize = fs + "px"; }
      });
    }
    function olcek(s) {
      if (!s.w) return;
      const r = sahne.getBoundingClientRect(), k = Math.min((r.width - 16) / s.w, (r.height - 8) / s.h);
      s.k = k;
      s.el.style.width = s.w + "px"; s.el.style.height = s.h + "px";
      s.el.style.transform = "translate(-50%, -50%) scale(" + k.toFixed(4) + ") rotate(" + s.r + "deg)";
    }
    function boyut() {
      const dik = innerHeight > innerWidth * 1.15;
      kok.style.setProperty("--gzt-alt", (dik ? Math.max(150, innerHeight * 0.2) : Math.max(110, innerHeight * 0.2)) + "px");
      sahne.querySelectorAll(".gzt-sayfa").forEach((el) => el._s && olcek(el._s));
    }
    addEventListener("resize", boyut);
    boyut();

    async function yaz(hedef, metin, hiz, sesli) {
      hedef.textContent = "";
      const t = document.createTextNode(""), im = document.createElement("span");
      im.className = "imlec"; hedef.append(t, im);
      let tamam = false;
      yaziBitir = () => { tamam = true; };
      for (let i = 0; i < metin.length && !bitti; i++) {
        if (tamam) { t.data = metin; break; }
        t.data += metin[i];
        if (sesli && metin[i] !== " " && i % 2 === 0) ses.tus();
        const c = metin[i];
        await new Promise((ok) => { const z = setTimeout(() => { zamanlar.delete(z); ok(); }, az ? 0 : c === "." || c === "?" || c === "!" || c === "…" ? hiz * 9 : c === "," || c === ":" || c === "—" || c === "»" ? hiz * 4 : hiz); zamanlar.add(z); });
      }
      yaziBitir = null;
      im.remove();
      return metin.length;
    }
    function eskit() {
      // önceki sayfa altta kalır (yığın); en fazla iki eski sayfa
      const l = Array.from(sahne.querySelectorAll(".gzt-sayfa")).filter((el) => {
        if (!el.classList.contains("gzt-tam")) return true;
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }); setTimeout(() => el.remove(), 550);
        return false;
      });
      l.forEach((el) => el.classList.add("eski"));
      l.slice(0, Math.max(0, l.length - 2)).forEach((el) => el.remove());
    }
    function temizle() {
      sahne.querySelectorAll(".gzt-sayfa").forEach((el) => { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" }); setTimeout(() => el.remove(), 750); });
    }

    async function goster(i) {
      const p = S[i], y = sayfaYap(p, D, { dolgu: V.dolgu, foto: o.foto, fotoAlt: Y(V.foto_kim, D) });
      sira = i;
      say.textContent = String(i + 1).padStart(2, "0") + " / " + String(S.length).padStart(2, "0");
      kok.querySelectorAll(".gzt-ilerleme b").forEach((b, j) => b.classList.toggle("on", j <= i));
      anl.textContent = "";
      const el = document.createElement("div");
      el.className = "gzt-sayfa " + y.cls + (y.tam ? " gzt-tam" : "");
      el.innerHTML = '<div class="gzt-ic">' + y.html + "</div>";
      resimBagla(el);
      if (y.tam) { temizle(); await bekle(500); }
      else eskit();
      sahne.appendChild(el);
      sigdir(el);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => sigdir(el));
      const s = { el, w: y.w, h: y.h, r: y.tam ? 0 : (Math.random() * 5 - 2.5), k: 1 };
      el._s = s;
      aktif = s;
      if (!y.tam) olcek(s);
      const ic = el.querySelector(".gzt-ic");
      // giriş
      if (p.tip === "gazete" && !az) {
        const son = el.style.transform, bas = "translate(-50%, -50%) scale(" + (s.k * 0.04).toFixed(4) + ") rotate(" + (s.r - 900) + "deg)", ara = "translate(-50%, -50%) scale(" + (s.k * 1.05).toFixed(4) + ") rotate(" + (s.r + 6) + "deg)";
        ses.hisirti(1.2);
        el.animate([{ transform: bas, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: ara, offset: 0.82 }, { transform: son }], { duration: 1350, easing: "cubic-bezier(.2,.75,.3,1)" });
        setTimeout(() => ses.gum(1), 1150);
        await bekle(1400);
        ic.animate([{ transform: "scale(1)" }, { transform: "scale(1.045)" }], { duration: 16000, easing: "ease-out", fill: "forwards" });
      } else if (p.tip === "kolaj" && !az) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        const b = el.querySelectorAll(".gzt-pol");
        b.forEach((x, j) => { const r = ((j * 37) % 11) - 5; x.style.transform = "rotate(" + r + "deg)"; x.animate([{ transform: "translateY(-140%) rotate(" + (r * 4) + "deg)", opacity: 0 }, { transform: "rotate(" + r + "deg)", opacity: 1 }], { duration: 700, delay: 250 + j * 420, easing: "cubic-bezier(.3,1.2,.4,1)", fill: "backwards" }); setTimeout(() => ses.gum(0.6), 500 + j * 420); });
        await bekle(900 + b.length * 420);
      } else if (p.tip === "arsiv" && !az) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        const b = el.querySelectorAll(".gzt-baski");
        b.forEach((x, j) => { const r = j ? 4 : -5; x.style.transform = "rotate(" + r + "deg)"; x.animate([{ transform: "translateY(-130%) rotate(" + (r * 4) + "deg)", opacity: 0 }, { transform: "rotate(" + r + "deg)", opacity: 1 }], { duration: 900, delay: 250 + j * 650, easing: "cubic-bezier(.3,1.25,.5,1)", fill: "backwards" }); setTimeout(() => ses.gum(0.7), 1000 + j * 650); });
        await bekle(1700);
      } else if (p.tip === "not" && !az) {
        const son = el.style.transform;
        el.animate([{ transform: son + " translateY(60%)", opacity: 0 }, { transform: son, opacity: 1 }], { duration: 900, easing: "cubic-bezier(.2,.8,.3,1)" });
        ses.hisirti(0.7);
        await bekle(1000);
      } else {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: az ? 1 : 1200 });
        await bekle(900);
      }
      if (bitti) return;
      // içerik
      if (p.tip === "not") {
        const li = el.querySelectorAll("li");
        for (let j = 0; j < li.length && !bitti; j++) { await yaz(li[j], y.satirlar[j], 28, true); await bekle(350); }
        await bekle(400); el.querySelector(".gzt-damga").classList.add("vur"); setTimeout(() => ses.gum(1.2), 150);
        await bekle(700);
      } else if (p.tip === "saat") {
        const ak = el.querySelector(".akrep"), ye = el.querySelector(".yelkovan"), yl = el.querySelector(".gzt-yil"), [y0, y1] = p.yillar || [0, 0];
        if (!az) { ak.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(1080deg)" }], { duration: 9000, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }); ye.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(12960deg)" }], { duration: 9000, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }); }
        const ps = el.querySelectorAll(".gzt-sorular p");
        const t0 = performance.now();
        const sayac = () => { if (bitti || sira !== i) return; const x = Math.min(1, (performance.now() - t0) / 9000), e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; yl.textContent = String(Math.round(y0 + (y1 - y0) * e)); if (Math.random() < 0.5) ses.tik(x > 0.5); if (x < 1) setTimeout(sayac, 90); };
        if (y1) sayac();
        for (let j = 0; j < ps.length && !bitti; j++) { ps[j].classList.add("on"); await bekle(1700); }
      } else if (p.tip === "kart" || p.tip === "son") {
        const ps = el.querySelectorAll(".gzt-satirlar p");
        for (let j = 0; j < ps.length && !bitti; j++) { ps[j].classList.add("on"); if (p.tip === "son") ses.gum(0.5); await bekle(p.tip === "son" ? 1500 : 1300); }
        const dm = el.querySelector(".gzt-damga");
        if (dm) { await bekle(500); dm.classList.add("vur"); setTimeout(() => ses.gum(1.3), 150); await bekle(900); }
      }
      if (bitti) return;
      const metin = Y(p.anlatim, D);
      if (metin) { const n = await yaz(anl, metin, 30, true); await bekle(2600 + Math.min(4000, n * 22)); }
      else await bekle(p.tip === "kart" ? 2200 : 1500);
    }

    async function oynat() {
      ses.ugultu(true);
      await bekle(700);
      for (let i = 0; i < S.length && !bitti; i++) await goster(i);
      if (bitti) return;
      await bekle(600);
      kapat(true);
    }
    function kapat(sonuna) {
      if (bitti) return;
      bitti = true;
      zamanlar.forEach((t) => clearTimeout(t)); zamanlar.clear();
      removeEventListener("resize", boyut);
      ses.ugultu(false);
      kok.classList.remove("acik");
      setTimeout(() => kok.remove(), 1300);
      if (o.bitti) o.bitti(!!sonuna);
    }
    function ileri() {
      if (bitti) return;
      if (yaziBitir) { yaziBitir(); return; }
      if (atla) atla();
    }
    kok.addEventListener("pointerdown", (e) => { if (e.target.closest(".gzt-kapat")) return; ileri(); });
    const kb = kok.querySelector(".gzt-kapat");
    if (kb) kb.onclick = () => kapat(false);
    let imlecT = 0;
    kok.addEventListener("mousemove", () => { kok.classList.add("imlec"); clearTimeout(imlecT); imlecT = setTimeout(() => kok.classList.remove("imlec"), 2000); });
    oynat();
    return { ileri, kapat: () => kapat(false), get sira() { return sira; }, get bitti() { return bitti; } };
  }
  window.Gazete = { ac };
})();
