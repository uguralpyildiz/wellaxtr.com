# Wellax sitesi (wellaxtr.com): çalışma notları

GitHub Pages ile yayınlanan statik site (CNAME: wellaxtr.com, Jekyll varsayılanı; `_` ve `.` ile
başlayan klasörler yayınlanmaz). Sayfalar kökteki `*.html` dosyaları. Ürün verisi, menü, alt bilgi
ve form penceresi `assets/wellax.js` içinden çizilir; sayfa bölümlerinin davranışı `assets/site.js`,
görünüm `assets/site.css`. Sahibi siteyi kendi bilgisayarında düzenleyip güncellemeyi arşiv (RAR)
olarak gönderir ve "hiçbir şeyi bozma" ister.

## Güncelleme arşivi nasıl uygulanır

1. Arşivi boş bir klasöre aç. RAR5 için `unrar` kullan (`unar` bazı görselleri açamıyor).
2. Dosyaları repo köküne kopyala. Arşivdeki `.claude/launch.json` (yerel Windows yolları) repoya girmez.
3. Arşivde olmayan ama repoda kalması gereken dosyalar: `CNAME`, `404.html`, `robots.txt`,
   `sitemap.xml`, `site.webmanifest`, `favicon.ico`, `apple-touch-icon.png`, `assets/icons/`,
   `assets/og/`, `assets/wellax-seo.js`, `_seo/`, `.claude/CLAUDE.md`. Arşivden kaldırılmış eski
   site dosyaları varsa yalnızca onları sil.
   Aralık 2026'daki yeniden tasarım (video hero, fason sayfaları) ve ardından gelen açık tema
   revizyonu doğrudan repoda yapıldı; sahibinin yerel kopyasında yok. Yeni arşivde
   `assets/site.css`, `assets/site.js`, `assets/studio.css`, `assets/media/`, `assets/brand/`,
   `aerosol-fason-uretim.html` ya da `sivi-fason-uretim.html` yoksa, sayfalar yeniden
   `assets/wellax.css` yüklüyorsa, `index.html`'de `data-hero` video herosu yoksa, sayfalar
   koyu temaya dönmüşse ya da `markani-olustur.html`'de etiket stüdyosu (`#studyo`) yeniden
   görünüyorsa üzerine yazmadan önce sor.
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
- Yeni sayfa eklenirse `_seo/build.py`'deki `PAGE_TYPES` (sayfa türü) ve `ORDER` (site haritası
  sırası) listelerine de yazılır. Fason sayfalarının Service verisi `SERVICES` sözlüğündedir.
- `urun.html?id=N` sayfalarının canonical, Open Graph, Product ve BreadcrumbList verisini
  `assets/wellax-seo.js` kurar (`getProduct` ve `CATALOG_FILTERS`'a dayanır; sıvı ürünlerde sayfa
  yolu alt gruba gider); ürün yoksa `noindex`. Bu dosya değişirse `build.py`'deki `?v=` artırılır.
- `404.html` `<base href="/">` kullanır; GitHub Pages onu her eksik adreste 404 koduyla gösterir.
- Favicon seti ve paylaşım görseli (`assets/og/wellax-og.jpg`, 1200x630) eski kalkanlı logodan
  (`assets/brand/wellax-shield.png`) ve sitenin kendi görsellerinden üretildi; logo değişirse
  yeniden üretilmeli. Paylaşım görseli açık temada: solda logo ve normal yazımla "Profesyonel
  araç bakım ürünleri", sağda ürünlerin kesik görselleri. JSON-LD'deki şirket logosu da bu
  kalkan dosyasıdır.
- `<figure>` içinde `src`'li ve `poster`'lı `<video>` (ana sayfada tesis filmi `.wl-film` ve
  uygulama videoları `.wl-app`) VideoObject olarak işlenir: ad `.wx-gal__title`'dan, açıklama
  `aria-label`'dan, süre MP4 dosyasından, yayın tarihi dosyanın repoya girdiği günden okunur.
  Arka plan videoları (hero, `data-inview-video`) ve başvuru sayfasındaki slider videoları
  (`<li>` içinde, `data-src` ile) bu kalıpta olmadığı için işlenmez. VideoObject olan videoların
  `src`'sine `?v=` eklenmez (`build.py` süreyi o yoldaki dosyadan okur); bu videolar
  değiştirilince önbelleğin 10 dakikada yenilenmesi beklenir.
