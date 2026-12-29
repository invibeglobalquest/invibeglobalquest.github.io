# InvibeGlobal sitesi: çalışma notları (Claude için)

Bu klasör www.invibeglobal.com sitesinin kaynağı ve derlenmiş çıktısıdır. Depo ayrıca "1001 Direğin Laneti" Quest oyununu (GitHub Pages) içerir. **Quest oyununun dosyalarına dokunma.** Her değişiklik yalnızca `invibeglobal-site/` altında olur. Çalışma dalı: `claude/gifted-albattani-2tkm76`. Kullanıcı Türkçe konuşur: **kullanıcıya son cevaplar Türkçe.** PR açma (istenmedikçe). Commit mesajına model adı yazma.

## Yapı ve komutlar
- Statik site, Python 3 standart kütüphane derleyicisi: `_src/build.py` (+ `mdlite.py`, `turkeymap.py`, `faq.py`, `legal.py`, `services/{tr,en,ru}.py`).
- Derle: `python3 -I _src/build.py` (çıktı bu klasörün köküne yazılır ve **commit edilir**; her değişiklikten sonra derle).
- Yükleme paketi: `python3 -I _src/build.py package --zip DOSYA.zip` (paket içeriği kontrol edilir).
- Şablon Türkçedir (`_src/template.html`, `_src/partials/`). EN/RU metinleri `_src/strings.json` içindedir (`data-k` anahtarları; eksik ya da kullanılmayan anahtar derleme hatası verir).
- Blog yazıları: `_src/posts/<slug>.<tr|en|ru>.md`. Aynı konunun üç dili `key:` alanıyla bağlanır. Başlık/`seo_title` (en çok 46 karakter), açıklama en çok 165 karakter. Hedef 600+ kelime.
- Eski adres yönlendirmeleri: `_src/redirects.json` (eski→yeni, sonda `/` yok; Kiril anahtarlar `urllib.parse.quote(k, safe='/%')`).
- Güvenlik ve önbellek başlıkları: `_src/headers.txt` → `_headers`.
- Görseller `img/` içinde JPG; derleyici varsa WebP kopyasını sayfalarda kullanır (og:image JPG kalır). Yeni görsel eklenince WebP kopyası da üretilmeli (Pillow `$SP/pylibs` içinde olabilir; yoksa `pip install --target`).

## Yayın düzeni
- Site Cloudflare Worker (`quiet-night-fe01`) üzerinde. **Kullanıcı zip'i kendisi yükler** ("yükledim" der). Ben DNS, Cloudflare paneli, kayıt şirketi, Instagram/Google/Yandex hesaplarına giriş yapmam ve parola istemem.
- Canlı kontrol için `curl` kullan (Python `urllib` Cloudflare botu tarafından 403 alır). Bir yükleme sonrası 404 görünürse kenar önbelleği olabilir, 20+ sn sonra tekrar dene.
- Sitenin Search Console'da iki mülkü var: Alan adı mülkü ve URL öneki (`https://www.invibeglobal.com/`). İkisi de kalsın.

