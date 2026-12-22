// Kapak: kapalı modda ana sayfa «Agatha'nın sırrı» + kod alanı. Doğru kod deneme/ oyununu açar (kod yalnız bu cihazda doğrulanır).
"use strict";
const AG_METIN = {
  tr: { ust: "Dosya 411", baslik: "Agatha'nın Sırrı", not: "Bir mesaj seni bekliyor. Açmak için doğduğun günü yaz.", ph: "gg.aa.yyyy", btn: "Aç", hata: "Olmadı. Doğduğun günü rakamlarla yaz: gg.aa.yyyy", bekle: "Kontrol ediliyor…", alt: "Binbirdirek", geri: "‹ Geri", izle: "Başlamadan önce izle", atla: "Geç", tekrar: "Fragmanı tekrar izle" },
  ru: { ust: "Дело 411", baslik: "Тайна Агаты", not: "Тебя ждёт послание. Чтобы открыть его, введи дату своего рождения.", ph: "дд.мм.гггг", btn: "Открыть", hata: "Не получилось. Введи дату рождения цифрами: дд.мм.гггг", bekle: "Проверяю…", alt: "Binbirdirek" , geri: "‹ Назад", izle: "Смотреть перед началом", atla: "Пропустить", tekrar: "Смотреть трейлер ещё раз" },
};
const AG_SIL = '<svg viewBox="0 0 200 240" role="img" aria-label="Agatha"><defs><linearGradient id="agG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd48f"/><stop offset="1" stop-color="#8f6f33"/></linearGradient>' +
  '<radialGradient id="agR" cx="50%" cy="46%" r="55%"><stop offset="0" stop-color="#3a2850"/><stop offset="1" stop-color="#16121f"/></radialGradient><clipPath id="agC"><ellipse cx="100" cy="120" rx="86" ry="110"/></clipPath></defs>' +
  '<ellipse cx="100" cy="120" rx="92" ry="116" fill="none" stroke="#c9a35a" stroke-width="2.2"/><ellipse cx="100" cy="120" rx="86" ry="110" fill="url(#agR)"/>' +
  '<g clip-path="url(#agC)"><path fill="url(#agG)" d="M44 240 L50 205 C56 190 66 182 72 170 C74 160 72 152 68 146 C58 136 54 122 56 106 C58 76 80 52 106 52 C130 52 142 70 142 90 L146 95 C147 98 144 100 140 100 C136 101 132 101 130 103 C131 107 135 111 135 113 C135 115 132 116 131 117 C133 121 133 124 131 126 C132 129 131 131 129 132 C130 135 128 140 124 142 C121 145 116 146 110 146 C108 152 110 160 114 168 C122 178 140 184 152 196 L158 240 Z"/>' +
  '<path d="M58 104 C80 96 112 94 140 98" stroke="#16121f" stroke-width="2.4" fill="none" opacity=".7"/></g>' +
  '<ellipse cx="100" cy="120" rx="86" ry="110" fill="none" stroke="#c9a35a" stroke-width=".8" opacity=".7"/></svg>';