- Statik `<details>`/`<summary>` SSS (FAQPage) olarak okunur; SSS dışında `<details>` kullanılmaz.

## Tasarım notları

- Açık tema (müşteri revizyonu, Aralık 2026): beyaz zemin, açık gri bölümler (`wl-sec--alt`),
  yazı ve dolu düğmeler koyu gri (`--ink` #2B2F34). Siyah ve kırmızı kullanılmaz; logonun
  kendi siyahı ürün görseli sayılır. `theme-color` ve
  manifest renkleri `#ffffff`. Değişkenler `assets/site.css` başındaki `:root`'ta.
- Müşterinin kuralları: köşe yarıçapı her yerde 0 (`*{border-radius:0 !important}`); büyük harf
  (uppercase) yazı yok, her şey normal yazım; italik yok (`em`, `i` düz yazılır); başlık
  üstünde küçük etiket (eyebrow) yok; kategorilerde A/B/C/D gibi harf ya da numara yok; uzun
  çizgi (em dash, en dash) yok, aralıklar kısa çizgiyle yazılır (09:00-18:00); font kalınlığı en
  çok 600; başlıklar en çok iki satır. Sade tut: aynı bilgiyi birden çok bölümde tekrarlama.
  Dekoratif piktogram (araba, bidon, tekne gibi) kullanılmaz; yalnız işlevsel küçük ikonlar
  kalır (ok, arama, menü, oynat, telefon, WhatsApp).
- Yazı tipi Archivo, normal yazım; bütün sayfalar `Archivo:wght@300..700` yükler.
  Sınıf öneki `wl-`; `wx-` önekli sınıflar eski tasarımdan ve eski etiket stüdyosundan kalır.
- Sıralama her yerde: aerosol, sıvı, aerosol fason üretim (`aerosol-fason-uretim.html`), sıvı
  fason üretim (`sivi-fason-uretim.html`); ekranda harf gösterilmez. Menü, alt bilgi, ana sayfa
  ve katalog bu sırayı izler; gruplar `GROUPS`, fason sayfaları `FASON_PAGES`
  (`assets/wellax.js`).
- Ürün sırası `catalogProducts` dizisinin sırasıdır. `HOME_SHOWCASE_IDS` ana sayfa raylarının,
  `MEGA_FEATURED_IDS` menünün başına gelir. Ürün eklerken `group` (`aerosol`/`sivi`), `category`,
  sıvıda `sub` (`yikama`/`jant`/`bakim`) ve `volume` doldurulur; görsel `assets/products/`,
  kesik hali ve maskesi `assets/products/cut/` ile `cut/sm/` içinde.
- Ürün boyu: `SIZE_TRUE_SCALE = true` iken ürün kartlarında (`.wl-pcard`) ürünler hacimlerine
  göre gerçek oranda durur (`HEIGHT_MM`; `sizeScale()` aynı gruptaki en uzun ürüne göre; hacmi
  girilmemiş aerosollerde kategori varsayılanı `DEFAULT_ML`). Menü, ürün sayfası ve fason
  sayfalarında hepsi aynı boydadır (`figStyle(item, uniform)`). Müşteri kartlarda da "hepsi aynı
  boyda" isterse `false` yapılır. Küçük ambalajlar (`sizeScale() < TRIO_BELOW`, bugün 150 ml
  klima bombaları) kartlarda üçlü durur: önde bir kutu, arkada biraz yukarıda iki kutu, her biri
  gerçek boyunda (`isTrio()`, `trioFigHTML()`; tek kutu istenirse `TRIO_BELOW = 0`). Katalog
  ızgarası masaüstü ve tablette 3, telefonda 2 sütun;
  üç kartlık sıralar (ana sayfa vitrini, benzer ürünler; `cardGridHTML(items, { rail: true })`)
  telefonda kaydırılan tek sıra olur. Yan yana ürün dizileri (`[data-props]`, fason sayfaları)
  kutuya sığmak için container query kullanır (`--sumw`, `--n`; `initProps()`).
