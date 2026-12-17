# InvibeGlobal web sitesi

Statik site (HTML + CSS + JS). Sunucu veya veritabanı gerekmez. Üç dil, ana sayfa ve blog:

| | Türkçe | English | Русский |
|---|---|---|---|
| Ana sayfa | `/` | `/en/` | `/ru/` |
| Hizmetler (özet sayfa) | `/hizmetler/` | `/en/services/` | `/ru/services/` |
| Hizmet sayfası | `/hizmetler/<hizmet-adresi>/` | `/en/services/<slug>/` | `/ru/services/<slug>/` |
| Blog | `/blog/` | `/en/blog/` | `/ru/blog/` |
| Yazı | `/blog/<yazı-adresi>/` | `/en/blog/<slug>/` | `/ru/blog/<slug>/` |
| RSS | `/blog/feed.xml` | `/en/blog/feed.xml` | (Rusça yazı eklenince oluşur) |

Her sayfa kendi adresinde, kendi başlığı/açıklaması ve `hreflang` etiketleriyle yayınlanır. Üst menüde TR · EN · RU bağlantıları
telefonda da her zaman görünür. Tarayıcı dili sayfa dilinden farklıysa küçük bir "Bu site … dilinde de mevcut" şeridi çıkar;
seçilen dil hatırlanır (`localStorage`, anahtar `ig_lang`).

## Klasörler
- `index.html`, `en/`, `ru/`, `hizmetler/`, `blog/`, `tr/`, `css/`, `js/`, `sitemap.xml`, `_redirects` – **otomatik üretilir, elle düzenlemeyin** (bir sonraki derlemede ezilir)
- `_src/services/` – **hizmet sayfaları**: metinler `tr.py`, `en.py`, `ru.py` içinde; sayfa şablonu `service.html`; sıra, fotoğraflar ve sayfa adresleri `__init__.py` içinde (aşağıda "Hizmet sayfaları")
- `_src/posts/` – **blog yazıları** (Markdown, her yazı bir dosya: `adres.tr.md`, `adres.en.md`, `adres.ru.md`)
- `_src/template.html` – ana sayfa şablonu; Türkçe metinler burada doğrudan yazılıdır
- `_src/strings.json` – İngilizce (`en`) ve Rusça (`ru`) ana sayfa metinleri, görsel açıklamaları (`alt`), başlık/açıklama (`meta`), bildirimler ve blog arayüz metinleri (`ui`)
- `_src/blog/index.html`, `_src/blog/post.html` – blog liste ve yazı şablonları · `_src/partials/` – menü, mobil menü, alt bilgi (her sayfada ortak)
- `_src/css/` (`site.css` her sayfada, `blog.css` blog sayfalarında) · `_src/js/` (`site.js`, `home.js`, `blog.js`)
- `_src/build.py`, `_src/mdlite.py` – derleyici ve Markdown dönüştürücü (yalnızca Python 3, ek paket yok)
- `_src/redirects.json` – eski sitenin ek adreslerini (eski WordPress, Rusça adresler vb.) yeni sayfalara 301 ile yönlendiren kurallar: `"/eski-adres": "/yeni-adres/"`; `_redirects` bundan üretilir
- `_src/turkeymap.py`, `_src/map/turkey.json` – ana sayfadaki noktalı Türkiye haritasını üreten kod ve ülke sınırı verisi (derleme sırasında SVG olur)
- `_src/faq.py` – ana sayfadaki "Sık sorulan sorular" (Türkçe soru/cevaplar burada; İngilizce ve Rusçası `_src/strings.json` içinde)
- `img/` – fotoğraflar · `logos/` – logo ve referans logoları · `fonts/` – yazı tipleri (siteye gömülü)
- `robots.txt`, `404.html` – arama motoru ve hata sayfası (elle yazılı)

