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
   `assets/wellax.css` yüklüyorsa, `index.html`'de `data-hero` video herosu,
   `data-hero-products` ürün sahnesi ya da `.wl-row` satırları (`assets/media/akis/`) yoksa,
   aerosol fason sayfasında `data-range` listeleri yoksa, sayfalar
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
  sözlüğündedir (Hadımköy tesisi ve Ataşehir deposu `location` içinde); sitede değişirse orada da
  güncellenir. Search Console / Bing / Yandex doğrulama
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
  Arka plan videoları (hero, `data-inview-video`; adres `<source>` içinde) ve başvuru
  sayfasındaki slider videoları (`<li>` içinde, `data-src` ile) bu kalıpta olmadığı için işlenmez. VideoObject olan videoların
  `src`'sine `?v=` eklenmez (`build.py` süreyi o yoldaki dosyadan okur); bu videolar
  değiştirilince önbelleğin 10 dakikada yenilenmesi beklenir.
- Statik `<details>`/`<summary>` SSS (FAQPage) olarak okunur; SSS dışında `<details>` kullanılmaz.

## Tasarım notları

- Açık tema (müşteri revizyonu, Aralık 2026): beyaz zemin, açık gri bölümler (`wl-sec--alt`),
  yazı ve dolu düğmeler koyu gri (`--ink` #2B2F34). Siyah ve kırmızı kullanılmaz; logonun
  kendi siyahı ürün görseli sayılır. `theme-color` ve
  manifest renkleri `#ffffff`. Değişkenler `assets/site.css` başındaki `:root`'ta. Ana sayfada
  Gyeon referansından gelen üç renk daha var: satırların açık gri zemini `--ground` #EEF0F3,
  aerosol fason satırının sarı bandı `--accent` #F5D117 ve bayilik bölümünün koyu bandı `--dark`
  #23272C. Koyu zemin hero ve bu bant dışında kullanılmaz.
- Ana sayfa yerleşimi (Aralık 2026, sahibi Gyeon'un ana sayfasını örnek gösterdi; sıra bizim):
  hero, tanıtım cümlesi (`.wl-say`), aerosol satırları (sprey, koku, klima), sıvı satırları
  (yıkama, jant, bakım), kendi markanızla üretim (sarı bantta aerosol fason, ardından sıvı fason),
  üretim hattımız (`#tesis`: yürüyen başlık `.wl-run`, dört kart `.wl-tiles`, tesis filmi),
  uygulama videoları, bayilik (`.wl-net`: harita ve araç silueti), iletişim. Her alt grup bir satırdır
  (`.wl-row`): solda başlık, kısa metin, düğme ve arkasında çizgi kelime (`.wl-row__word`); sağda
  sayfa kenarına kadar uzanan görsel (`.wl-row__media`, düğmeyle aynı yere giden ikinci bağlantı,
  `tabindex="-1" aria-hidden="true"`). Ana sayfada ürün kartı yoktur; ürünler görsellerin içindedir.
- Çizgi kelimeler ve yürüyen başlık Archivo'nun geniş kesimidir (genişlik 125, kalınlık 600).
  `index.html`'in `<head>` bölümündeki ikinci yazı tipi bağlantısı yalnız bu kelimelerin harflerini
  indirir (`text=`, 3 KB); kelime değişirse yeni harfler oraya da eklenir. Kelime görselin altına
  girmez: uzun kelimede satıra `--fit` ile küçültme verilir (`Aerosol` için .86).
- Kaydırma hareketi: `[data-drift]` bloğuna `initDrift()` `--p` verir (-1 ekrana girerken, 1
  çıkarken); çizgi kelime, görsel, yürüyen başlık, çizgi dokusu ve araç silueti bununla kayar.
  `[data-open]` satırının görseli ekrana gelince kenardan açılır (`initRise()`; kırpma satırda değil
  `.wl-row__media`'dadır, yoksa gözlemci onu göremez). Hareket azaltmada ikisi de kapalıdır; betik
  yüklenmezse 3,5 saniye sonra her şey görünür (`wl-noreveal`).
- `assets/media/akis/`: satır görselleri (`<ad>.webp` 1600x1380 ve `-900`), tanıtımın çizgi dokusu
  `cizgi.svg`, bayilik bandının silueti `bayi.webp` (saydam zemin üstünde yalnız ışık). Görseller
  ücretsiz lisanslı stok fotoğrafın üstüne Wellax ürün fotoğraflarının kesiği konarak üretildi.
  Unsplash dosya numaraları: koku 1590381105924, yikama 1608506375591, jant 1565689876697, bayi
  1485291571150; Pexels: sprey 34369691, klima 9792967, bakim 14542677. Jant göbeklerindeki araç
  amblemleri, lastik yazıları, etiketli kova, tablo ve tabela silindi. Yeni görselde de amblem,
  plaka, yüz ve yabancı marka bırakılmaz. Çerçeve %8 pay ile kırpılıp kaydığı için ürün
  kenarlardan en az %6 içeride durur. Stok fotoğraf Wellax tesisi gibi gösterilmez: fason
  satırlarında ve üretim hattında yalnız kendi çekimlerimiz vardır.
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
- Ürün sırası `catalogProducts` dizisinin sırasıdır; menü, katalog ve benzer ürünler bunu izler.
  Aerosollerin sırası ve hacimleri müşterinin Aralık 2026 listesidir (Lastik parlatıcı 600,
  Radiant 750, Susuz Motor 600, T-E-X Foam 600, Rapid Wax, Force, WX-40, Fren Balata, Large Area,
  Cherry 500, Biscotto 600, Islambol, Royal Ventura 500 ml; ardından klima bombaları), sorulmadan
  değiştirilmez. Alt grup sırası: bakım spreyleri, ortam kokuları, klima bombaları.
  Ürün eklerken `group` (`aerosol`/`sivi`), `category`,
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
  üç kartlık sıralar (benzer ürünler; `cardGridHTML(items, { rail: true })`)
  telefonda kaydırılan tek sıra olur. Yan yana ürün dizileri (`[data-props]`, fason sayfaları)
  kutuya sığmak için container query kullanır (`--sumw`, `--n`; `initProps()`).
- İletişim: `CONTACT` (`assets/wellax.js`). Aerosol ve sıvı gruplarının her birinde iki e-posta
  (`emails` dizisi; müşterinin yazdığı "denizulaş" adresleri `denizulas` olarak girildi) ve
  üretim tesisi adresi (`plant`) vardır. Aerosol tesisi Hadımköy'dedir; sıvı tesisinin adresi
  henüz gelmedi, boş `plant` satırı hiç göstermez. Ataşehir adresi `CONTACT.depot`'tur, ekranda
  "Wellax depo adresi" yazar ("Merkez ofis" denmez). Fason ve genel konular `fason@` ve
  `info@wellaxtr.com` adreslerine gider. `mailtoOf()` bir ekibin bütün adreslerini aynı taslağa
  yazar; `a[data-mail="aerosol"]` (`sivi`, `fason`, `info`) bağlantılarını `initMails()`
  (`assets/site.js`) doldurur.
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
- Heroda videolu ürün geçişi: sağdaki Wellax ürünü video sahnesiyle birlikte değişir.
  `data-hero-products="15,16,29,2,6"` (`index.html`) ürünleri sahne sırasıyla verir: jant, torpido,
  kaput silme, köpük fırçası, parlak gövde. Kurgu beş eşit sahnedir; `HERO_SCENE` (3,8 sn) ve
  `HERO_FADE` (0,6 sn, `assets/site.js`) videonun kurgusuyla aynı olmalıdır, video değişirse
  birlikte güncellenir. Ürünler videonun saatini izler; video oynamazsa zamanlayıcı sürdürür,
  hareket azaltma ve veri tasarrufunda durur, çubuklar yine çalışır. Görseller
  `assets/media/hero/<ürün adresi>.webp` (saydam, kenarları koyu zemin için temizlenmiş; ürün
  kartlarındaki kesik görseller koyu zeminde açık kenar bırakır). Hacim yazılmaz: iki bidonun
  etiketindeki hacim katalogdakinden farklı.
- Medya `assets/media/`: hero `hero-wide.mp4` (yatay) ve `hero-tall.mp4` (dikey ekran), posterler
  `hero.jpg` ve `hero-tall.jpg` (`<picture>` ekran oranına göre seçer). Bugünkü hero videosu
  Pexels'ten ücretsiz lisanslı, geçici bir araç bakımı kurgusu (19 sn, beş sahne); sahibi kendi
  çekimini gönderince değiştirilecek. Hero arka plan videosu olduğu için `data-wide`/`data-tall`
  adreslerinde `?v=` kullanılır. Tesis filmi `wellax-uretim-filmi.mp4` (31 sn; başlıklar normal
  yazım, kapanış kartı açık renk); aerosol hattı döngüsü `aerosol-hat.mp4` (10 sn: boş kutular,
  dolum karuseli, kapak hattı); uygulama videoları
  (`#uygulama-galerisi`) `hizli-cila`, `susuz-motor`, `motor-temizleme`. Hakkımızda'daki ürün
  ailesi görseli `urun-ailesi-800.webp`, ürünlerin kesik görsellerinden gerçek oranlarıyla
  dizildi. Fabrika fotoğrafları `assets/media/fabrika/*.webp` (her birinin `-800` küçük sürümü
  var). Başvuru sayfası slider'ının kısa klipleri `assets/media/fason/` (`kapak`, `dolum-hatti`:
  800x600, 5 sn, sessiz, posterli; sahibin ham çekimlerinden HDR'den SDR'ye).
- "Üretim hattımız" (ana sayfada `#tesis` içinde dört kart, aerosol fason sayfasında
  `#uretim-hatti`; kartlar oraya gider): müşterinin istediği dört aşama, bu sırayla Ar-Ge laboratuvarı, teneke basım, dolum hattı, paketleme.
  Fotoğraflar ve sessiz kısa klipler `assets/media/uretim/` (`arge`, `teneke`, `dolum`,
  `paketleme`; `-1`/`-2`, fotoğrafların `-480` küçük sürümü var). Ham çekimlerdeki fason marka
  yazıları kare kare silindi; aynı çekimlerden yeni kesit alınırsa yeniden silinmelidir.
- Aerosol fason sayfasındaki beş ürün listesi (`[data-range]`, 96 ürün) müşterinin metnidir;
  sonunda listede olmayan ürünlerin de üretildiği yazar. Telefonda listeler başlığının altına
  katlanır (`initRange()`). `<details>` kullanılmaz: `build.py` onu SSS sayar.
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
- Logo: `assets/brand/` (kalkan `wellax-shield-144.png`, yazı logosu `wellax-wordmark.svg`; bu
  dosyada harflerin çevresinde boşluk yoktur). Menü, çekmece, alt bilgi ve form penceresindeki
  logoyu `logoHTML()` (`assets/wellax.js`) çizer. Menüde "WeLLaX" yazısı müşteri isteğiyle menü
  çubuğunu doldurur: üst ve alt çizgiye 4'er px kalır (`calc(var(--nav-h) - 8px)`: 72 px,
  telefonda 60). Kalkan 48 px, telefonda 40. 390 px'ten dar telefonda yazı düğmelere çarpmamak
  için küçülür; 1300 px'in altında menü aralıkları daralır. Alt bilgide kalkan 44, yazı 18 px.
  Alt bilginin son satırında önce "Yerli Üretim" rozeti, sonra telif yazısı gelir; sağdaki boşluk
  sabit "yukarı çık" düğmesi içindir.
- Değişen CSS/JS dosyasının sayfalardaki `?v=` numarası artırılır (GitHub Pages 10 dakika önbellekler).
