# InvibeGlobal web sitesi

Statik site (HTML + CSS + JS). Sunucu veya veritabanı gerekmez. Üç dil, üç ayrı sayfa:

| Dil | Adres | Dosya |
|---|---|---|
| Türkçe | `/` | `index.html` |
| English | `/en/` | `en/index.html` |
| Русский | `/ru/` | `ru/index.html` |

Her sayfa kendi adresinde, kendi başlığı/açıklaması ve `hreflang` etiketleriyle yayınlanır; arama motorları üç dili de ayrı ayrı görür.
Üst menüde TR · EN · RU bağlantıları telefonda da her zaman görünür. Ziyaretçi dil değiştirirken okuduğu bölümde kalır.
Tarayıcı dili sayfa dilinden farklıysa küçük bir "Bu site … dilinde de mevcut" şeridi çıkar; seçilen dil hatırlanır
(`localStorage`, anahtar `ig_lang`) ve ana sayfa (`/`) o ziyaretçiyi doğrudan seçtiği dile yönlendirir.

## Klasörler
- `index.html`, `en/index.html`, `ru/index.html` – **otomatik üretilir, elle düzenlemeyin** (bir sonraki derlemede ezilir)
- `_src/template.html` – sayfa şablonu; Türkçe metinler burada doğrudan yazılıdır
- `_src/strings.json` – İngilizce (`en`) ve Rusça (`ru`) metinler, görsel açıklamaları (`alt`), başlık/açıklama (`meta`), bildirimler
- `_src/build.py` – üç sayfayı ve `sitemap.xml` dosyasını üretir (yalnızca Python 3, ek paket yok)
- `_src/fonts.css` – gömülü yazı tipi tanımları
- `img/` – fotoğraflar · `logos/` – logo ve referans logoları · `fonts/` – yazı tipleri (siteye gömülü)
- `robots.txt`, `sitemap.xml`, `404.html` – arama motoru ve hata sayfası

## Nasıl güncellenir
1. **Metin:** Türkçe metni `_src/template.html` içinde bulun. Her çevrilebilir öğede `data-k="anahtar"` vardır; aynı anahtarın
   İngilizcesi ve Rusçası `_src/strings.json` içinde `en` ve `ru` altındadır. Üç dili birlikte güncelleyin.
2. **Derleme:** klasörün içinden `python3 _src/build.py` çalıştırın. Eksik çeviri, artakalan etiket veya kullanılmayan anahtar
   varsa uyarı verir ve hata koduyla çıkar.
3. **Önizleme:** `python3 -m http.server 8000` ile açıp `http://localhost:8000/` adresine bakın.
   (Klasör adreslerini çözemeyen bir önizleme ortamı için `python3 _src/build.py --explicit` bağlantıları `…/index.html` yapar.)

Başka işler:
- **Fotoğraf:** `img/` içindeki dosyanın üzerine aynı adla yazın (`hero.jpg`, `hizmet-1.jpg` … `hizmet-6.jpg`,
  `gal-1.jpg` … `gal-10.jpg`, `foto-1.jpg` … `foto-6.jpg`, `grup-1.jpg` … `grup-7.jpg`, `quest.jpg`).
  Paylaşım görseli: `img/og.jpg` (1200×630). Yüklemeden önce ~1600 px genişliğe küçültmeniz yeterlidir.
  Not: `hizmet-3.jpg` (tekne) yapay üretim görünümünde; gerçek bir fotoğrafla değiştirilmesi önerilir.
- **Referans logoları:** `logos/kuchenland.png`, `giper.png`, `michelin.png` (kare, 300×300).
- **İletişim bilgileri:** telefon, e-posta, adres ve sosyal bağlantılar `_src/template.html` içinde (iletişim bölümü, menü, alt bilgi),
  JSON-LD olarak da `_src/build.py` içinde geçer. Birini değiştirirken hepsini birlikte güncelleyin.
- **Alan adı:** canonical, `hreflang`, `og:url` ve JSON-LD adresleri `_src/build.py` içindeki `SITE` değerinden gelir.
- **Bölüm adresleri:** `#services`, `#about`, `#quest`, `#references`, `#contact` (tüm dillerde aynıdır; dil değişince aynı bölümde kalmayı sağlar).

## Yayına alma
1. `_src/` hariç klasörün tüm içeriğini statik barındırmaya (GitHub Pages, Netlify, Cloudflare Pages vb.) kök dizin olarak yükleyin.
   (`_src/` yüklenirse de zararı yoktur; siteyi etkilemez.)
2. Alan adı (DNS) yönlendirmesini, site sahibi tüm erişimi devrettikten sonra yapın.
3. Canlıya alınca `https://www.invibeglobal.com/`, `/en/` ve `/ru/` adreslerinin açıldığını, `sitemap.xml` ve `robots.txt` dosyalarının
   köke geldiğini kontrol edin; sitemap'i Google Search Console'a gönderin.

## Form
Formda sunucu yoktur: gönderilen bilgi kişinin kendi WhatsApp, Telegram veya e-posta uygulaması üzerinden iletilir
(Telegram'da mesaj panoya kopyalanır, sohbet açılır). Otomatik kayıt (e-posta veya Telegram botu) istenirse
Formspree benzeri bir form servisi eklenebilir.