## Haftalık blog yazısı (SEO) – 5 adım
1. **Dosyayı oluşturun:** klasörün içinden `python3 _src/build.py new "Yazı başlığı"`
   (Türkçe için `_src/posts/yazi-basligi.tr.md` açılır; İngilizce/Rusça için `--lang en` / `--lang ru` ekleyin).
2. **Yazın:** dosyayı açın. Üstteki `---` arası yazının bilgileri, altı metindir (aşağıdaki tablolara bakın).
3. **Kapak fotoğrafı:** fotoğrafı `img/` içine koyun (yaklaşık 1600 px genişlik yeterli), `cover:` satırında adını verin ve `cover_alt:` ile ne gösterdiğini yazın.
4. **Derleyin:** `python3 _src/build.py`. Derleme "SEO notları" verir (başlık çok uzun, açıklama kısa/uzun, 250 kelimeden az, ara başlık yok, görsel açıklaması yok). Uyarıları giderin.
5. **Önizleyin ve yayınlayın:** `python3 -m http.server 8000` ile `http://localhost:8000/blog/` adresine bakın; sonra siteyi yayına alın (aşağıda "Yayına alma").
   İlk haftalarda yeni yazının adresini Google Search Console'da "URL denetimi → dizine eklenmesini iste" ile bildirmek indekslenmeyi hızlandırır.

### Yazının bilgileri (front matter)
| Alan | Anlamı |
|---|---|
| `title` | Yazı başlığı (sayfadaki H1). Ana anahtar kelimeyi başa yakın yazın. |
| `seo_title` | İsteğe bağlı, Google sonuçlarında görünen kısa başlık (en çok ~60 karakter). Başlık uzunsa kullanın. |
| `date` | Yayın tarihi, `YYYY-MM-DD`. **Gelecek bir tarih verirseniz yazı o güne kadar yayınlanmaz** (bkz. zamanlama). |
| `updated` | İsteğe bağlı, yazıyı güncellediğiniz tarih. Google'a "güncel" sinyali verir. |
| `description` | 120–160 karakter. Arama sonucunda başlığın altında görünür; anahtar kelimeyi ve okuyucuya faydayı yazın. |
| `category` | Tek kategori (örn. Planlama, Kongre ve Zirve, İstanbul Rehberi). Kartlarda görünür. |
| `tags` | `[kurumsal etkinlik, İstanbul]` biçiminde anahtar kelimeler (arama motoruna `keywords` olarak gider). |
| `cover`, `cover_alt` | Kapak fotoğrafı (`img/…`) ve açıklaması. İsteğe bağlı `cover_pos: 50% 30%` ile kırpma odağı. |
| `author` | Yazar adı (varsayılan InvibeGlobal). |
| `slug` | İsteğe bağlı; yoksa dosya adı adres olur. **Yayından sonra adresi değiştirmeyin.** |
| `key` | Aynı yazının başka dildeki karşılığıyla **aynı** `key`. Böylece dil menüsü ve `hreflang` onları eşler. |
| `order` | Aynı gün yayınlanan yazılarda sıra (küçük olan önce). Varsayılan 99. |
| `aliases` | `[eski-adres]`: yazının eski adresini yeni adrese 301 ile yönlendirir. Adres değiştirirseniz mutlaka ekleyin. |
| `draft` | `draft: true` yazıyı geçici olarak gizler. |

### Metin biçimi
- `## Başlık` ara başlık (H2), `### Alt başlık` (H3). Sayfanın H1'i otomatiktir. 3 veya daha fazla H2 varsa "İçindekiler" otomatik çıkar.
- `**kalın**`, `*italik*`, `- madde`, `1. sıralı madde`, `> alıntı`, `---` ayırıcı, `[bağlantı](https://…)`.
- Görsel: `![görsel açıklaması](img/foto.jpg "isteğe bağlı altyazı")`
- Tablo: `| A | B |` satırları ve `|---|---|` ayırıcı satırı.
- **Yazılar arası bağlantı:** `[ilgili yazımız](post:baska-yazinin-adresi)` (aynı dilde). Adres yanlışsa derleme hata verir.
- **Ana sayfaya bağlantı:** `[bize yazın](site:#contact)`; ayrıca `site:home`, `site:blog`.
- Yazının sonuna bir teklif çağrısı bandı otomatik eklenir; ayrıca yazıyı paylaşma çubuğu, önceki/sonraki yazı ve ilgili yazılar da otomatiktir.

