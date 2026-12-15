# Wellax sitesi (wellaxtr.com): çalışma notları

GitHub Pages ile yayınlanan statik site (CNAME: wellaxtr.com, Jekyll varsayılanı; `_` ve `.` ile
başlayan klasörler yayınlanmaz). Sayfalar kökteki `*.html` dosyaları; menü, alt bilgi ve ürün
kataloğu `assets/wellax.js` içinden çizilir. Sahibi siteyi kendi bilgisayarında düzenleyip
güncellemeyi arşiv (RAR) olarak gönderir ve "hiçbir şeyi bozma" ister.

## Güncelleme arşivi nasıl uygulanır

1. Arşivi boş bir klasöre aç. RAR5 için `unrar` kullan (`unar` bazı görselleri açamıyor).
2. Dosyaları repo köküne kopyala. Arşivdeki `.claude/launch.json` (yerel Windows yolları) repoya girmez.
3. Arşivde olmayan ama repoda kalması gereken dosyalar: `CNAME`, `404.html`, `robots.txt`,
   `sitemap.xml`, `site.webmanifest`, `favicon.ico`, `apple-touch-icon.png`, `assets/icons/`,
   `assets/og/`, `assets/wellax-seo.js`, `_seo/`, `.claude/CLAUDE.md`. Arşivden kaldırılmış eski
   site dosyaları varsa yalnızca onları sil.
   Müşteri revizyonu (Aralık 2026: koyu tema, eski kalkanlı logo, uygulama galerisi) doğrudan
   repoda yapıldı; sahibinin yerel kopyasında yok. Yeni arşivde `assets/brand/`, `assets/media/`
   yoksa ya da `assets/wellax.css` yeniden kırmızı/açık temaya dönüyorsa üzerine yazmadan önce sor.
4. `python3 _seo/build.py` çalıştır: SEO bloklarını (canonical, Open Graph, JSON-LD, ikonlar)
   yeniden yazar; `sitemap.xml`, `robots.txt`, `site.webmanifest` dosyalarını günceller. Yeni
   sayfaları, SSS'leri ve ürünleri kendisi bulur. İkinci çalıştırma hiçbir dosyayı değiştirmemeli.
5. Sayfa gövdelerine (`</head>` sonrası) SEO için dokunulmaz; `git diff` ile yalnızca beklenen
   değişiklikleri doğrula.

## SEO kuralları

- `<head>` içindeki `<!-- SEO:START … -->` / `<!-- SEO:END -->` bloğu elle düzenlenmez:
  `_seo/build.py` değiştirilip yeniden çalıştırılır.
- Şirket bilgisi (adres, telefon, çalışma saatleri) `_seo/build.py` içindeki `ORGANIZATION`
  sözlüğündedir; sitede değişirse orada da güncellenir. Search Console / Bing / Yandex doğrulama
  kodları `VERIFY` sözlüğüne yazılır.
- `urun.html?id=N` sayfalarının canonical, Open Graph, Product ve BreadcrumbList verisini
  `assets/wellax-seo.js` kurar (`getProduct` ve `CATALOG_FILTERS`'a dayanır); ürün yoksa `noindex`.
- `404.html` `<base href="/">` kullanır; GitHub Pages onu her eksik adreste 404 koduyla gösterir.
- Favicon seti ve paylaşım görseli (`assets/og/wellax-og.jpg`, 1200x630) eski kalkanlı logodan
  (`assets/brand/wellax-shield.png`) ve sitenin kendi görsellerinden üretildi; logo değişirse
  yeniden üretilmeli. JSON-LD'deki şirket logosu da bu kalkan dosyasıdır.
- Ana sayfadaki galeri videoları (`<figure>` içinde `poster`'lı `<video>`) `_seo/build.py`
  tarafından VideoObject olarak işlenir: ad `.wx-gal__title`'dan, açıklama `aria-label`'dan, süre
  MP4 dosyasından, yayın tarihi dosyanın repoya girdiği günden okunur.

## Tasarım notları

- Tema koyu: siyah, beyaz, gümüş (logonun renkleri); kırmızı yok. Renkler `assets/wellax.css`
  başındaki `:root` değişkenlerindedir; `--red` değişkeni artık yok.
- Logo: `assets/brand/` (kalkan PNG, yazı logosu SVG ve maskeler için yalnız harfleri içeren SVG).
  Menü, çekmece, alt bilgi ve form penceresindeki logoyu `logoHTML()` (`assets/wellax.js`) çizer.
- Düğmeler düzdür (`--skew: 0deg`, köşe `--r-btn: 8px`); şeritler ve tarama desenleri `--slant`
  ile eğik kalır.