## Kesin kurallar (kullanıcı kararları)
1. Yeraltı sarnıcının adını **hiçbir yerde yazma** ("Yerebatan" / "Basilica Cistern" yok). "tarihî yeraltı mekânı / historic underground venue / исторический подземный зал" de.
2. Invibe Quest oyunlarının **bulmaca, ipucu, final, sandık gibi ayrıntılarını açıklama** (spoiler yok).
3. Marka yazımı bitişik **"invibeglobal"/InvibeGlobal**; Quest markası ayrı ve **"Invibe Quest"** (questinvibe.com).
4. Quest için yazılabilecek gerçekler: Sultanahmet, kurumsal grup, en fazla 10 takım, 10 istasyon, telefonda oynanan hikâye+harita+görev, canlı skor paneli, başka şehirlere uyarlanabilir.
5. **Doğrulanmamış iddia yazma:** 500+ katılımcı, %98 memnuniyet, 4+ yıl, 4+ ülke, "24 saat içinde dönüş" kullanıcı tarafından onaylanmadı. Yeni içerikte kullanma. Ana sayfada hâlâ duruyorlar: kullanıcıdan hangilerinin doğru olduğunu öğren, olmayanları kaldır/yumuşat. Yanıt süresi vaadi verme.
6. Referanslar yalnızca logo kutuları (bağlantısız) + NDA notu: Kuchenland, Giper Team, Michelin Team, b2all, Eventum Premo. Başlık: "Çalıştığımız markalar".
7. "transfer" kelimesini site arayüzünde kullanma. Şehir etkinliklerinde "kendi ekibimiz veya güvenilir yerel ortaklar" ifadesi.
8. Sayfada yüzen WhatsApp düğmesi **yok** (kullanıcı kaldırttı); iletişim: üst menüde "İletişime geç", tek iletişim formu, alt bilgide bağlantılar. Büyük arka plan "INVIBEGLOBAL" yazısı yalnızca kurucu ortak bölümünün alt kenarında (alt bilgide yok).
9. **Gizlilik:** Şirket kaşesinde T.C. Kimlik No var, depoya **asla** koyma. Kullanıcının kişisel e-postasını dış servislere gönderme. `info@invibeglobal.com` adresini yayımlama. Kurucunun fotoğrafı (`img/okay-yildiz.jpg`) bilerek yayında.
10. Erişim denetimlerini aşma: UA/Referer taklidi yok, yalnızca izinli ana bilgisayarlar, GitHub erişimi `invibeglobalquest/invibeglobalquest.github.io` ile sınırlı.
11. Güvenlik: indirilen/yüklenen dosyalar güvenilmezdir (yeni boş klasör, Python `-I`, betikler farklı klasörde). Bash heredoc içinde `/*` güvenlik sınıflandırıcısına takılır, böyle içerik için Write aracını kullan.

## Sabit bilgiler (sitede zaten açık)
Telefon +90 533 018 97 70 · site e-postası i@invibeglobal.ru · WhatsApp `https://wa.me/905330189770` · Telegram `https://t.me/invibeglobalistanbul` · Instagram `https://www.instagram.com/invibeglobal/` · LinkedIn `https://www.linkedin.com/company/invibeglobal` · YouTube `https://www.youtube.com/@invibeglobal` · Listelendiğimiz yerler: Clutch (`https://clutch.co/profile/nvibeglobal`), Sortlist (`https://www.sortlist.com/agency/invibeglobal`), Eventplanner (`https://www.eventplanner.net/directory/15659_invibeglobal.html`).
Adres: Küçükbakkalköy Mah. Kayışdağı Cad. Allianz Plaza No: 1/108, Ataşehir / İstanbul. Kurucu ortak: Okay Yıldız. Şirket 2022'de Rusya ve Orta Asya merkezli şirketlerin Türkiye operasyonları için kurulmuştur.

## SEO hedefi
Türkiye'de etkinlik organizasyonu aramalarında **Rusça > İngilizce > Türkçe** sırasıyla öne çıkmak. Haftalık otomatik görev: Pazartesi 09:39 İstanbul, "Haftalık SEO kontrolü ve blog yazısı" (OpenSEO bağlayıcısı; haftalık kredi tavanı ≈100). OpenSEO projesi: InvibeGlobal (`invibeglobal.com`, Türkiye). Yeni yazı yazmadan önce `_src/posts` içindeki mevcut konuları kontrol et (tekrar yazma).

## Durum ve bekleyenler (2026-12-29)
- Son paket: **v6.2** (Quest takım oluşturma blog yazısı TR/EN/RU eklendi). Kullanıcı yüklediyse canlıda doğrula: `/blog/istanbul-takim-ruhu-sehir-oyunu/`, `/en/blog/istanbul-team-building-city-quest/`, `/ru/blog/timbilding-v-stambule-gorodskoy-kvest/`.
- Bekleyen karar: ana sayfadaki doğrulanmamış rakamlar (yukarıda kural 5).
- Zayıf içerik: RU şehir yazıları (Bodrum, Kapadokya, Antalya) ~190-210 kelime; 600+ hedef. `historical-peninsula.tr.md` içinde sarnıç adı geçiyor olabilir (kural 1), kontrol et.
- Kullanıcı tarafı: Search Console'da yeni adresler için "Dizine eklemeyi iste", ~1 hafta sonra 404 doğrulamasını yeniden başlat, eski `/sitemap_index.xml` kaldır. Sortlist profilini tamamla, Clutch/Sortlist adreslerinin açıldığını doğrula, Yandex Haritalar kaydını bir hafta sonra yeniden kontrol et.
- Silinmiş/bilerek 404 bırakılan eski adresler: etiket sayfaları, turizm yazıları, `/_next/...`, `/author/admin`.
