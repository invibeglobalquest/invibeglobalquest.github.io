# InvibeGlobal web sitesi

Tek sayfalık, statik site (HTML + CSS + JS). Sunucu, veritabanı veya derleme adımı gerekmez.
Diller: TR / EN / RU (tarayıcı diline göre otomatik; `?lang=ru` ile zorlanabilir).

## Klasörler
- `index.html` – tüm sayfa (metinler, stiller, kod)
- `img/` – fotoğraflar · `logos/` – logo ve referans logoları · `fonts/` – yazı tipleri (siteye gömülü)
- `robots.txt`, `sitemap.xml`, `404.html` – arama motoru ve hata sayfası

## Nasıl güncellenir
- **Metin:** Türkçe metinler `index.html` içinde doğrudan yazılıdır. EN ve RU çevirileri dosyanın en altındaki
  `EN` ve `RU` bloklarında, aynı `data-k` anahtarıyla durur. Bir metni değiştirirken üç dili de güncelleyin.
- **Fotoğraf:** `img/` içindeki dosyanın üzerine aynı adla yazın (örn. `hero.jpg`, `hizmet-1.jpg` … `hizmet-6.jpg`,
  `gal-1.jpg` … `gal-10.jpg`, `foto-1.jpg` … `foto-6.jpg`, `grup-1.jpg` … `grup-7.jpg`, `quest.jpg`).
  Paylaşım görseli: `img/og.jpg` (1200×630). Fotoğrafları yüklemeden önce ~1600 px genişliğe küçültmeniz yeterlidir.
- **Referans logoları:** `logos/kuchenland.png`, `giper.png`, `michelin.png` (kare, 300×300).
- **İletişim bilgileri:** adres, telefon, e-posta ve sosyal linkler birden fazla yerde geçer (iletişim bölümü, alt bilgi,
  `<head>` içindeki JSON-LD). Birini değiştirirken hepsini birlikte güncelleyin.

## Yayına alma
1. Klasörün içeriğini herhangi bir statik barındırmaya (GitHub Pages, Netlify, Cloudflare Pages vb.) kök dizin olarak yükleyin.
2. Alan adı (DNS) yönlendirmesini, site sahibi tüm erişimi devrettikten sonra yapın.
3. Canlıya alınca `index.html` içindeki `https://www.invibeglobal.com/` adreslerinin (canonical, og:image, JSON-LD) doğru olduğunu kontrol edin.

## Form
Formda sunucu yoktur: gönderilen bilgi kişinin kendi WhatsApp, Telegram veya e-posta uygulaması üzerinden iletilir.
Otomatik kayıt (e-posta veya Telegram botu) istenirse Formspree benzeri bir form servisi eklenebilir.