### SEO kontrol listesi (her yazıda)
- [ ] Tek bir ana anahtar kelime seçin (örn. "kurumsal etkinlik organizasyonu İstanbul") ve başlıkta, açıklamada, ilk paragrafta ve bir ara başlıkta geçirin.
- [ ] 600+ kelime; her ara başlık okuyucunun bir sorusunu yanıtlasın. İlk 2–3 cümlede asıl cevabı verin.
- [ ] `description` 120–160 karakter; `seo_title` en çok ~60 karakter.
- [ ] En az 2 yazı içi bağlantı (`post:`) ve 1 çağrı bağlantısı (`site:#contact`).
- [ ] Kapak ve görsellerde anlamlı `cover_alt` / görsel açıklaması.
- [ ] Gerçek fotoğraf kullanın; yazıyı LinkedIn, Telegram ve Instagram'da paylaşın.
- [ ] Aynı konuyu başka dilde de yazıyorsanız iki dosyada aynı `key` olsun (hreflang eşleşir).

### Yazı fikirleri (haftada bir; ilk 3 ay için)
| Fikir | Hedef arama (örnek) |
|---|---|
| İstanbul'da kongre salonu seçerken 10 soru | istanbul kongre organizasyonu |
| Ürün lansmanı planlama takvimi (12 haftalık plan) | lansman etkinliği organizasyonu |
| Şirket içi toplantı ve ödül gecesi için mekân önerileri | istanbul gala yemeği mekanları |
| Yurt dışından gelen heyetler için VIP karşılama kontrol listesi | vip karşılama istanbul |
| Kapadokya, Antalya ve İstanbul: ödül gezisi (incentive) karşılaştırması | incentive gezisi türkiye |
| Team building fikirleri: İstanbul'da 8 şehir oyunu ve atölye | istanbul team building |
| Boğaz'da kurumsal tekne etkinliği: bütçe ve ruhsat rehberi | boğaz tekne organizasyonu |
| Etkinlik bütçesi nasıl hazırlanır? Kalem kalem şablon | etkinlik bütçesi |
| Sema ve geleneksel gösterilerle kurumsal akşam yemeği | sema gösterisi kurumsal etkinlik |
| Hibrit ve canlı yayınlı etkinlikte teknik kurulum | hibrit etkinlik organizasyonu |
| MICE nedir? Türkiye'de MICE turizmi için başlangıç rehberi | MICE nedir / MICE Türkiye |
| Etkinlik sonrası raporlama: hangi metrikler ölçülür? | etkinlik raporlama |
| İngilizce ve Rusça: "Corporate events in Istanbul" / «Корпоративные мероприятия в Стамбуле» | corporate events istanbul |