- İletişim: `CONTACT` (`assets/wellax.js`) aerosol ve sıvı grupları için ayrı e-posta, üretim
  tesisi ve depo adresi tutar; boş adres "Adres bilgisi eklenecek" yazar. Şirket e-postalarının
  kişisel adreslere yönlendirilmesi alan adı sağlayıcısında yapılır. `a[data-mail="aerosol"]`
  (`sivi`, `fason`, `info`) bağlantılarını `initMails()` (`assets/site.js`) doldurur.
- Formların sunucusu yok: `REQUEST_TOPICS`'teki konunun adresine e-posta taslağı (mailto) açar ya
  da WhatsApp'a yazar. `iletisim.html?konu=` konuyu seçer (`TOPIC_ALIAS`, `assets/site.js`).
- "Şu an açığız/kapalıyız" göstergesi (`[data-wx-status]`) İstanbul saatine göre `WORK`
  (`assets/site.js`) ile hesaplanır. Çalışma saati değişirse orada, `CONTACT.hours`'ta ve
  `ORGANIZATION`'da güncellenir. Denemek için adrese `?now=2026-12-28T10:30` eklenir.
- Sayfa genişliği `--wrap` 1680 px (Aralık 2026'da müşteri daha geniş istedi; önce 1320),
  kenar boşluğu `--gut`; menü yüksekliği `--nav-h` 80 px, telefonda 68. Büyük görsellerin
  `sizes` değeri bu genişliğe göre yazılır. Geniş ekranda tesis filmi (`.wl-film`) ekran
  yüksekliğine sığsın diye `max-height` alır ve üstten kırpılır (`object-position` alta
  hizalı; film başlıkları karenin altında, kapanış kartındaki kalkan üstten %26'da başlar,
  kırpma en çok yaklaşık %21); ürün sayfasındaki kare sahne de ekran yüksekliğiyle sınırlıdır.
- Ana sayfa herosu ekranı kaplar; menü hero üstündeyken şeffaftır (`.wl-nav.is-over`,
  `initNav()`), aşağı inince beyaz zemine geçer ve kaydırırken hiç gizlenmez.
- Medya `assets/media/`: hero `hero-wide.mp4` (yatay) ve `hero-tall.mp4` (dikey ekran), posterler
  `hero.jpg` ve `hero-tall.jpg` (`<picture>` ekran oranına göre seçer). Bugünkü hero videosu
  Pexels'ten ücretsiz lisanslı, geçici bir araç yıkama kurgusu; sahibi kendi çekimini
  gönderince değiştirilecek. Hero arka plan videosu olduğu için `data-wide`/`data-tall`
  adreslerinde `?v=` kullanılır. Tesis filmi `wellax-uretim-filmi.mp4` (31 sn; başlıklar normal
  yazım, kapanış kartı açık renk); aerosol hattı döngüsü `aerosol-hat.mp4`; uygulama videoları
  (`#uygulama-galerisi`) `hizli-cila`, `susuz-motor`, `motor-temizleme`. Hakkımızda'daki ürün
  ailesi görseli `urun-ailesi-800.webp`, ürünlerin kesik görsellerinden gerçek oranlarıyla
  dizildi. Fabrika fotoğrafları `assets/media/fabrika/*.webp` (her birinin `-800` küçük sürümü
  var). Başvuru sayfası slider'ının kısa klipleri `assets/media/fason/` (`kapak`, `dolum-hatti`:
  800x600, 5 sn, sessiz, posterli; sahibin ham çekimlerinden HDR'den SDR'ye).
