# 1001 Direğin Laneti — ortak kurallar

Sultanahmet quest sitesi: derleme yok, düz HTML/CSS/JS + `data.json`, GitHub Pages (`main` = canlı).
Ayrıntıların kaynağı `README.md`; bir davranışı değiştirmeden önce ilgili bölümünü oku.

Organizatörle Türkçe konuş. Site metinleri Rusça ve Türkçe.

## Dokunulmazlar
- **Canlı veritabanı:** `data.json` gerçek Firebase'e bağlıdır. Deneme ve testlerde asla bağlanma; aşağıdaki "Test" yöntemini kullan.
- **Depo herkese açık:** lider kodu, PIN, deneme giriş kodu ya da Çantacı cevabının yeri hiçbir dosyaya ve commit'e yazılmaz.
- **Konumlar ve rota sırası** organizatör onayı olmadan değişmez.
- **Cevaplar** (`materyal.json`) oyuncu ekranında ve lider/oyuncu kartlarında görünmez.
- **`deneme/`** üretim çıktısıdır, elle düzenlenmez.
- `main`'e yalnız organizatör isteyince gönderilir.

## Sürüm
`.js`, `.css` ya da `.html` değişirse: `common.js` → `UYGULAMA_SURUM`, HTML'lerdeki `?v=` ve `sw.js` → `SURUM` artırılır.
Yalnız `data.json` değişirse gerekmez.

## Test
Depoda test paketi yok. Siteyi scratchpad'e kopyala; kopyadaki `data.json → etkinlik` içinde
`kapali: false`, `senkron_url: ""`, `guvenli: false`, `firebase_api_key: ""` yap. Kopyayı yerel statik sunucuda aç,
Playwright'ta yerel adres dışındaki bütün istekleri engelle. Telefon boyutunda (360 px ve 320 px), RU ve TR dene.

## Ekip (`.claude/agents/`)
| Üye | Ne zaman |
|---|---|
| `planlamaci` | Birden çok dosyaya dokunan iş başlamadan |
| `testci` | Kod ya da `data.json` değişince |
| `tasarimci` | Görünüm ya da baskı kartı değişince |
| `editor` | RU/TR metin değişince |
| `oyun-denetcisi` | Oyun içeriği, rota, süre ya da cevaplarla ilgili değişiklikte; yayından önce |

Küçük işte bütün ekibi çağırma; yalnız ilgili üyeyi kullan. Organizatör "ekip" derse ilgili üyeleri çalıştır.