(Hedef aramaları yayınlamadan önce Google'da bir kez aratıp rakip sayfalara bakmanız, başlığı netleştirmenize yardımcı olur.)

### Zamanlama ve çok dillilik
- **Zamanlama:** site statik olduğu için zamanlama derleme anında çalışır. Yazıya gelecek bir `date` verirseniz, o tarihten **sonra yeniden derleyip yüklediğinizde** yayınlanır.
  Otomatik olsun isterseniz her gün derlemeyi çalıştıran bir GitHub Actions görevi eklenebilir.
- **Taslak:** `draft: true` olan veya tarihi gelmemiş yazıları görmek için `python3 _src/build.py --drafts` (yalnızca kendi bilgisayarınızda önizleme için).
- **Çeviri:** `python3 _src/build.py new "Title" --lang en` ile İngilizce dosya açın, Türkçe yazıyla **aynı `key`** değerini yazın.
  Hiç yazısı olmayan bir dilin blog sayfası, diğer dillerdeki yazıları listeler ve arama motorlarına `noindex` olarak bildirilir; ilk yazı eklendiğinde otomatik normale döner.

## Hizmet sayfaları (SEO)
Ana sayfadaki altı hizmet kartının her biri, kendi adresinde, kendi başlığı, açıklaması ve metniyle bir sayfaya açılır; üç dilde toplam 18 sayfa + 3 özet sayfa.
Amaç, "lansman etkinliği organizasyonu", "kongre organizasyonu İstanbul" gibi aramalarda ilgili hizmetin kendi sayfasıyla çıkabilmektir.

| Hizmet | Türkçe adres | İngilizce adres | Rusça adres |
|---|---|---|---|
| Lansman etkinlikleri | `/hizmetler/lansman-etkinlikleri/` | `/en/services/launch-events/` | `/ru/services/zapusk-produktov/` |
| Kongre ve konferans | `/hizmetler/kongre-ve-konferans/` | `/en/services/congress-conference/` | `/ru/services/kongressy-i-konferentsii/` |
| Kurumsal programlar | `/hizmetler/kurumsal-programlar/` | `/en/services/corporate-programs/` | `/ru/services/korporativnye-programmy/` |
| Kültür ve şehir deneyimleri | `/hizmetler/kultur-ve-sehir-deneyimleri/` | `/en/services/culture-city-experiences/` | `/ru/services/kultura-i-gorod/` |
| Video prodüksiyon | `/hizmetler/video-produksiyon/` | `/en/services/video-production/` | `/ru/services/videoprodakshn/` |
| Özel etkinlikler | `/hizmetler/ozel-etkinlikler/` | `/en/services/private-events/` | `/ru/services/chastnye-meropriyatiya/` |

Her hizmet sayfasının akışı: üst başlık (H1 + kısa giriş) → kapak fotoğrafı → "Neleri üstleniyoruz" (6 madde) → planlama ipuçları (4 madde, iki küçük fotoğrafla)
→ sık sorulan 3 soru → (varsa) ilgili blog yazıları → "Diğer hizmetlerimiz" → ortak teklif formu. Sayfa içindeki "Invibe Quest" ifadesi `questinvibe.com` adresine bağlanır.
Arama motorları için her sayfada `Service`, `FAQPage` ve `BreadcrumbList` yapılandırılmış verisi (JSON-LD) ve üç dil için `hreflang` bulunur; sayfalar `sitemap.xml` içindedir.
Soru-cevap metni görünen metinle aynı kaynaktan üretilir, yani Google'a bildirilen metin ile sayfadakinin uyuşmaması mümkün değildir.

**Metni değiştirmek:** `_src/services/tr.py` (Türkçe), `en.py`, `ru.py`. Her hizmet bir sözlüktür:
`h1` (sayfa başlığı), `seo` (Google'da görünen başlık; sonuna ` | InvibeGlobal` otomatik eklenir ve toplam 62 karakteri, Rusçada 70'i aşmamalıdır; yani `seo` yaklaşık 47, Rusçada 55 karakter), `desc` (açıklama, 70–175 karakter),
`lead` (başlık altındaki giriş), `intro` (kapağın altındaki paragraf), `scope` (6 × `(başlık, metin)`), `tips` (4 × `(başlık, metin)`), `faq` (3 × `(soru, cevap)`).
Maddelerin sayısı sabittir; eksik alan, yanlış sayı ya da `<` `>` karakteri varsa derleme hata verir. Metinler düz metindir (HTML yazmayın).
Başlık veya açıklama sınırı aşılırsa derleme "uyarı" verir. Üç dili birlikte güncelleyin.

**Ad ve kısa açıklama:** hizmetin adı ve kart açıklaması (ana sayfa kartları, alt bilgideki "Hizmetler" sütunu, özet sayfa, "Diğer hizmetlerimiz")
ana sayfadaki kartlardan okunur: `v1t` … `v6t` (ad) ve `v1` … `v6` (açıklama), `_src/template.html` ve `_src/strings.json` içinde. Tek yerden düzenlenir.

**Fotoğraf, sıra, adres, ilgili yazılar:** `_src/services/__init__.py` içindeki `META`:
- `cover` – kapak fotoğrafı `('img/dosya.jpg', 'alt-anahtarı')`; `pair` – ipuçlarının yanındaki iki küçük fotoğraf. Yeni fotoğraf için dosyayı `img/` içine koyun,
  `_src/strings.json` içinde `alt` altına üç dilde açıklamasını ekleyin ve burada adını yazın. (Hizmet başlıkları için fotoğraf yükleyince burayı değiştirmeniz yeter.)
- `slugs` – sayfa adresinin son bölümü (dil başına). **Yayından sonra değiştirmeyin**; değiştirirseniz eski adresi 301 ile yeni adrese yönlendirin.
- `posts` – hizmete uyan blog yazılarının adresleri; o dilde en az 2 yazı varsa "İlgili yazılar" bölümü görünür (şimdilik yalnızca Türkçede).
- `ORDER` – hizmetlerin sırası. Hizmet eklemek için ana sayfaya kart (`v7t`/`v7`, kartın bağlantısı `{{SV7}}`), `META` kaydı ve üç dilde metin gerekir; alt bilgi ve özet sayfalar kendiliğinden uyum sağlar
  (ana sayfadaki kart ızgarası 3 × 2 düzeninde olduğu için 6 hizmette kalmak en kolayıdır).

**Arayüz metinleri** (başlıklar, "Neleri üstleniyoruz", "Diğer hizmetlerimiz", özet sayfa başlığı vb.): `_src/strings.json` içinde `ui` altında `svc`, `sv_*` anahtarları.

**Bağlantılar:** ana sayfadaki altı kartın tamamı (fotoğraf, başlık ve ok) ilgili hizmet sayfasına bağlanır; alt bilgide "Hizmetler" sütunu özet sayfayı ve altı sayfayı listeler.
Menüdeki "Hizmetler" bağlantısı hâlâ ana sayfadaki `#services` bölümüne gider (bölüm adresleri değişmedi).
Eski sitenin `/tr/services/...` adresleri `_redirects` ve `tr/` klasöründeki yönlendirme sayfalarıyla karşılığı olan hizmet sayfasına (veya özet sayfaya) yönlenir.

## Ana sayfa ve diğer güncellemeler
1. **Metin:** Türkçe metni `_src/template.html` içinde bulun. Her çevrilebilir öğede `data-k="anahtar"` vardır; aynı anahtarın
   İngilizcesi ve Rusçası `_src/strings.json` içinde `en` ve `ru` altındadır. Üç dili birlikte güncelleyin.
2. **Derleme:** klasörün içinden `python3 _src/build.py`. Eksik çeviri, artakalan etiket veya kullanılmayan anahtar
   varsa uyarı verir ve hata koduyla çıkar. `--explicit` bağlantıları `…/index.html` yapar (klasör adreslerini açamayan önizleme ortamları için).
3. **Önizleme:** `python3 -m http.server 8000` ile açıp `http://localhost:8000/` adresine bakın.

Başka işler:
- **Fotoğraf:** `img/` içindeki dosyanın üzerine aynı adla yazın. Ana sayfanın üstü **tam ekran fotoğraftır, yazı onun üzerindedir**: `hero-d.jpg` (bilgisayar, 2400×1200) ve `hero-m.jpg` (telefon/dikey ekran, 1000×1800) iki ayrı hazırlanmış görseldir. Yeni fotoğraftan ikisini birden üretmek için: `python3 _src/tools/make_hero.py FOTO.jpg` (Pillow + numpy gerekir; fotoğraf ne kadar büyükse o kadar net olur, 2400 px ve üstü önerilir; semazen sağda kalmıyorsa `--subject-x 0.5` gibi ayarlayın). `hero-sema.jpg` artık yalnızca blog sayfasında kullanılır;
  `hero-c.jpg` blog sayfasının başlığındaki küçük süs fotoğrafı,
  `hizmet-1.jpg` … `hizmet-6.jpg`, `gal-1.jpg` … `gal-10.jpg`, `foto-1.jpg` … `foto-6.jpg`, `grup-1.jpg` … `grup-7.jpg`, `quest.jpg`).
  Paylaşım görseli: `img/og.jpg` (1200×630). Üst bölümün biçimi `_src/css/site.css` içindeki "hero" bölümündedir; sağ alttaki yazı `hl1` anahtarıdır. Sayfanın diğer bölümlerindeki fotoğraflar "çıkartma"
  (beyaz kenarlı, hafif eğik, şeritli) biçimindedir; biçimin tanımı aynı dosyada "sticker system" bölümündedir.
  Not: `hizmet-3.jpg` (tekne) yapay üretim görünümünde; gerçek bir fotoğrafla değiştirilmesi önerilir.