function agKod(s) { return String(s || "").replace(/[^0-9A-Za-z]/g, "").toUpperCase(); }
function agB64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
// deneme/veri.json şifreli zarfını verilen kodla açmayı dener (doğruysa true)
async function agKodDogruMu(kod) {
  if (!(window.crypto && crypto.subtle)) return null;   // güvenli bağlam yok: doğrulanamaz, doğrudan deneme/ karar verir
  const zarf = await (await fetch("deneme/veri.json", { cache: "no-store" })).json();
  const ham = await crypto.subtle.importKey("raw", new TextEncoder().encode(agKod(kod)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: agB64(zarf.s), iterations: zarf.i }, ham, 256);
  const k = await crypto.subtle.importKey("raw", bits, "AES-GCM", false, ["decrypt"]);
  try { await crypto.subtle.decrypt({ name: "AES-GCM", iv: agB64(zarf.n) }, k, agB64(zarf.c)); return true; } catch (e) { return false; }
}
// fragman: ilk açılışta oynar; bitince (ya da geçilince) kod ekranı açılır
function agFragman(s, yenidenCiz, L) {
  s.innerHTML = '<div class="ag-sayfa ag-fr"><div class="dil ag-dil" id="dilKutu"></div><button type="button" class="ag-geri" id="agGeri">' + L.geri + '</button><p class="ag-ust">' + L.ust + '</p>' +
    '<div class="ag-vkutu"><video id="agV" playsinline preload="metadata" poster="medya/agatha.webp" src="medya/fragman-' + (DIL === "ru" ? "ru" : "tr") + '.mp4"></video>' +
    '<button type="button" class="ag-oynat" id="agOynat" aria-label="' + L.izle + '"><span>▶</span><small>' + L.izle + '</small></button></div>' +
    '<button type="button" class="ag-atla" id="agAtla">' + L.atla + "</button></div>";
  dilDugmeleri($("dilKutu"), yenidenCiz);
  $("agGeri").onclick = () => { window.__agGor = "sec"; yenidenCiz(); };
  const v = $("agV"), bitir = () => { try { localStorage.setItem("agFr", "1"); } catch (e) {} window.__agAtla = true; yenidenCiz(); };
  $("agOynat").onclick = () => { $("agOynat").style.display = "none"; v.play().catch(() => { $("agOynat").style.display = ""; }); };
  v.onended = bitir; $("agAtla").onclick = bitir;
}
const AG_ANA = {
  tr: { marka: "Invibe Global", baslik: "Şehir Oyunları", a1: "Agatha'nın Sırrı", a2: "Dosya 411 · şifreli bir gizem", b1: "Binbirdirek Laneti", b2: "Sultanahmet şehir oyunu", ac: "Aç", yon: "Yönetici paneli" },
  ru: { marka: "Invibe Global", baslik: "Городские квесты", a1: "Тайна Агаты", a2: "Дело 411 · зашифрованная тайна", b1: "Проклятье 1001 колонны", b2: "Квест по Султанахмету", ac: "Открыть", yon: "Панель организатора" }
};
function agSec(s, yenidenCiz) {
  const A = AG_ANA[DIL] || AG_ANA.tr;
  s.innerHTML = '<div class="ag-sayfa ag-ana"><div class="dil ag-dil" id="dilKutu"></div><p class="ag-ust">' + A.marka + '</p><h1 class="ag-baslik">' + A.baslik + "</h1>" +
    '<div class="ag-secim"><button type="button" class="ag-kart ag-k-a" id="agA"><img src="medya/agatha.webp" width="480" height="600" alt=""><span class="ag-kb"><b>' + A.a1 + "</b><small>" + A.a2 + '</small><em>' + A.ac + ' ›</em></span></button>' +
    '<button type="button" class="ag-kart ag-k-b" id="agB"><img src="medya/og.jpg" width="1200" height="630" alt=""><span class="ag-kb"><b>' + A.b1 + "</b><small>" + A.b2 + '</small><em>' + A.ac + ' ›</em></span></button></div>' +
    '<a class="ag-yon" href="yonetici.html">' + A.yon + "</a></div>";
  dilDugmeleri($("dilKutu"), yenidenCiz);
  $("agA").onclick = () => { window.__agGor = "agatha"; yenidenCiz(); window.scrollTo(0, 0); };
  $("agB").onclick = () => { window.__agGor = "bbd"; yenidenCiz(); window.scrollTo(0, 0); };
}
function agBbd(s, yenidenCiz, eskiIcerik, L) {
  const A = AG_ANA[DIL] || AG_ANA.tr;
  const temiz = eskiIcerik.replace(/<p class="alt-link">[\s\S]*?<\/p>/g, "");
  s.innerHTML = '<div class="ag-sayfa"><div class="dil ag-dil" id="dilKutu"></div><button type="button" class="ag-geri" id="agGeri">' + L.geri + '</button>' +
    '<h1 class="ag-baslik">' + A.b1 + '</h1><div class="ag-alt ag-bbd">' + temiz + "</div></div>";
  dilDugmeleri($("dilKutu"), yenidenCiz);
  $("agGeri").onclick = () => { window.__agGor = "sec"; yenidenCiz(); };
}
function agathaKapak(s, yenidenCiz, eskiIcerik) {
  const L = AG_METIN[DIL] || AG_METIN.tr;
  if (!window.__agGor) window.__agGor = /#agatha/i.test(location.hash) ? "agatha" : "sec";
  if (window.__agGor === "sec") return agSec(s, yenidenCiz);
  if (window.__agGor === "bbd") return agBbd(s, yenidenCiz, eskiIcerik, L);
  let izlendi = !!window.__agAtla; try { izlendi = izlendi || localStorage.getItem("agFr") === "1"; } catch (e) {}
  if (!izlendi) return agFragman(s, yenidenCiz, L);
  s.innerHTML = '<div class="ag-sayfa"><div class="dil ag-dil" id="dilKutu"></div><button type="button" class="ag-geri" id="agGeri">' + L.geri + '</button>' +
    '<div class="ag-kamera"><img class="ag-foto" src="medya/agatha.webp" width="480" height="600" alt="Agatha"></div><p class="ag-ust">' + L.ust + '</p><h1 class="ag-baslik">' + L.baslik + '</h1><p class="ag-not">' + L.not + "</p>" +
    '<form class="ag-form" id="agForm" autocomplete="off"><input id="agKod" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + L.ph + '" aria-label="' + L.ph + '">' +
    '<button type="submit" id="agBtn">' + L.btn + '</button><p class="ag-hata" id="agHata" role="alert"></p></form>' +
    '<button type="button" class="ag-tekrar" id="agTekrar">' + L.tekrar + "</button>" +
    "</div>";
  dilDugmeleri($("dilKutu"), yenidenCiz);
  $("agGeri").onclick = () => { window.__agGor = "sec"; yenidenCiz(); };
  $("agTekrar").onclick = () => { window.__agAtla = false; try { localStorage.removeItem("agFr"); } catch (e) {} yenidenCiz(); };
  $("agForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const kod = agKod($("agKod").value), hata = $("agHata"), btn = $("agBtn");
    if (kod.length < 6) { hata.textContent = L.hata; return; }
    btn.disabled = true; hata.textContent = L.bekle;
    let ok = null;
    try { ok = await agKodDogruMu(kod); } catch (x) { ok = null; }
    btn.disabled = false;
    if (ok === false) { hata.textContent = L.hata; return; }
    hata.textContent = "";
    location.href = "deneme/#k=" + encodeURIComponent(kod);
  });
}
