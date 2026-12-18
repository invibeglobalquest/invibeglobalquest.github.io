// Kilit: oyunun içeriği (veri.json) şifrelidir; giriş kodu olmadan okunamaz.
// Zarf: {"v":1,"i":<PBKDF2 tur>,"s":<tuz>,"n":<iv>,"c":<AES-GCM şifreli metin>} (base64).
// Anahtar koddan PBKDF2-SHA256 ile türetilir; türetilen anahtar yalnız bu cihazda saklanır (kodun kendisi saklanmaz).
"use strict";
const KILIT_ANAHTAR = "gz_anahtar";
const kilitKod = (x) => String(x || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function kilitB64(s) {
  const b = atob(s), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
function kilitB64Yaz(u) { let s = ""; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
function kilitZarfMi(v) { return !!(v && v.v === 1 && typeof v.c === "string" && typeof v.n === "string" && typeof v.s === "string"); }
function kilitDestek() { return !!(window.crypto && crypto.subtle && window.isSecureContext !== false); }
async function kilitTuret(kod, zarf) {
  const ham = await crypto.subtle.importKey("raw", new TextEncoder().encode(kilitKod(kod)), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: kilitB64(zarf.s), iterations: zarf.i }, ham, 256));
}
async function kilitCoz(zarf, anahtar) {
  const k = await crypto.subtle.importKey("raw", anahtar, "AES-GCM", false, ["decrypt"]);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: kilitB64(zarf.n) }, k, kilitB64(zarf.c)));
}
function kilitSakli() { try { const s = localStorage.getItem(KILIT_ANAHTAR); return s ? kilitB64(s) : null; } catch (e) { return null; } }
function kilitSakla(anahtar) { try { localStorage.setItem(KILIT_ANAHTAR, kilitB64Yaz(anahtar)); } catch (e) {} }
function kilitUnut() { try { localStorage.removeItem(KILIT_ANAHTAR); } catch (e) {} }
// bağlantıdaki kod (…#k=KOD): okunur ve adres çubuğundan hemen silinir
const KILIT_LINK_KOD = (() => {
  const m = /(?:^#|&)k=([^&]+)/.exec(location.hash || "");
  if (!m) return "";
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
})();
// zarfı açar: önce bağlantıdaki kod, sonra saklı anahtar, sonra verilen kod. Başaramazsa null.
async function kilitAc(zarf, kod) {
  const denenecek = [];
  if (kod) denenecek.push(() => kilitTuret(kod, zarf));
  else {
    if (KILIT_LINK_KOD) denenecek.push(() => kilitTuret(KILIT_LINK_KOD, zarf));
    const s = kilitSakli();
    if (s) denenecek.push(async () => s);
  }
  for (const al of denenecek) {
    try {
      const a = await al(), metin = await kilitCoz(zarf, a);
      kilitSakla(a);
      return metin;
    } catch (e) {}
  }
  return null;
}
// şifreli medya (.bin = 12 bayt iv + AES-GCM, aynı anahtar): bu cihazdaki anahtarla çözülür, blob adresi döner
const KILIT_MEDYA = {};
function kilitMedya(yol, tip) {
  if (!/\.bin$/.test(yol)) return Promise.resolve(yol);
  if (!KILIT_MEDYA[yol]) {
    KILIT_MEDYA[yol] = (async () => {
      const a = kilitSakli();
      if (!a || !kilitDestek()) throw new Error("anahtar yok");
      let b = null, hata = null;
      for (let n = 0; n < 4 && !b; n++) {   // zayıf bağlantıda ilk istek düşebilir: üç kez daha dene
        try {
          const r = await fetch(yol, n ? { cache: "reload" } : undefined);
          if (r.status === 404) { const e = new Error("HTTP 404"); e.yok = true; throw e; }
          if (!r.ok) throw new Error("HTTP " + r.status);
          b = new Uint8Array(await r.arrayBuffer());
        } catch (e) { hata = e; if (e.yok) break; await new Promise((z) => setTimeout(z, 800 * (n + 1))); }
      }
      if (!b) throw hata || new Error("indirilemedi");
      const k = await crypto.subtle.importKey("raw", a, "AES-GCM", false, ["decrypt"]);
      const d = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, k, b.slice(12));
      return URL.createObjectURL(new Blob([d], { type: tip || "application/octet-stream" }));
    })();
    KILIT_MEDYA[yol].catch(() => { delete KILIT_MEDYA[yol]; });
  }
  return KILIT_MEDYA[yol];
}