- **Referans logoları:** `logos/kuchenland.png`, `giper.png`, `michelin.png`, `b2all.png`, `eventum-premo.png` (kare, 300×300).
- **İletişim bilgileri:** telefon, e-posta, adres ve sosyal bağlantılar `_src/template.html` ve `_src/partials/footer.html` içinde,
  JSON-LD olarak da `_src/build.py` içinde geçer. Birini değiştirirken hepsini birlikte güncelleyin.
- **Alan adı:** canonical, `hreflang`, `og:url`, RSS ve JSON-LD adresleri `_src/build.py` içindeki `SITE` değerinden gelir.
- **Bölüm adresleri:** `#numbers`, `#services`, `#about`, `#turkiye`, `#quest`, `#references`, `#process`, `#faq`, `#contact` (tüm dillerde aynıdır). Blog özeti (`#blog`) ana sayfada yalnızca en az 3 yazısı olan dilde görünür.

## Ana sayfadaki özel bölümler
Aşağıdaki bölümler ana sayfaya "etkileşimli" bir görünüm katar. Hepsi dış kütüphanesiz, saf HTML/CSS ile çalışır; hareketler yalnızca bölüm ekrandayken
oynar ve işletim sisteminde "hareketi azalt" açıksa (veya JavaScript kapalıysa) durağan görünür.