- Sitede yalnız Wellax ürünleri ve Wellax tesisi görünür: fason müşterilerin markaları, başka
  markaların etiketleri, araç plakaları ve doğrulanmamış iddialar fotoğrafta, videoda ya da
  metinde yer almaz. Sahibin ham çekimlerinin çoğunda fason markalar görünür; yeni fotoğraf ya da
  video eklemeden önce kare kare bakılır. Aralık 2026 denetiminde fabrika fotoğraflarındaki
  yabancı etiketler rötuşlandı, fason markalı fotoğraf ve klipler (showroom, `hat-uzun`,
  `paletleme`, fason `dolum`/`valf`/`paketleme` klipleri) kaldırıldı, film yalnız temiz
  çekimlerle yeniden kurgulandı, uygulama videolarındaki plakalar bulanıklaştırıldı (öndeki
  Wellax kutusu net bırakıldı). Sahibin doğruladığı iddialar: 1975'ten beri sektörde (Aralık
  2026'da "20 yıl" yerine istendi; sitede "20 yıl" yazılmaz) ve %100 yerli üretim. Tesisin
  kendisinin 1975'ten beri var olduğu doğrulanmadı: "kendi tesisimizde" ile 1975 aynı cümlede
  kullanılmaz. Rakam kutusundaki 1975 sayma animasyonu (`data-count-up`) almaz. Ham
  fotoğraflardaki CF 589 pro bir kutu üretim makinesidir, dolum makinesi diye adlandırılmaz.
  Hero ve arka plan videoları yalnız ekrandayken oynar; uygulama videoları fareyle üzerine
  gelince sessiz önizlenir, oynat düğmesiyle sesli oynar; aynı anda tek video oynar. Hareket
  azaltma ya da veri tasarrufu açıksa kendiliğinden oynama yok, poster kalır.
- Fason üretim başvurusu (`markani-olustur.html`, adres eskisi gibi): etiket stüdyosu müşteri
  isteğiyle kaldırıldı. Solda tesisten fotoğraf ve kliplerle kendiliğinden dönen beş slaytlık
  slider (kapak üretimi ve aerosol dolum hattı klip, laboratuvar, karışım tankları ve depo
  fotoğraf; `.wl-slider` site.css, `initSlider()` site.js; masaüstünde form doldurulurken yanında kalır),
  sağda beş adımlı form (`wellax-brand.js`; ambalaj kartlarındaki etiketsiz çizimler
  `wellax-pack.js`, `env: 'light'`). `site.css`'ten sonra yalnız bu sayfa için `studio.css`
  yüklenir. Form öğelerinin kimlikleri (`id`) betiklere bağlıdır, değiştirilmez. Slider ekranda
  değilken ve sekme gizliyken bekler, durdur düğmesiyle durur; hareket azaltma ya da veri
  tasarrufunda kendiliğinden geçmez. Menü, çekmece ve ana sayfada adı "Fason üretim
  başvurusu", alt bilgide "Başvuru formu". `wellax.css`, `wellax-brand.css`, `wellax-motion.js`
  (GSAP) ve `wellax-pages.css/js` hiçbir sayfada yüklenmiyor; eski arşivler için repoda duruyor.
- Hareket azaltma açıkken `site.css` geçişleri `transition: none` ile kapatır. `.01ms` süre
  kullanılmaz: o zaman tüm özelliklere geçiş açılır ve ölçüm yapan betikler (`wellax-pack.js`)
  eski değeri okur.
- Logo: `assets/brand/` (kalkan `wellax-shield-144.png`, yazı logosu
  `wellax-script-letters.svg`). Menü, çekmece, alt bilgi ve form penceresindeki logoyu
  `logoHTML()` (`assets/wellax.js`) çizer. Menüdeki logo müşteri isteğiyle Gyeon'daki boyutta
  (yaklaşık 151x48): kalkan 48 px, yazı 35 px, telefonda 40/29; alt bilgide 44/24. Alt
  bilginin son satırında önce "Yerli Üretim" rozeti, sonra telif yazısı gelir; sağdaki boşluk
  sabit "yukarı çık" düğmesi içindir.
- Değişen CSS/JS dosyasının sayfalardaki `?v=` numarası artırılır (GitHub Pages 10 dakika önbellekler).
