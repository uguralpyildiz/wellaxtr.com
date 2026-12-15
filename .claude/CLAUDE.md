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
   Müşteri revizyonları (Aralık 2026: koyu tema, eski kalkanlı logo; ana sayfada heronun hemen
   altında uygulama galerisi, onun altında sıvı/aerosol ürün rafları) doğrudan repoda yapıldı;
   sahibinin yerel kopyasında yok. Yeni arşivde `assets/brand/`, `assets/media/` yoksa,
   `assets/wellax.css` yeniden kırmızı/açık temaya dönüyorsa ya da `index.html`'de `wx-shelves`
   bölümü (yerine eski filtreli katalog ızgarası geldiyse) veya `data-gal-grid` galerisi yoksa
   üzerine yazmadan önce sor.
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
- Ana sayfa ürün rafları (`#urunler`, `.wx-shelves`): sıvı ve aerosol iki ayrı rafta. Kartları
  `initShelves()` (`assets/wellax.js`) çizer; ürünler `catalogProducts`'taki `group` alanına göre
  ayrılır, `HOME_SHOWCASE_IDS` her rafın başına gelir. Aerosol rafının alt sekmeleri
  `CATALOG_FILTERS`'taki `sprey`, `klima`, `koku` anahtarlarıdır. Plakadaki dalga/kabarcık (sıvı) ve
  sprey (aerosol) efektleri yalnız raf ekrandayken oynar; hareket azaltmada durağandır. Raftaki
  arama ve "Tümünü gör" düğmeleri `urunler.html`'e gider (`?q=`, `?cat=`); eski `index.html?product=N`
  adresleri `urun.html?id=N`'ye yönlenir.
- Uygulama galerisi (`#uygulama-galerisi`, `[data-gal-grid]`) heronun hemen altında, kaydırma yok:
  masaüstünde (1080 px ve üstü) hepsi yan yana tek sırada, soldan başlar; yatay video
  (`wx-gal__item--wide`) iki kart genişliğinde, dikeyler 9:16. Daha dar ekranda yatay video üstte
  tam genişlikte; telefonda fotoğraf (`wx-gal__item--photo`) da tam genişlikte. Video kartın
  üzerine fareyle gelince sessiz oynar, çıkınca durur; dokunmatikte ve klavyede oynat düğmesiyle
  (`initGallery()`, `assets/wellax.js`). Aynı anda tek video oynar; hareket azaltma ya da veri
  tasarrufu açıksa üzerine gelmek oynatmaz.