- **Türkiye haritası (`#turkiye`)**: noktalardan oluşan harita derleme sırasında `_src/turkeymap.py` ile üretilir. Şehir eklemek/taşımak için dosyanın
  başındaki `CITIES` listesine bakın: `(çeviri anahtarı, Türkçe ad, boylam, enlem, etiket yönü, tür)`. Etiket yönü `u` (üst), `r` (sağ), `l` (sol), `b` (alt), `br` (sağ alt);
  tür `hq` (merkez ofis, altın rengi) veya `you` ("Sizin şehriniz" noktası) olabilir. Şehir adının çevirisi `_src/strings.json` içinde olmalıdır (ana sayfadaki
  `c1`…`c6` anahtarları gibi). Merkezden diğer noktalara rota çizgileri kendiliğinden çizilir. Ülke sınırı Natural Earth (1:110m, kamu malı,
  naturalearthdata.com) verisinden alınmıştır. Metinler: `mp0`, `mp_t`, `mp_p`, `mp_hq`, `mp_you`, `mp_cap` anahtarları.
- **Yaklaşım diyagramı (`#about`)**: ortada logo, çevresinde altı alan (mekân, konaklama, ulaşım, güvenlik, prodüksiyon, saha yönetimi) dönen halkalarla.
  Alan adları `or1`…`or6` anahtarlarıdır (`_src/template.html` içinde `class="orbn"` listesi). Alan sayısını değiştirmek için ışın çizgileri (`.orb-sp`) ve
  yüzde konumları da güncellenmelidir; 6 alanda kalmak en kolayıdır.
- **Süreç (`#process`)**: "Nasıl çalışıyoruz" beş adım (`s1t/s1` … `s5t/s5`). Adım eklenirse `.proc` içindeki `repeat(5, …)` sayısını CSS'te güncelleyin.
- **Rakamlar (`#numbers`)**: beş kartlı "bento" düzeni. Sayılar `_src/template.html` içindeki `data-n="500"` gibi değerlerdir (ekrana gelince 0'dan o sayıya sayar);
  yanındaki metin `sa1`…`sa4` anahtarlarıdır. 98% halkası `.rg .g1` çizgisinin `stroke-dasharray` değeriyle (`98 100`) çizilir; oran değişirse onu da güncelleyin.
  "24 saat" kartı (`bn_pre`, `bn_h`, `bn_l`) sitenin diğer yerlerindeki "24 saat içinde dönüş" sözüyle aynıdır; bu söz geçerli değilse hepsini birlikte değiştirin
  (`s1`, `fq5a`, `fq_p`, `cta_p` ve bu kart). Büyük kartın üstündeki dört küçük yuvarlak fotoğraf `img/av-1.jpg`…`av-4.jpg` dosyalarıdır (grup fotoğraflarından kırpılmış, 112×112).
  Fare ve dokunmatik ped kullananlarda kartların üzerinde imleci izleyen hafif bir ışık vardır.
- **Sık sorulan sorular (`#faq`)**: dokuz soru, tarayıcının kendi `<details>` açılır-kapanır öğesiyle (JavaScript gerekmez, klavye ve ekran okuyucu uyumlu).
  Türkçe metin `_src/faq.py` içindeki `FAQ` listesindedir; her satır `(anahtar, soru, cevap)`. İngilizce ve Rusçası `_src/strings.json` içinde `fq1q`/`fq1a`, `fq2q`/`fq2a` … biçiminde.
  Soru eklerken üç yere de aynı anahtarla yazın; derleme eksik çeviriyi hata olarak bildirir. Aynı metinlerden Google için `FAQPage` yapılandırılmış verisi (JSON-LD)
  otomatik üretilir, böylece görünen metinle uyuşmazlık olmaz. Cevaplarda düz metin kullanın (`<`, `&` karakterleri ve bağlantı olmasın).
- **Marka yazımı**: her yerde bitişik `InvibeGlobal` (logo yanında büyük harfle `INVIBEGLOBAL`); nokta ve boşluk kullanmayın.
- **Yazı tipleri**: başlıklar Fraunces, metin Manrope, üst yazılar/menü/etiketler Tenor Sans (`fonts/`, kendi sunucumuzda). Bölüm adları: menü ve bölüm etiketi "Çözümler / Farkımız" (EN: Solutions / Why us, RU: Решения / Почему мы); `n1`, `n2`, `sv0`, `ap0` anahtarları.
- **Alt bilgideki dev yazı**: `INVIBEGLOBAL` yazısı süs amaçlıdır (ekran okuyuculardan gizlenir); `_src/partials/footer.html` içindeki `.fmark` bölümüdür.

## İletişim formu: doğrudan e-posta (Cloudflare Worker)
Form varsayılan olarak WhatsApp/e-posta uygulamasını açar. "Gönder" düğmesinin maili doğrudan `i@invibeglobal.ru` adresine yollaması için:
1. Cloudflare → **Workers & Pages → Create → Hello World** ile `invibeglobal-form` adlı bir Worker oluşturun, **Edit code** ile `_src/tools/form-worker/worker.js` içeriğini yapıştırıp **Deploy** edin.
2. Worker → **Settings → Bindings → Add → Email** ile ad: `SEND_EMAIL`, hedef adres: `i@invibeglobal.ru` (Email Routing'de doğrulanmış olmalı) seçin.
3. Worker'ın adresini (`https://invibeglobal-form.<hesap>.workers.dev`) `_src/form_api.txt` dosyasına yazıp siteyi yeniden derleyin. Dosya boşsa eski davranış sürer.
Worker yalnızca `www.invibeglobal.com` ve `invibeglobal.com` kaynaklarından gelen istekleri kabul eder; gizli alan (honeypot) ve boyut sınırı vardır. Gönderim başarısız olursa form içeriği silinmez ve ziyaretçiye WhatsApp/Telegram düğmesi önerilir.

## Yayına alma
1. **Yükleme paketi (zip) – Cloudflare Pages / Netlify için:** klasörün içinden
   `python3 _src/build.py package --zip /bir/klasor/InvibeGlobal_site.zip` komutunu çalıştırın (zip'i depo klasörünün dışına yazın, depoya eklenmesin).
   Komut siteyi derler, yalnızca gerekenleri zip'e koyar
   (`_src/`, README ve GitHub Pages'e özgü `tr/` klasörü dışarıda kalır), sonra zip'i geri okuyup kontrol eder: `index.html` zip'in en üst düzeyinde mi,
   `_redirects` Cloudflare kurallarına uyuyor mu, dosya sayısı ve boyutu sınırın altında mı, riskli dosya adı var mı. Sorun varsa zip yazılmaz.
   Cloudflare'de projeyi açıp yeni dağıtım oluşturun ve **zip'i açmadan** sürükleyin. Yayından sonra `/event-organization-istanbul/` adresi
   `/blog/event-organization-istanbul/` sayfasına gidiyorsa yönlendirmeler çalışıyor demektir.
   **`--explicit` derlemesini (önizleme içindir, bağlantıları `index.html` ile biter) canlıya yüklemeyin;** her bağlantı gereksiz bir yönlendirmeden geçer ve
   aynı sayfa iki adreste görünür.
2. Alan adı (DNS) yönlendirmesini, site sahibi tüm erişimi devrettikten sonra yapın.
3. **Eski site adreslerinin yönlendirilmesi:** eski sitedeki `/tr/blog/...`, `/tr/services/...` gibi adresler yeni karşılıklarına 301 ile yönlendirilmelidir.
   - `_redirects` dosyasını derleyici üretir; elle düzenlemeyin. Ek eski adresler için `_src/redirects.json` dosyasına `"/eski-adres": "/yeni-adres/"`
     satırı ekleyip yeniden derleyin (eski adres `/` ile başlasın ve `/` ile bitmesin; derleme eğik çizgili hâlini kendisi ekler).
   - Cloudflare yalnızca yönlendirme kabul eder (301, 302, 303, 307, 308). `/eski-adres - 410` gibi "silindi" satırları yüklemeyi bozar; derleyici bunları hata sayıp durur.
     Kaldırılmış sayfalar kendiliğinden 404 verir; Google bunları zamanla dizinden çıkarır (410'dan farkı küçüktür).
   - GitHub Pages `_redirects` dosyasını okumaz; bu yüzden `tr/…` klasöründe aynı işi gören küçük yönlendirme sayfaları da üretilir (anlık yönlendirme + canonical).
4. Canlıya alınca `https://www.invibeglobal.com/`, `/en/`, `/ru/` ve `/blog/` adreslerinin açıldığını, `sitemap.xml` ile `robots.txt` dosyalarının
   köke geldiğini kontrol edin; sitemap'i Google Search Console'a gönderin (Bing Webmaster Tools'a da gönderilebilir).

## Form
Formda sunucu yoktur: gönderilen bilgi kişinin kendi WhatsApp, Telegram veya e-posta uygulaması üzerinden iletilir
(Telegram'da mesaj panoya kopyalanır, sohbet açılır). Otomatik kayıt (e-posta veya Telegram botu) istenirse
Formspree benzeri bir form servisi eklenebilir.
