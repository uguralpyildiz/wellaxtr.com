/* =====================================================================
   WELLAX v3: ortak veri, site kabuğu (menü, alt bilgi, form penceresi),
   katalog kartları ve ürün poster sayfası.
   Fiyat bilgisi hiçbir yerde yoktur: veride, kartlarda, ürün sayfasında ve menüde.
   ===================================================================== */

const PRODUCT_IMG_DIR = 'assets/products/';
// Görseller yeniden üretildiğinde artırın; tarayıcı yeni dosyaları çeker
const PRODUCT_IMG_VERSION = '3';
const PHONE_HREF = 'tel:+905324536023';
const PHONE_LABEL = '0532 453 60 23';

// The logo lockup: the shield emblem beside the script wordmark (assets/brand/). The font size of
// .wx-logo sets the shield's height; alt text sits on the wordmark only.
function logoHTML(alt = 'Wellax', lazy = false) {
    const load = lazy ? ' loading="lazy"' : '';
    return `<span class="wx-logo"><img class="wx-logo__shield" src="assets/brand/wellax-shield-144.png" alt="" width="125" height="144"${load}>`
        + `<img class="wx-logo__script" src="assets/brand/wellax-script.svg" alt="${alt}" width="186" height="67"${load}></span>`;
}

/*
 * group    → ambalaj grubu: 'sivi' (bidon) | 'aerosol' (sprey kutu)
 * category → katalog sekmesi: 'sivi' | 'sprey' | 'klima' | 'koku'
 * short    → poster sayfasındaki dev başlık
 * specs    → kartta gösterilen iki teknik bilgi: [etiket, değer]
 * images   → assets/products/cut altındaki dekupe görseller (ilki kapak). Boşsa "Görsel yok" yazar.
 */
const catalogProducts = [
    // ---------------- Aerosol grubu: araç bakım spreyleri ----------------
    {
        id: 15, group: 'aerosol', category: 'sprey', short: 'Tyre Shine',
        type: 'Lastik parlatıcı',
        name: 'Wellax Lastik Parlatıcı',
        packName: 'E-X-T Tyre Shine, SiO₂ Coating',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Teknoloji', 'SiO₂']],
        summary: 'SiO₂ katkılı parlaklık; hızlı kurur, yağlı iz bırakmaz, çatlama ve solmaya karşı korur.',
        features: ['Lastiğe ultra parlak, yenilenmiş görünüm', 'Hızlı kurur, yağlı iz bırakmaz', 'Çatlama ve solmaya karşı uzun süreli koruma', 'SiO₂ katkılı, hidrofobik formül'],
        images: ['wx-lastik-parlatici.jpg']
    },
    {
        id: 16, group: 'aerosol', category: 'sprey', short: 'Radiant',
        type: 'Torpido parlatıcı',
        name: 'Wellax Radiant Torpido Parlatıcı',
        packName: 'Radiant Super Shine & VRP',
        volume: '', dilution: '',
        badges: ['%20 extra'],
        specs: [['Form', 'Aerosol'], ['Etki', 'Antistatik']],
        summary: 'Torpido, kapı içi ve plastiklerde parlaklık; antistatik etkiyle tozu geciktirir.',
        features: ['Torpido, kapı içi ve plastik yüzeyler için', 'Antistatik etki, tozlanmayı geciktirir', 'Vinil, kauçuk ve plastikle uyumlu, SiO₂ teknolojili', '%20 ekstra ürün'],
        images: ['wx-radiant-torpido.jpg']
    },
    {
        id: 17, group: 'aerosol', category: 'sprey', short: 'Susuz Motor',
        type: 'Motor temizleyici',
        name: 'Wellax Susuz Motor Temizleyici',
        packName: 'Engine Cleaner, Waterless',
        volume: '600 ml', dilution: '',
        badges: ['%20 extra'],
        specs: [['Hacim', '600 ml'], ['Kullanım', 'Susuz']],
        summary: 'Su kullanmadan motor temizliği; elektrik aksamına güvenli, hızlı kurur.',
        features: ['Su gerektirmeyen motor temizliği', 'Elektrik aksamına güvenli', 'Hızlı kurur', '%20 ekstra ürün'],
        images: ['wx-susuz-motor.jpg']
    },
    {
        id: 18, group: 'aerosol', category: 'sprey', short: 'Fren Balata',
        type: 'Fren temizleyici',
        name: 'Wellax Fren Balata Temizleyici',
        packName: 'Brake Cleaner, Fren Balata Temizleme Spreyi',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Uygulama', 'Sökmeden']],
        summary: 'Balata, disk ve kampanada iz bırakmadan temizler; parça sökmeden uygulanır.',
        features: ['Balata, disk ve kampana için', 'İz bırakmaz', 'Parça sökmeden uygulanır'],
        images: ['wx-fren-balata.jpg']
    },
    {
        id: 19, group: 'aerosol', category: 'sprey', short: 'T-E-X Foam',
        type: 'Döşeme köpüğü',
        name: 'Wellax Temizleme Köpüğü',
        packName: 'T-E-X Cleaning Foam, Active Foam',
        volume: '', dilution: '',
        specs: [['Form', 'Aktif köpük'], ['Yüzey', 'Kumaş, vinil']],
        summary: 'Kumaş döşeme, tavan, koltuk, halı, plastik ve vinilde leke ve kokuyu giderir.',
        features: ['Kumaş döşeme, tavan, koltuk ve halı için', 'Plastik ve vinil yüzeylerde de kullanılır', 'Leke ve kötü kokuyu giderir'],
        images: ['wx-tex-cleaning-foam.jpg']
    },
    {
        id: 29, group: 'aerosol', category: 'sprey', short: 'Rapid Wax',
        type: 'Sprey cila',
        name: 'Wellax Rapid Wax SiO₂ Sprey Cila',
        packName: 'Rapid Wax, SiO₂ Coating',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Teknoloji', 'SiO₂']],
        summary: 'SiO₂ katkılı sprey cila; ekstra parlaklık, uzun süreli koruma ve su iticilik.',
        features: ['Ekstra parlaklık', 'Uzun süreli koruma', 'Hidrofobik, su itici yüzey', 'SiO₂ kaplama teknolojisi'],
        images: ['wx-rapid-wax-sprey.jpg']
    },
    {
        id: 30, group: 'aerosol', category: 'sprey', short: 'Force',
        type: 'Yapışkan sökücü',
        name: 'Wellax Force Yapışkan Sökücü',
        packName: 'Force Adhesive Remover',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Formül', 'Ekstra güçlü']],
        summary: 'Ekstra güçlü formülüyle yapışkan kalıntılarını çözer, yüzeyi kolayca temizler.',
        features: ['Ekstra güçlü formül', 'Yapışkan kalıntılarını çözer', 'Kolay temizlik'],
        images: ['wx-force-adhesive-remover.jpg']
    },
    {
        id: 31, group: 'aerosol', category: 'sprey', short: 'WX-40',
        type: 'Yağlayıcı',
        name: 'Wellax WX-40 Çok Amaçlı Yağlayıcı',
        packName: 'WX-40 Multi-Purpose Lubricant',
        volume: '500 ml', dilution: '',
        badges: ['%20 extra'],
        specs: [['Hacim', '500 ml'], ['Kullanım', 'Çok amaçlı']],
        summary: 'Gıcırtıyı keser, nemi uzaklaştırır; paslı parçaları ve sıkışan mekanizmaları çözer.',
        features: ['Gıcırtıları keser', 'Nemi uzaklaştırır', 'Temizler ve korur', 'Paslı parçaları gevşetir', 'Sıkışan mekanizmaları serbest bırakır'],
        images: ['wx-40.jpg']
    },

    // ---------------- Aerosol grubu: klima bombaları ----------------
    {
        id: 11, group: 'aerosol', category: 'klima', short: 'Strong Desire',
        type: 'Klima bombası',
        name: 'Wellax Strong Desire Klima Bombası',
        packName: 'Ortam Tazeleme Spreyi, Strong Desire',
        volume: '150 ml', dilution: '',
        specs: [['Hacim', '150 ml'], ['Kullanım', 'Klima ve kabin']],
        summary: 'Güçlü formülüyle kabindeki kötü kokuyu hemen giderir.',
        features: ['Güçlü formül', 'Kötü kokuyu hemen giderir', 'Klima ve kabin için 150 ml'],
        images: ['wx-strong-desire.jpg']
    },
    {
        id: 13, group: 'aerosol', category: 'klima', short: 'Ocean Impact',
        type: 'Klima bombası',
        name: 'Wellax Okyanus Ferahlığı Klima Bombası',
        packName: 'Ocean Impact, Ortam Tazeleme Spreyi',
        volume: '150 ml', dilution: '',
        specs: [['Hacim', '150 ml'], ['Kullanım', 'Klima ve kabin']],
        summary: 'Okyanus temalı koku; kabinde uzun süren ferahlık sağlar.',
        features: ['Okyanus temalı ferah koku', 'Uzun süren ferahlık', 'Klima ve kabin için 150 ml'],
        images: ['wx-ocean-impact.jpg']
    },
    {
        id: 14, group: 'aerosol', category: 'klima', short: 'Casino Royale',
        type: 'Klima bombası',
        name: 'Wellax Casino Royale Klima Bombası',
        packName: 'Casino Royale',
        volume: '', dilution: '',
        badges: ['Yeni'],
        specs: [['Form', 'Aerosol'], ['Kullanım', 'Klima ve kabin']],
        summary: 'Farklı bir koku arayanlar için Wellax koku serisinin yeni ürünü.',
        features: ['Wellax koku serisinin yeni ürünü', 'Farklı bir koku arayanlar için', 'Klima ve kabin için'],
        images: ['wx-casino-royale.jpg']
    },
    {
        id: 23, group: 'aerosol', category: 'klima', short: 'Royal Ventura',
        type: 'Klima bombası',
        name: 'Wellax Royal Ventura Klima Bombası',
        packName: 'Royal Ventura, Ambient Fragrance',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Kullanım', 'Klima ve kabin']],
        summary: 'Royal Ventura kokulu ortam tazeleme spreyi; klima ve kabin için.',
        features: ['Royal Ventura koku profili', 'Ortam tazeleme spreyi', 'Klima ve kabin için'],
        images: ['wx-royal-ventura-150.jpg']
    },
    {
        id: 24, group: 'aerosol', category: 'klima', short: 'Black Diamond',
        type: 'Klima bombası',
        name: 'Wellax Black Diamond Klima Bombası',
        packName: 'Black Diamond, Ambient Fragrance',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Kullanım', 'Klima ve kabin']],
        summary: 'Black Diamond kokulu ortam tazeleme spreyi; klima ve kabin için.',
        features: ['Black Diamond koku profili', 'Ortam tazeleme spreyi', 'Klima ve kabin için'],
        images: ['wx-black-diamond.jpg']
    },

    // ---------------- Ortam ve geniş alan kokuları ----------------
    {
        id: 27, group: 'aerosol', category: 'koku', short: 'Large Area',
        type: 'Geniş alan kokusu',
        name: 'Wellax Geniş Alan Koku Giderici',
        packName: 'Large Area Odour Eliminator',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Alan', 'Geniş alan']],
        summary: 'Showroom, servis, ofis ve otopark gibi geniş alanlarda kötü kokuya karşı.',
        features: ['Kötü kokulara karşı etkili', 'Showroom, servis, ofis ve otopark gibi geniş alanlar için'],
        images: ['wx-large-area-odour.jpg']
    },
    {
        id: 28, group: 'aerosol', category: 'koku', short: 'Cherry',
        type: 'Geniş alan kokusu',
        name: 'Wellax Cherry Geniş Alan Koku Giderici',
        packName: 'Cherry, Large Area Odour Eliminator',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Koku', 'Kiraz']],
        summary: 'Kiraz kokulu geniş alan koku giderici; showroom, servis ve ofisler için.',
        features: ['Kiraz (cherry) kokusu', 'Geniş alanlarda kötü kokuya karşı', 'Showroom, servis, ofis ve otopark için'],
        images: ['wx-cherry-large-area.jpg']
    },
    {
        id: 33, group: 'aerosol', category: 'koku', short: 'Biscotto',
        type: 'Geniş alan koku giderici',
        name: 'Wellax Biscotto Geniş Alan Koku Giderici',
        packName: 'Biscotto, Large Area Odour Eliminator',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Koku', 'Biscotto']],
        summary: 'Bisküvi (biscotto) kokulu geniş alan koku giderici; kötü kokulara karşı geniş alanları ferahlatır.',
        features: ['Biscotto (bisküvi) kokusu', 'Geniş alanlarda kötü kokuya karşı', 'Showroom, servis, ofis ve otopark için'],
        images: ['wx-biscotto.jpg']
    },
    {
        id: 25, group: 'aerosol', category: 'koku', short: 'Islambol',
        type: 'Ortam parfümü',
        name: 'Wellax Islambol Ortam Parfümü',
        packName: 'Islambol, Ambient Fragrance',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Ambalaj', 'Özel tasarım']],
        summary: 'Kubbe ve tuğra motifli, İstanbul temalı özel ambalajda ortam parfümü.',
        features: ['Ortam parfümü (ambient fragrance)', 'Kubbe ve tuğra motifli özel tasarım ambalaj'],
        images: ['wx-islambol.jpg']
    },
    {
        id: 26, group: 'aerosol', category: 'koku', short: 'Royal Ventura',
        type: 'Ortam parfümü',
        name: 'Wellax Royal Ventura Ortam Parfümü',
        packName: 'Royal Ventura, Ambient Fragrance',
        volume: '', dilution: '',
        specs: [['Form', 'Aerosol'], ['Ambalaj', 'Özel seri']],
        summary: 'Melek figürlü özel seri ambalajda Royal Ventura ortam parfümü.',
        features: ['Ortam parfümü (ambient fragrance)', 'Royal Ventura koku profili', 'Melek figürlü özel seri ambalaj'],
        images: ['wx-royal-ventura.jpg']
    },
    // ---------------- Sıvı grubu: yıkama, cila, jant ve iç temizlik ----------------
    {
        id: 1, group: 'sivi', category: 'sivi', sub: 'yikama', short: 'Ecogreen',
        type: 'Yıkama köpüğü',
        name: 'Wx Eco Green Cilalı Araç Yıkama Köpüğü',
        packName: 'Ecogreen Shampoo',
        volume: '23 L', dilution: '1:60',
        specs: [['Hacim', '23 L'], ['Seyreltme', '1:60']],
        summary: 'Alkali bazlı konsantre köpük; dış yüzeyi fırça ve sünger kullanmadan temizler.',
        features: ['Alkali bazlı konsantre formül', 'Fırça ve sünger gerektirmeyen dış yüzey yıkama', '1:60 oranında seyreltilerek kullanılır'],
        usage: '1:60 oranında sulandırılır; aracın tamamına uygulandıktan 1 dakika sonra basınçlı temiz suyla yıkanır. Köpük tüpleri, köpük makineleri ve otomatik yıkama makineleriyle kullanılabilir; makinede kalıntı bırakmaz, soğukta donmaz.',
        warn: 'El, vücut, yüz ve gıda temizliğinde kullanmayınız. Göz ile temasında bol suyla yıkayınız. Serin ve kuru yerde muhafaza ediniz.',
        images: ['wx-ecogreen.jpg', 'wx-ecogreen-2.jpg']
    },
    {
        id: 2, group: 'sivi', category: 'sivi', sub: 'yikama', short: 'Extra Pink',
        type: 'Yıkama köpüğü',
        name: 'Wx Extra Pink Cilalı Araç Yıkama Köpüğü',
        packName: 'Extra Pink Shampoo',
        volume: '23 L', dilution: '1:60',
        specs: [['Hacim', '23 L'], ['Seyreltme', '1:60']],
        summary: 'Eco Green ile aynı yapıda, çözücülüğü artırılmış cilalı yıkama köpüğü.',
        features: ['Çözücülüğü artırılmış konsantre formül', 'Cilalı, fırçasız dış yüzey yıkama', '1:60 oranında seyreltilerek kullanılır'],
        usage: '1:60 oranında sulandırılır; aracın tamamına uygulandıktan 1 dakika sonra basınçlı temiz suyla yıkanır. Köpük tüpleri, köpük makineleri ve otomatik yıkama makineleriyle kullanılabilir; makinede kalıntı bırakmaz, soğukta donmaz.',
        warn: 'El, vücut, yüz ve gıda temizliğinde kullanmayınız. Göz ile temasında bol suyla yıkayınız. Serin ve kuru yerde muhafaza ediniz.',
        images: ['wx-extra-pink.jpg']
    },
    {
        id: 8, group: 'sivi', category: 'sivi', sub: 'yikama', short: 'Pink Foam',
        type: 'Yıkama köpüğü',
        name: 'Wx Pink Foam Pembe Renkli Oto Yıkama Köpüğü',
        packName: 'Wx Pink Foam, Renkli Cilalı Araç Yıkama Köpüğü',
        volume: '5 L', dilution: '',
        specs: [['Hacim', '5 L'], ['Uygulama', 'Fırçasız']],
        summary: 'Pembe renkli cilalı köpük; fırça ve sünger kullanmadan pratik dış yıkama.',
        features: ['Pembe renkli cilalı aktif köpük', 'Fırça ve sünger gerektirmez', 'Pratik dış yüzey yıkama'],
        images: ['wx-extra-pink.jpg']
    },
    {
        id: 20, group: 'sivi', category: 'sivi', sub: 'yikama', short: 'Ultra Shampoo',
        type: 'Yıkama şampuanı',
        name: 'Wx Ultra Shampoo Cilalı Araç Yıkama Şampuanı',
        packName: 'Ultra Shampoo',
        volume: '23 L / 5 L', dilution: '',
        specs: [['Hacim', '23 L / 5 L'], ['Formül', 'Alkali bazlı']],
        summary: 'Alkali bazlı konsantre şampuan; kir, kuş pisliği ve böcek lekelerini fırçasız çözer.',
        features: ['Alkali bazlı konsantre formül', 'Kir, kuş pisliği ve böcek lekelerine karşı etkili', 'Fırça ve sünger gerektirmez', '23 L ve 5 L ambalaj seçeneği'],
        images: ['wx-ultra-shampoo.jpg']
    },
    {
        id: 5, group: 'sivi', category: 'sivi', sub: 'jant', short: 'Wheel & Engine',
        type: 'Jant ve motor',
        name: 'Wx Wheel And Engine Jant Ve Motor Temizleyici',
        packName: 'Wx Wheel and Engine, Jant ve Motor Temizleyici',
        volume: '23 L', dilution: '1:3',
        specs: [['Hacim', '23 L'], ['Seyreltme', '1:3']],
        summary: 'Jant ve motor aksamındaki ağır kir için güçlü konsantre temizleyici.',
        features: ['Jant ve motor aksamı için', 'Ağır kire karşı güçlü konsantre formül', '1:3 oranında seyreltilerek kullanılır'],
        usage: '1:3 oranında sulandırılıp püskürtme yöntemiyle uygulanır, basınçlı temiz suyla durulanır. Jant ve motor sıcakken kullanılması tavsiye edilmez.',
        warn: 'El, vücut, yüz ve gıda temizliğinde kullanmayınız. Göz ile temasında bol suyla yıkayınız. Serin ve kuru yerde muhafaza ediniz.',
        images: ['wx-wheel-engine.jpg']
    },
    {
        id: 21, group: 'sivi', category: 'sivi', sub: 'jant', short: 'Iron Remover',
        type: 'Demir tozu temizleyici',
        name: 'Wx Iron Remover Demir Tozu Temizleyici',
        packName: 'WX Iron Remover, Demir Tozu Temizleyici',
        volume: '1 L / 5 L', dilution: 'Saf – 1:2',
        specs: [['Hacim', '1 L / 5 L'], ['Seyreltme', 'Saf – 1:2']],
        summary: 'Balata ve metal tozlarını çözer; demir tozuna temas ettiğinde kırmızıya döner.',
        features: ['Kaportaya yapışan balata ve metal tozlarını çözer', 'Demir tozuna temas ettiği bölgede kırmızı renge döner', 'Kirin durumuna göre saf veya 1:1 – 1:2 oranında sulandırılır', '1 L ve 5 L ambalaj seçeneği'],
        images: ['wx-iron-remover.jpg']
    },
    {
        id: 6, group: 'sivi', category: 'sivi', sub: 'bakim', short: 'Hızlı Cila',
        type: 'Hızlı cila',
        name: 'Wx Hızlı Cila',
        packName: 'Rapid Wax Exclusive Series, Hızlı Cila',
        volume: '5 L', dilution: '',
        specs: [['Hacim', '5 L'], ['Formül', 'Seramik bazlı']],
        summary: 'Seramik bazlı hızlı cila; anında parlaklık, kadifemsi doku ve su iticilik sağlar.',
        features: ['Seramik bazlı, SiO₂ teknolojili formül', 'Boyada ekstra parlaklık ve kadifemsi doku', 'Güçlü su iticilik', '3–4 yıkamaya kadar kalıcılık'],
        images: ['wx-hizli-cila.jpg']
    },
    {
        id: 4, group: 'sivi', category: 'sivi', sub: 'bakim', short: 'Premium Detailing',
        type: 'İç temizlik',
        name: 'Wx Premium Detailing Detaylı Temizlik İlacı',
        packName: 'Premium Detailing Araç İçi Temizleyici',
        volume: '5 L', dilution: '1:15',
        specs: [['Hacim', '5 L'], ['Seyreltme', '1:15']],
        summary: 'Antibakteriyel konsantre; döşemedeki leke ve kire karşı yüksek çözücülük.',
        features: ['Antibakteriyel ve konsantre formül', 'Tüm döşeme tiplerinde kullanıma uygun', 'Leke ve kire karşı yüksek çözücülük, hijyenik temizlik', '1:15 oranında seyreltilerek kullanılır'],
        images: ['wx-premium-detailing.jpg']
    },
    {
        id: 7, group: 'sivi', category: 'sivi', sub: 'bakim', short: 'Detailing',
        type: 'İç temizlik',
        name: 'Wx Detailing Araç İçi Temizlik İlacı',
        packName: 'Wx Detailing, Araç İçi Temizleyici',
        volume: '23 L', dilution: '',
        specs: [['Hacim', '23 L'], ['Kullanım', 'Araç içi']],
        summary: 'Döşemedeki leke ve kire karşı yüksek çözücülük; yoğun kullanım için 23 L ambalaj.',
        features: ['Döşemedeki leke ve kire karşı yüksek çözücülük', 'Hijyen odaklı araç içi temizlik', 'Yıkama ve detay merkezleri için 23 L ambalaj'],
        usage: '1:2–1:3 oranında sulandırılıp döşemeye püskürtülür; yumuşak bir fırça veya bezle temizlenir. Antibakteriyel formül, tüm döşeme tiplerine uygundur.',
        warn: 'El, vücut, yüz ve gıda temizliğinde kullanmayınız. Göz ile temasında bol suyla yıkayınız. Serin ve kuru yerde muhafaza ediniz.',
        images: ['wx-premium-detailing.jpg']
    },

    {
        id: 32, group: 'sivi', category: 'sivi', sub: 'bakim', short: 'Silicone Cockpit',
        type: 'Torpido bakım sütü',
        name: 'Wx Silicone Cockpit Torpido Yenileyici ve Koruyucu',
        packName: 'Silicone Cockpit, Torpido Yenileyici & Koruyucu',
        volume: '23 L / 5 L', dilution: '',
        specs: [['Hacim', '23 L / 5 L'], ['Görünüm', 'Yarı mat']],
        summary: 'Konsantre torpido bakım sütü; vinil, bakalit, deri ve plastik yüzeyleri besler, yeniler ve doğal görünüm kazandırır.',
        features: ['Yarı mat, doğal görünüm; yapışkan iz bırakmaz', 'Anti-statik: yüzeyde tozlanma yapmaz', 'Kurumaya ve çatlamaya karşı korur', 'Her su sertliğine uygun formül'],
        usage: 'Fısfıs yardımıyla torpido ve plastik aksama püskürtülür, sünger veya bezle yüzeye yedirilir.',
        warn: 'Ambalajın ağzını kapalı tutunuz. Çocuklardan uzak tutunuz. El, vücut, yüz ve gıda temizliğinde kullanmayınız. Göz ile temasında bol suyla yıkayınız. Serin ve kuru yerde muhafaza ediniz.',
        images: ['wx-silicone-cockpit.jpg']
    },
    {
        id: 22, group: 'sivi', category: 'koku', sub: 'bakim', short: 'Exclusive',
        type: 'Ortam kokusu',
        name: 'Wellax Exclusive Ambient Odour Ortam Kokusu',
        packName: 'Exclusive Ambient Odour',
        volume: '5 L', dilution: '',
        specs: [['Hacim', '5 L'], ['Form', 'Sıvı']],
        summary: 'Kalıcı koku bırakan, kötü kokuları gideren 5 L sıvı ortam kokusu.',
        features: ['Kalıcı koku', 'Kötü kokuları giderir', '5 L sıvı ambalaj'],
        images: ['wx-exclusive-ambient-odour.jpg']
    }
];

// Dekupe görsellerin piksel ölçüsü (genişlik, yükseklik); SVG maskesinin koordinatları
const CUT_SIZES = {
    'wx-40': [391, 1100], 'wx-black-diamond': [421, 1100], 'wx-casino-royale': [411, 1100], 'wx-cherry-large-area': [330, 1100],
    'wx-ecogreen-2': [868, 1100], 'wx-ecogreen': [833, 1100], 'wx-exclusive-ambient-odour': [863, 1100],
    'wx-extra-pink': [809, 1100], 'wx-force-adhesive-remover': [329, 1100], 'wx-fren-balata': [324, 1100],
    'wx-hizli-cila': [837, 1100], 'wx-iron-remover': [851, 1100], 'wx-islambol': [323, 1100],
    'wx-large-area-odour': [330, 1100], 'wx-lastik-parlatici': [295, 1100], 'wx-ocean-impact': [417, 1100],
    'wx-premium-detailing': [851, 1100], 'wx-radiant-torpido': [279, 1100], 'wx-rapid-wax-sprey': [295, 1100],
    'wx-royal-ventura-150': [439, 1100], 'wx-royal-ventura': [328, 1100], 'wx-strong-desire': [418, 1100],
    'wx-susuz-motor': [294, 1100], 'wx-tex-cleaning-foam': [297, 1100], 'wx-ultra-shampoo': [836, 1100],
    'wx-wheel-engine': [871, 1100], 'wx-silicone-cockpit': [832, 1100], 'wx-biscotto': [276, 1100]
};

// Katalog filtreleri: etiketler ve ürün sayıları buradan üretilir. Sıralama müşterinin isteğiyle:
// A aerosol grubu, B sıvı grubu (fason üretim sayfaları C ve D ayrıdır).
const CATALOG_FILTERS = {
    all: { label: 'Tümü', test: () => true },
    aerosol: { label: 'Aerosol grubu', test: (p) => p.group === 'aerosol' },
    sprey: { label: 'Bakım spreyleri', group: 'aerosol', test: (p) => p.category === 'sprey' },
    klima: { label: 'Klima bombaları', group: 'aerosol', test: (p) => p.category === 'klima' },
    koku: { label: 'Ortam kokuları', group: 'aerosol', test: (p) => p.group === 'aerosol' && p.category === 'koku' },
    sivi: { label: 'Sıvı grubu', test: (p) => p.group === 'sivi' },
    yikama: { label: 'Yıkama ve köpük', group: 'sivi', test: (p) => p.sub === 'yikama' },
    jant: { label: 'Jant ve motor', group: 'sivi', test: (p) => p.sub === 'jant' },
    bakim: { label: 'Bakım, cila ve koku', group: 'sivi', test: (p) => p.sub === 'bakim' }
};

const CATEGORY_INFO = {
    sprey: { title: 'Araç bakım spreyleri', desc: 'Lastik, torpido, motor, fren balata, cila ve yağlayıcı' },
    klima: { title: 'Klima bombaları', desc: 'Klima ve kabin için ortam tazeleme spreyleri' },
    koku: { title: 'Ortam ve geniş alan kokuları', desc: 'Showroom, servis, ofis ve otoparklar için kokular' },
    yikama: { title: 'Yıkama köpük ve şampuanları', desc: 'Fırçasız aktif köpükler ve cilalı şampuanlar' },
    jant: { title: 'Jant ve motor temizliği', desc: 'Jant, motor ve demir tozu temizleyicileri' },
    bakim: { title: 'Bakım, cila ve koku', desc: 'İç temizlik, torpido bakımı, hızlı cila ve ortam kokusu' }
};
const GROUP_LABELS = { sivi: 'Sıvı (bidon)', aerosol: 'Aerosol (sprey kutu)' };
// Gruplar ve alt sekmeler (A: aerosol, B: sıvı). Kartlar, raflar, menü ve katalog bu listeyi izler.
const GROUPS = [
    { key: 'aerosol', letter: 'A', title: 'Aerosol ürünler', short: 'Aerosol', subs: ['sprey', 'klima', 'koku'] },
    { key: 'sivi', letter: 'B', title: 'Sıvı ürünler', short: 'Sıvı', subs: ['yikama', 'jant', 'bakim'] }
];

// Vitrin ürünleri: rafların başında durur (aerosol: 17, 14, 29; sıvı: 2, 6, 1). Müşteri ürün
// sıralamasını gönderdiğinde catalogProducts dizisinin sırası ve bu liste güncellenir.
const HOME_SHOWCASE_IDS = [17, 14, 29, 2, 6, 1];
const MEGA_FEATURED_IDS = [2, 17, 14];

/* ---------------------------------------------------------------------
   Gerçek oranlı ürün boyu: kartlarda ürünler hacimlerine göre farklı
   boyda durur (600 ml kutu, 150 ml klima bombası, 23 L ve 5 L bidon).
   SIZE_TRUE_SCALE = false yapılırsa hepsi aynı boyda gösterilir.
   Hacmi verilmemiş ürünler kategori varsayılanıyla çizilir (etiket yazılmaz).
   --------------------------------------------------------------------- */
const SIZE_TRUE_SCALE = true;
const DEFAULT_ML = { sprey: 500, klima: 150, koku: 500, sivi: 5000 };
// toplam yükseklik (mm), kapak dahil: tipik aerosol kutular ve bidonlar
const HEIGHT_MM = {
    aerosol: [[150, 140], [200, 165], [250, 180], [300, 200], [400, 235], [500, 265], [600, 295], [750, 320], [1000, 345]],
    sivi: [[500, 200], [750, 235], [1000, 260], [5000, 300], [10000, 340], [20000, 385], [23000, 400], [30000, 430]]
};

// "23 L / 5 L" → [{ label: '23 L', ml: 23000 }, { label: '5 L', ml: 5000 }]
function volumeList(item) {
    return String(item.volume || '').split('/').map((s) => s.trim()).filter(Boolean).map((label) => {
        const m = label.replace(',', '.').match(/([\d.]+)\s*(ml|l|lt)/i);
        if (!m) return null;
        const n = parseFloat(m[1]);
        return { label, ml: /^ml$/i.test(m[2]) ? n : n * 1000 };
    }).filter(Boolean);
}

// the volume the photo shows: the largest listed one, else the category default
function photoMl(item) {
    const v = volumeList(item);
    if (v.length) return Math.max(...v.map((x) => x.ml));
    return DEFAULT_ML[item.category] || DEFAULT_ML[item.group === 'sivi' ? 'sivi' : 'sprey'];
}

function heightMM(item) {
    const table = HEIGHT_MM[item.group === 'sivi' ? 'sivi' : 'aerosol'];
    const ml = photoMl(item);
    if (ml <= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) {
        const [m1, h1] = table[i];
        const [m0, h0] = table[i - 1];
        if (ml <= m1) return h0 + (h1 - h0) * ((ml - m0) / (m1 - m0));
    }
    return table[table.length - 1][1];
}

// 0..1: the product's height on a stage shared by its group (the group's tallest product = 1)
const GROUP_MAX_MM = {};
function sizeScale(item) {
    if (!SIZE_TRUE_SCALE) return 1;
    const g = item.group === 'sivi' ? 'sivi' : 'aerosol';
    if (!GROUP_MAX_MM[g]) GROUP_MAX_MM[g] = Math.max(...catalogProducts.filter((p) => (p.group === 'sivi' ? 'sivi' : 'aerosol') === g).map(heightMM));
    return Math.max(0.4, Math.min(1, heightMM(item) / GROUP_MAX_MM[g]));
}

function volumeLabel(item) {
    return volumeList(item).map((v) => v.label).join(' · ');
}

/* ---------------------------------------------------------------------
   İletişim noktaları: aerosol ve sıvı grupları için ayrı üretim tesisi,
   depo ve şirket e-postası. Adresi boş bırakılan satır "eklenecek" yazar.
   E-postaların kişisel adreslere yönlendirilmesi alan adı sağlayıcısında
   (DNS / e-posta yönlendirme) yapılır; bu dosya yalnızca adresleri gösterir.
   --------------------------------------------------------------------- */
const CONTACT = {
    hq: { title: 'Merkez ofis', address: 'İnönü Mah. Büyük Atatürk Cd. No:17/A, 34750 Ataşehir/İstanbul' },
    hours: 'Pazartesi – Cuma 09:00–18:00',
    email: 'info@wellaxtr.com',
    groups: [
        {
            key: 'aerosol', letter: 'A', title: 'Aerosol ürünler', email: 'aerosol@wellaxtr.com',
            sites: [{ kind: 'Üretim tesisi', address: '' }, { kind: 'Depo', address: '' }]
        },
        {
            key: 'sivi', letter: 'B', title: 'Sıvı ürünler', email: 'sivi@wellaxtr.com',
            sites: [{ kind: 'Üretim tesisi', address: '' }, { kind: 'Depo', address: '' }]
        }
    ],
    fason: { email: 'fason@wellaxtr.com' }
};

/* ---------------------------------------------------------------------
   Yardımcılar
   --------------------------------------------------------------------- */
function hasCatalogFilter(key) {
    return Object.prototype.hasOwnProperty.call(CATALOG_FILTERS, key);
}

function countProducts(filterKey) {
    return hasCatalogFilter(filterKey) ? catalogProducts.filter(CATALOG_FILTERS[filterKey].test).length : 0;
}

function getProduct(id) {
    return catalogProducts.find((p) => p.id === id);
}

function productHref(item) {
    return `urun.html?id=${item.id}`;
}

function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

// Türkçe karakterlerden bağımsız arama: "köpük" = "kopuk", "Islambol" = "islambol"
// NFKD: "SiO₂" = "sio2"; tireler yok sayılır: "WX-40" = "wx40" = "wx 40"
function foldSearchText(value) {
    return String(value || '')
        .toLocaleLowerCase('tr')
        .replace(/ı/g, 'i')
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[-‐-―]/g, '');
}

// Her kelime ayrı aranır. Sondaki k/p/t/ç düşer ki "köpük" araması "köpüğü" kelimesini de bulsun.
function searchTokens(query) {
    return foldSearchText(query).split(/\s+/).filter(Boolean).map((word) => (
        word.length >= 4 && /[kptc]$/.test(word) ? word.slice(0, -1) : word
    ));
}

const searchIndex = new Map();
function productHaystack(item) {
    if (!searchIndex.has(item.id)) {
        const parts = [item.name, item.packName, item.short, item.type, item.summary, item.volume, item.dilution,
            CATALOG_FILTERS[item.category] ? CATALOG_FILTERS[item.category].label : '']
            .concat(item.features || [])
            .concat((item.specs || []).map((s) => s.join(' ')));
        searchIndex.set(item.id, foldSearchText(parts.join(' ')));
    }
    return searchIndex.get(item.id);
}

// Büyük harf: Türkçe kelimede Türkçe kural (HIZLI CİLA), İngilizce marka adında İngilizce kural (CASINO)
function posterCase(text) {
    return /[ıİşŞğĞçÇöÖüÜ]/.test(text) ? text.toLocaleUpperCase('tr') : text.toLocaleUpperCase('en');
}

/* ---------------------------------------------------------------------
   İkonlar (satır içi SVG; dış kütüphane yok)
   --------------------------------------------------------------------- */
// WhatsApp: the public glyph geometry (a ring with its tail and the handset inside; simple-icons, CC0).
const WA_HANDSET = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z';
const WA_INNER = 'M12.051 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884z';
const WA_OUTER = 'M20.464 3.488A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z';

const ICONS = {
    'arrow-right': '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4"/><path d="m10 18-6-6 6-6"/>',
    'arrow-up': '<path d="M12 20V4"/><path d="m6 10 6-6 6 6"/>',
    'play': '<path fill="currentColor" stroke="none" d="M8 5.3v13.4a.9.9 0 0 0 1.4.8l10.5-6.7a.9.9 0 0 0 0-1.6L9.4 4.5a.9.9 0 0 0-1.4.8z"/>',
    'pause': '<rect x="6.5" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.7" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/>',
    'volume': '<path d="M11 5 6.5 9H3.5v6h3l4.5 4z"/><path d="M15.5 8.7a4.8 4.8 0 0 1 0 6.6"/><path d="M18.4 5.9a8.8 8.8 0 0 1 0 12.2"/>',
    'volume-off': '<path d="M11 5 6.5 9H3.5v6h3l4.5 4z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>',
    'expand': '<path d="M4 9V4h5"/><path d="M15 4h5v5"/><path d="M20 15v5h-5"/><path d="M9 20H4v-5"/>',
    'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'menu': '<path d="M5 7h15"/><path d="M4 12h16"/><path d="M4 17h11"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'phone': '<path d="M21 16.5v3a1.5 1.5 0 0 1-1.6 1.5A18 18 0 0 1 3 4.6 1.5 1.5 0 0 1 4.5 3h3a1.5 1.5 0 0 1 1.5 1.3c.1.9.4 1.8.7 2.6a1.5 1.5 0 0 1-.4 1.6L8 9.8a14 14 0 0 0 6.2 6.2l1.3-1.3a1.5 1.5 0 0 1 1.6-.4c.8.3 1.7.6 2.6.7a1.5 1.5 0 0 1 1.3 1.5z"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'plus': '<path d="M12 5v14"/><path d="M5 12h14"/>',
    'image-off': '<path d="m3 3 18 18"/><path d="M9.5 4H19a1 1 0 0 1 1 1v9.5"/><path d="M20 19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 .6-.9"/><path d="m4 16 4.5-4.5 3 3"/><path d="m14.5 14.5 1-1 4.5 4.5"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    'map-pin': '<path d="M12 21s-7-6.2-7-11.4a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.6" r="2.4"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
    'message': '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.2 7.5L3.5 20.5l1.4-4.6a8.4 8.4 0 1 1 15.6-4.3z"/>',
    'factory': '<path d="M3 20V10.5l5.5 3.5v-3.5l5.5 3.5V7l7 3.5V20z"/><path d="M3 20h18"/><path d="M8 17h2M13 17h2"/>',
    'warehouse': '<path d="M3 20V9.2L12 4l9 5.2V20"/><path d="M6.5 20v-7.5h11V20"/><path d="M6.5 15.5h11M6.5 18h11"/>',
    'send': '<path d="M21 3 10.5 13.5"/><path d="M21 3 14.5 21l-4-7.5L3 9.5z"/>',
    'file': '<path d="M14 3H6.5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V7.5z"/><path d="M14 3v4.5h4.5"/><path d="M9 12.5h6M9 16.5h6"/>',
    // a jerrycan (bidon): the carry handle and the cap on top, a label on the body
    'jerrycan': '<path d="M5 9.6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M7.8 7.6V5.4a1 1 0 0 1 1-1h3.8a1 1 0 0 1 1 1v2.2"/><path d="M15.8 7.6V4.6h2.4v3"/><path d="M8.6 12.2h6.8v5.4H8.6z"/>',
    // an aerosol can with a label band and a puff of spray: "your label on our can"
    'can': '<rect x="6.5" y="8.6" width="9" height="12.4" rx="1.6"/><path d="M8 8.6V6.8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.8"/><path d="M10 5.8V3.6h3.4"/><path d="M6.5 12.4h9M6.5 17.2h9"/><path d="M16.6 3.2h.01M18.6 4.5h.01M16.6 5.8h.01M20.4 3.2h.01"/>',
    // the glyph in one colour (buttons, links): the ring is the outline minus its inside, the handset solid
    'whatsapp': `<path fill="currentColor" stroke="none" fill-rule="evenodd" d="${WA_OUTER}${WA_INNER}"/><path fill="currentColor" stroke="none" d="${WA_HANDSET}"/>`,
    // the colour logo (cards): green bubble, white ring and handset inside it
    'whatsapp-logo': `<path fill="#25D366" stroke="none" d="${WA_OUTER}"/><g transform="matrix(.86 0 0 .86 1.68 1.68)"><path fill="#fff" stroke="none" fill-rule="evenodd" d="${WA_OUTER}${WA_INNER}"/><path fill="#fff" stroke="none" d="${WA_HANDSET}"/></g>`
};

function icon(name, cls) {
    return `<svg class="wx-ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

function hydrateIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach((el) => {
        const tpl = document.createElement('template');
        tpl.innerHTML = icon(el.getAttribute('data-icon'), (el.getAttribute('class') || '').trim());
        el.replaceWith(tpl.content.firstChild);
    });
}

/* ---------------------------------------------------------------------
   Ürün görseli: dekupe JPEG + gri tonlu maske, satır içi SVG <mask> ile.
   (CSS mask-image yerel dosyada CORS yüzünden çalışmaz; SVG maskesi her yerde çalışır.)
   --------------------------------------------------------------------- */
let wxMaskSeq = 0;

function productSlug(item, index) {
    const file = ((item && item.images) || [])[index || 0];
    return file ? file.replace(/\.[a-z]+$/i, '') : '';
}

function cutRatio(item, index) {
    const d = CUT_SIZES[productSlug(item, index)];
    return d ? d[0] / d[1] : 0.62;
}

function isWide(item) {
    return cutRatio(item) > 0.6 && !!productSlug(item);
}

function noImageHTML() {
    return `<div class="wx-noimg" role="img" aria-label="Görsel yok">${icon('image-off')}<span>Görsel yok</span></div>`;
}

function cutSVG(item, opts) {
    const o = opts || {};
    const slug = productSlug(item, o.index);
    if (!slug) return noImageHTML();
    const d = CUT_SIZES[slug] || [420, 1100];
    const w = d[0];
    const h = d[1];
    const base = `${PRODUCT_IMG_DIR}cut/${o.size === 'lg' ? '' : 'sm/'}${slug}`;
    const v = `?v=${PRODUCT_IMG_VERSION}`;
    const id = `wxm${++wxMaskSeq}`;
    const a11y = o.decorative ? 'aria-hidden="true"' : `role="img" aria-label="${escapeHTML(item.name)} ürün görseli"`;
    // lazy: the pictures wait in data-href until wakeCuts() (an SVG <image> has no loading="lazy")
    const src = o.lazy ? 'data-href' : 'href';
    // shine: a skewed light band clipped to the product silhouette, parked left of it. The product
    // page sweeps it with GSAP (wellax-motion.js); product cards and blocks sweep it with CSS on
    // hover, --shine-x being the distance (in the picture's own units) that carries it fully across.
    const shineOn = o.shine !== false;
    const shine = shineOn
        ? `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/>`
          + `<stop offset=".5" stop-color="#fff" stop-opacity=".72"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
        : '';
    const shineLayer = shineOn
        ? `<g mask="url(#${id})"><rect class="wx-cut__shine" x="${Math.round(-w * 0.75)}" y="${Math.round(-h * 0.05)}" width="${Math.round(w * 0.42)}" height="${Math.round(h * 1.1)}" fill="url(#${id}s)" transform="skewX(-14)" style="--shine-x:${Math.round(w * 1.85 + h * 0.3)}px"/></g>`
        : '';
    return `<svg class="wx-cut" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" ${a11y} focusable="false">`
        + `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">`
        + `<image ${src}="${base}-mask.png${v}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none"/></mask>${shine}</defs>`
        + `<image ${src}="${base}.jpg${v}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" mask="url(#${id})"/>${shineLayer}</svg>`;
}

// Ertelenmiş ürün görsellerini indirir (cutSVG { lazy: true }: data-href → href)
function wakeCuts(root) {
    (root || document).querySelectorAll('image[data-href]').forEach((img) => {
        img.setAttribute('href', img.getAttribute('data-href'));
        img.removeAttribute('data-href');
    });
}

// Statik HTML'de <div data-cut="14"></div> → ürün görseli
function hydrateCuts(root) {
    (root || document).querySelectorAll('[data-cut]').forEach((el) => {
        const item = getProduct(Number(el.getAttribute('data-cut')));
        if (!item) return;
        el.innerHTML = cutSVG(item, {
            size: el.getAttribute('data-cut-size') || 'sm',
            decorative: el.hasAttribute('data-cut-decorative')
        });
        el.style.setProperty('--ar', cutRatio(item).toFixed(4));
        el.removeAttribute('data-cut');
    });
}

function chipHTML(text, variant, title) {
    return `<span class="wx-chip${variant ? ' wx-chip--' + variant : ''}"${title ? ` title="${escapeHTML(title)}"` : ''}>${escapeHTML(text)}</span>`;
}

function badgesHTML(item) {
    return (item.badges || []).map((b) => chipHTML(b, b === 'Yeni' ? 'red' : 'ink')).join('');
}

/* ---------------------------------------------------------------------
   Site kabuğu (v4): üst menü ve mega paneller (A aerosol, B sıvı, C·D fason),
   mobil çekmece, alt bilgi, teklif formu penceresi, bildirim ve "başa dön".
   Sıralama müşterinin isteğiyle her yerde aynıdır: A aerosol ürünler,
   B sıvı ürünler, C aerosol fason üretim, D sıvı fason üretim.
   --------------------------------------------------------------------- */
// "WhatsApp ile gönder" düğmesinin numarası (ülke koduyla). Numara WhatsApp'ta değilse '' yapın.
const WHATSAPP_NUMBER = '905324536023';
const MEDIA_DIR = 'assets/media/';

const FASON_PAGES = [
    { key: 'aerosol-fason', letter: 'C', title: 'Aerosol fason üretim', href: 'aerosol-fason-uretim.html',
      desc: 'Formül, dolum, kapak ve etiket: markanız için aerosol üretimi', img: 'fabrika/dolum-makinesi-800.webp' },
    { key: 'sivi-fason', letter: 'D', title: 'Sıvı fason üretim', href: 'sivi-fason-uretim.html',
      desc: 'Karışım tanklarından 1 L, 5 L ve 23 L ambalaja sıvı ürün üretimi', img: 'fabrika/sivi-tank-800.webp' }
];

// Teklif formunun konuları ve gittiği adres (CONTACT içinden)
const REQUEST_TOPICS = [
    { key: 'aerosol', label: 'Aerosol ürünler', to: () => CONTACT.groups[0].email },
    { key: 'sivi', label: 'Sıvı ürünler', to: () => CONTACT.groups[1].email },
    { key: 'aerosol-fason', label: 'Aerosol fason üretim', to: () => CONTACT.fason.email },
    { key: 'sivi-fason', label: 'Sıvı fason üretim', to: () => CONTACT.fason.email },
    { key: 'bayilik', label: 'Bayilik başvurusu', to: () => CONTACT.email },
    { key: 'diger', label: 'Diğer', to: () => CONTACT.email }
];

function figStyle(item, extra) {
    return `--s:${sizeScale(item).toFixed(3)};--ar:${cutRatio(item).toFixed(4)}${extra || ''}`;
}

// a product cut-out standing on the shared floor line, at its true relative height
function figHTML(item, opts) {
    const o = opts || {};
    if (!productSlug(item)) return `<span class="wl-fig wl-fig--none">${noImageHTML()}</span>`;
    return `<span class="wl-fig${o.cls ? ' ' + o.cls : ''}" style="${figStyle(item)}">${cutSVG(item, { decorative: o.decorative !== false, lazy: o.lazy, size: o.size, shine: o.shine })}</span>`;
}

function megaTileHTML(sub) {
    const f = CATALOG_FILTERS[sub];
    const items = catalogProducts.filter(f.test);
    const picks = items.filter((p) => productSlug(p)).slice(0, 3);
    return `
        <a class="wl-mega__tile" href="urunler.html?cat=${sub}">
            <span class="wl-mega__count">${items.length} ürün</span>
            <strong class="wl-mega__title">${escapeHTML(CATEGORY_INFO[sub].title)}</strong>
            <span class="wl-mega__desc">${escapeHTML(CATEGORY_INFO[sub].desc)}</span>
            <span class="wl-mega__shelf" aria-hidden="true">${picks.map((p) => figHTML(p, { lazy: true, shine: false })).join('')}</span>
            <span class="wl-mega__go" aria-hidden="true">${icon('arrow-right')}</span>
        </a>`;
}

function megaPanelHTML(g) {
    const total = catalogProducts.filter(CATALOG_FILTERS[g.key].test).length;
    return `
    <div class="wl-mega" id="mega-${g.key}" data-panel="${g.key}">
        <div class="wl-wrap wl-mega__inner">
            <div class="wl-mega__head">
                <span class="wl-eyebrow">${g.letter} · ${g.short} grubu</span>
                <p class="wl-mega__lead">${escapeHTML(g.title)}</p>
                <p class="wl-mega__note">Ürünler kartlarda gerçek oranlarıyla durur: büyük bidon büyük, küçük kutu küçük.</p>
                <a class="wl-link" href="urunler.html?cat=${g.key}">Tüm ${g.short.toLocaleLowerCase('tr')} ürünler (${total}) ${icon('arrow-right')}</a>
            </div>
            <div class="wl-mega__tiles">${g.subs.map(megaTileHTML).join('')}</div>
        </div>
    </div>`;
}

function megaFasonHTML() {
    const tiles = FASON_PAGES.map((f) => `
        <a class="wl-mega__tile wl-mega__tile--photo" href="${f.href}">
            <img data-src="${MEDIA_DIR}${f.img}" alt="" width="800" height="600" decoding="async">
            <span class="wl-mega__count">${f.letter}</span>
            <strong class="wl-mega__title">${f.title}</strong>
            <span class="wl-mega__desc">${f.desc}</span>
            <span class="wl-mega__go" aria-hidden="true">${icon('arrow-right')}</span>
        </a>`).join('');
    return `
    <div class="wl-mega" id="mega-fason" data-panel="fason">
        <div class="wl-wrap wl-mega__inner">
            <div class="wl-mega__head">
                <span class="wl-eyebrow">C · D · Fason üretim</span>
                <p class="wl-mega__lead">Markanız, bizim üretimimiz</p>
                <p class="wl-mega__note">Aerosol ve sıvı ürünlerde formülden ambalaja, kendi markanız için üretim.</p>
                <a class="wl-link" href="markani-olustur.html">Etiket stüdyosunu aç ${icon('arrow-right')}</a>
            </div>
            <div class="wl-mega__tiles">${tiles}
                <a class="wl-mega__tile wl-mega__tile--studio" href="markani-olustur.html">
                    <span class="wl-mega__count">Etiket stüdyosu</span>
                    <strong class="wl-mega__title">Kendi markanı oluştur</strong>
                    <span class="wl-mega__desc">Ambalajı seç, etiketini tasarla, başvurunu aynı sayfadan gönder.</span>
                    ${icon('can', 'wl-mega__icon')}
                    <span class="wl-mega__go" aria-hidden="true">${icon('arrow-right')}</span>
                </a>
            </div>
        </div>
    </div>`;
}

// active: page key (anasayfa, urunler, aerosol-fason, sivi-fason, markani, hakkimizda, destek, iletisim)
function activeGroup(active) {
    if (active !== 'urunler') return '';
    const q = new URLSearchParams(location.search);
    const cat = q.get('cat');
    if (cat && CATALOG_FILTERS[cat]) return CATALOG_FILTERS[cat].group || (cat === 'aerosol' || cat === 'sivi' ? cat : '');
    const item = getProduct(Number(q.get('id')));
    return item ? (item.group === 'sivi' ? 'sivi' : 'aerosol') : '';
}

function navHTML(active) {
    const group = activeGroup(active);
    const cur = (on) => (on ? ' is-active" aria-current="page' : '');
    const mega = (key, letter, label, href, on) => `
            <li><a class="wl-nav__item${on ? ' is-active' : ''}" href="${href}" data-mega="${key}" aria-expanded="false" aria-controls="mega-${key}"><span class="wl-nav__key">${letter}</span>${label}${icon('chevron-down', 'wl-nav__chev')}</a></li>`;
    const fasonOn = ['aerosol-fason', 'sivi-fason', 'markani'].includes(active);
    return `
<header class="wl-nav" id="wx-nav">
    <div class="wl-wrap wl-nav__bar">
        <a class="wl-nav__logo" href="index.html" aria-label="Wellax anasayfa">${logoHTML()}</a>
        <nav class="wl-nav__menu" aria-label="Ana menü">
            <ul>${mega('aerosol', 'A', 'Aerosol', 'urunler.html?cat=aerosol', group === 'aerosol')}${mega('sivi', 'B', 'Sıvı', 'urunler.html?cat=sivi', group === 'sivi')}${mega('fason', 'C·D', 'Fason üretim', 'aerosol-fason-uretim.html', fasonOn)}
                <li><a class="wl-nav__item${cur(active === 'hakkimizda')}" href="hakkimizda.html">Hakkımızda</a></li>
                <li><a class="wl-nav__item${cur(active === 'destek')}" href="destek.html">Destek</a></li>
                <li><a class="wl-nav__item${cur(active === 'iletisim')}" href="iletisim.html">İletişim</a></li>
            </ul>
        </nav>
        <div class="wl-nav__end">
            <a class="wl-nav__icon" href="urunler.html#ara" aria-label="Ürün ara">${icon('search')}</a>
            <a class="wl-nav__phone" href="${PHONE_HREF}">${icon('phone')}<span>${PHONE_LABEL}</span></a>
            <button type="button" class="wl-btn wl-btn--sm wl-nav__cta" data-contact="Teklif talebi">Teklif al</button>
            <button type="button" class="wl-nav__burger" id="wx-burger" aria-label="Menüyü aç" aria-expanded="false" aria-controls="wx-drawer"><span></span><span></span></button>
        </div>
    </div>
    ${GROUPS.map(megaPanelHTML).join('')}${megaFasonHTML()}
</header>
<div class="wl-scrim" id="wl-scrim" aria-hidden="true"></div>`;
}

// kept for the label studio page (markani-olustur.html), which still links to itself with it
function brandButtonHTML(active, size) {
    const on = active === 'markani';
    return `<a class="wl-btn ${size || ''}${on ? ' is-active' : ''}" href="markani-olustur.html"${on ? ' aria-current="page"' : ''}>Kendi markanı oluştur</a>`;
}

function drawerHTML(active) {
    const group = activeGroup(active);
    const groupBlock = (g) => {
        const subs = [g.key].concat(g.subs).map((k) => `<a href="urunler.html?cat=${k}">${k === g.key ? 'Tümü' : escapeHTML(CATALOG_FILTERS[k].label)} <small>${countProducts(k)}</small></a>`).join('');
        const open = group === g.key;
        return `
        <div class="wl-drawer__group${open ? ' is-open' : ''}">
            <button type="button" class="wl-drawer__link" aria-expanded="${open}" data-drawer-toggle><span class="wl-drawer__key">${g.letter}</span>${escapeHTML(g.title)}${icon('chevron-down', 'wl-drawer__chev')}</button>
            <div class="wl-drawer__subs">${subs}</div>
        </div>`;
    };
    const link = (href, key, letter, label) => `<a class="wl-drawer__link${active === key ? ' is-active' : ''}" href="${href}"${active === key ? ' aria-current="page"' : ''}>${letter ? `<span class="wl-drawer__key">${letter}</span>` : ''}${label}${icon('arrow-right', 'wl-drawer__arrow')}</a>`;
    return `
<div class="wl-drawer" id="wx-drawer" role="dialog" aria-modal="true" aria-label="Menü" aria-hidden="true">
    <div class="wl-drawer__top">
        <a class="wl-nav__logo" href="index.html" aria-label="Wellax anasayfa">${logoHTML()}</a>
        <button type="button" class="wl-drawer__close" id="wx-drawer-close" aria-label="Menüyü kapat">${icon('x')}</button>
    </div>
    <nav class="wl-drawer__nav" aria-label="Mobil menü">
        ${GROUPS.map(groupBlock).join('')}
        ${FASON_PAGES.map((f) => link(f.href, f.key, f.letter, f.title)).join('')}
        ${link('markani-olustur.html', 'markani', '', 'Etiket stüdyosu')}
        ${link('hakkimizda.html', 'hakkimizda', '', 'Hakkımızda')}
        ${link('destek.html', 'destek', '', 'Destek')}
        ${link('iletisim.html', 'iletisim', '', 'İletişim')}
    </nav>
    <div class="wl-drawer__foot">
        <a class="wl-drawer__phone" href="${PHONE_HREF}">${icon('phone')}<span>${PHONE_LABEL}</span></a>
        <button type="button" class="wl-btn wl-btn--light wl-btn--block" data-contact="Teklif talebi">Teklif al</button>
    </div>
</div>`;
}

function footerHTML() {
    const col = (title, links) => `<div class="wl-foot__col"><h2 class="wl-foot__h">${title}</h2>${links}</div>`;
    const groupLinks = (g) => g.subs.map((k) => `<a href="urunler.html?cat=${k}">${escapeHTML(CATALOG_FILTERS[k].label)}</a>`).join('')
        + `<a href="urunler.html?cat=${g.key}">Tümü (${countProducts(g.key)})</a>`;
    return `
<footer class="wl-foot">
    <div class="wl-wrap">
        <div class="wl-foot__cta">
            <p class="wl-foot__claim">Fabrikadan <span class="wl-outline">rafa</span>, profesyonel bakım.</p>
            <div class="wl-foot__btns">
                <button type="button" class="wl-btn wl-btn--light" data-contact="Teklif talebi">Teklif al ${icon('arrow-right')}</button>
                <a class="wl-btn wl-btn--ghost" href="iletisim.html?konu=bayilik#iletisim-formu">Bayilik başvurusu</a>
            </div>
        </div>
        <div class="wl-foot__cols">
            ${GROUPS.map((g) => col(`<span>${g.letter}</span>${escapeHTML(g.title)}`, groupLinks(g))).join('')}
            ${col('<span>C·D</span>Fason üretim', FASON_PAGES.map((f) => `<a href="${f.href}">${f.title}</a>`).join('') + '<a href="markani-olustur.html">Etiket stüdyosu</a>')}
            ${col('Kurumsal', '<a href="hakkimizda.html">Hakkımızda</a><a href="destek.html">Destek ve teknik bilgi</a><a href="iletisim.html">İletişim</a><a href="iletisim.html?konu=bayilik#iletisim-formu">Bayilik</a>')}
            ${col('İletişim', `<p>${escapeHTML(CONTACT.hq.address)}</p><a href="${PHONE_HREF}">${PHONE_LABEL}</a>${CONTACT.groups.map((g) => `<a href="mailto:${g.email}">${g.email}</a>`).join('')}<small>${escapeHTML(CONTACT.hours)}</small>`)}
        </div>
    </div>
    <div class="wl-foot__mark" aria-hidden="true">
        <svg viewBox="0 0 1857 665" focusable="false">
            <defs>
                <linearGradient id="foot-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#9aa0a8" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>
                <mask id="foot-logo-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1857" height="665"><image href="assets/brand/wellax-script-letters.svg" x="0" y="0" width="1857" height="665"/></mask>
            </defs>
            <rect width="1857" height="665" fill="url(#foot-chrome)" mask="url(#foot-logo-mask)"/>
        </svg>
    </div>
    <div class="wl-wrap wl-foot__bottom">
        <span>© 2026 Wellax. Tüm hakları saklıdır.</span>
        <img src="assets/yerli-uretim.png" alt="Yerli Üretim" width="111" height="44" loading="lazy">
        <span>%100 yerli üretim</span>
    </div>
</footer>`;
}

function topicOptionsHTML(selected) {
    return REQUEST_TOPICS.map((t) => `<option value="${t.key}"${t.key === selected ? ' selected' : ''}>${t.label}</option>`).join('');
}

function modalHTML() {
    return `
<div class="wl-modal" id="wx-modal" role="dialog" aria-modal="true" aria-labelledby="cm-title" aria-hidden="true">
    <div class="wl-modal__panel">
        <button type="button" class="wl-modal__close" data-modal-close aria-label="Kapat">${icon('x')}</button>
        <p class="wl-eyebrow">Wellax · teklif ve bilgi</p>
        <h2 class="wl-modal__title" id="cm-title">Teklif talebi</h2>
        <p class="wl-modal__lead">Bilgilerinizi yazın; talebiniz ilgili ekibin e-posta adresine hazırlanır.</p>
        <form class="wl-form" id="cm-form" data-mail-form novalidate>
            <div class="wl-form__row">
                <div class="wl-field"><label for="cm-name">Ad soyad</label><input id="cm-name" name="name" type="text" required autocomplete="name"></div>
                <div class="wl-field"><label for="cm-phone">Telefon</label><input id="cm-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel"></div>
            </div>
            <div class="wl-form__row">
                <div class="wl-field"><label for="cm-company">Firma <small>(isteğe bağlı)</small></label><input id="cm-company" name="company" type="text" autocomplete="organization"></div>
                <div class="wl-field"><label for="cm-topic">Konu</label><select id="cm-topic" name="topic">${topicOptionsHTML('aerosol')}</select></div>
            </div>
            <div class="wl-field"><label for="cm-message">Mesajınız</label><textarea id="cm-message" name="message" rows="4"></textarea></div>
            <div class="wl-form__actions">
                <button type="submit" class="wl-btn">${icon('mail')}E-posta ile gönder</button>
                ${WHATSAPP_NUMBER ? `<button type="button" class="wl-btn wl-btn--ghost" data-wa>${icon('whatsapp')}WhatsApp ile gönder</button>` : ''}
            </div>
        </form>
    </div>
</div>
<div class="wl-toast" id="wx-toast" role="status" aria-live="polite">${icon('check')}<span id="wx-toast-text"></span></div>
<button type="button" class="wl-totop" id="wx-totop" aria-label="Sayfanın başına dön">${icon('arrow-up')}</button>`;
}

let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById('wx-toast');
    const text = document.getElementById('wx-toast-text');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), 5200);
}

let modalReturnFocus = null;
// title: the request's heading; message: text placed in the message box; topic: a REQUEST_TOPICS key
function openContactModal(title, message, topic) {
    const modal = document.getElementById('wx-modal');
    if (!modal) return;
    modalReturnFocus = document.activeElement;
    document.getElementById('cm-title').textContent = title || 'Teklif talebi';
    const msg = document.getElementById('cm-message');
    if (msg && typeof message === 'string') msg.value = message;
    const sel = document.getElementById('cm-topic');
    if (sel && topic && REQUEST_TOPICS.some((t) => t.key === topic)) sel.value = topic;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    setTimeout(() => { const first = document.getElementById('cm-name'); if (first) first.focus(); }, 60);
}

function closeContactModal() {
    const modal = document.getElementById('wx-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.getElementById('wx-drawer').classList.contains('is-open')) document.body.classList.remove('is-locked');
    if (modalReturnFocus && modalReturnFocus.focus) modalReturnFocus.focus();
}

// The forms have no server: a request is composed into an e-mail to the topic's company address
// (or a WhatsApp message) and opened in the visitor's own app.
function composeRequest(form) {
    const get = (n) => { const el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
    const topic = REQUEST_TOPICS.find((t) => t.key === get('topic')) || REQUEST_TOPICS[REQUEST_TOPICS.length - 1];
    const heading = (form.closest('.wl-modal') && document.getElementById('cm-title').textContent) || form.getAttribute('data-title') || 'Web sitesi talebi';
    const lines = [`Konu: ${topic.label}`, `Ad soyad: ${get('name')}`, `Telefon: ${get('phone')}`];
    if (get('email')) lines.push(`E-posta: ${get('email')}`);
    if (get('company')) lines.push(`Firma: ${get('company')}`);
    if (get('message')) lines.push('', get('message'));
    return { to: topic.to(), subject: `${heading} | ${topic.label}`, body: lines.join('\n') };
}

function formIsValid(form) {
    let ok = true;
    form.querySelectorAll('[required]').forEach((el) => {
        const bad = !String(el.value || '').trim();
        el.closest('.wl-field')?.classList.toggle('is-invalid', bad);
        if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
}

function handleMailFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    if (!formIsValid(form)) { showToast('Lütfen ad soyad ve telefon alanlarını doldurun.'); return; }
    const r = composeRequest(form);
    window.location.href = `mailto:${r.to}?subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.body)}`;
    showToast(`E-posta uygulamanız açılıyor (${r.to}). Göndermeniz yeterli.`);
    if (form.closest('.wl-modal')) setTimeout(closeContactModal, 400);
}

function handleWhatsAppSend(button) {
    const form = button.closest('form');
    if (!form || !formIsValid(form)) { showToast('Lütfen ad soyad ve telefon alanlarını doldurun.'); return; }
    const r = composeRequest(form);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${r.subject}\n\n${r.body}`)}`, '_blank', 'noopener');
}

// old pages' forms (label studio steps keep their own handler in wellax-brand.js)
function handleModalFormSubmit(event) { handleMailFormSubmit(event); }
function handleInlineFormSubmit(event) { handleMailFormSubmit(event); }

function initNav() {
    const nav = document.getElementById('wx-nav');
    if (!nav) return;
    const overlay = document.body.getAttribute('data-nav') === 'overlay';
    const scrim = document.getElementById('wl-scrim');
    const drawer = document.getElementById('wx-drawer');
    const burger = document.getElementById('wx-burger');
    const totop = document.getElementById('wx-totop');
    const triggers = Array.from(nav.querySelectorAll('[data-mega]'));
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let openKey = '';
    let openTimer = 0;
    let closeTimer = 0;
    let lastY = window.scrollY;
    let ticking = false;

    const panel = (key) => document.getElementById(`mega-${key}`);
    const wake = (p) => {
        wakeCuts(p);
        p.querySelectorAll('img[data-src]').forEach((img) => { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); });
    };
    const setOpen = (key) => {
        if (openKey === key) return;
        openKey = key;
        triggers.forEach((t) => {
            const on = t.getAttribute('data-mega') === key;
            t.setAttribute('aria-expanded', String(on));
            t.classList.toggle('is-open', on);
            const p = panel(t.getAttribute('data-mega'));
            if (on) wake(p);
            p.classList.toggle('is-open', on);
        });
        nav.classList.toggle('is-mega', !!key);
        scrim.classList.toggle('is-open', !!key);
        sync();
    };
    const closeLater = () => { clearTimeout(openTimer); clearTimeout(closeTimer); closeTimer = setTimeout(() => setOpen(''), 180); };

    triggers.forEach((t) => {
        const key = t.getAttribute('data-mega');
        const p = panel(key);
        t.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse' || !fine.matches) return;
            clearTimeout(closeTimer);
            clearTimeout(openTimer);
            openTimer = setTimeout(() => setOpen(key), openKey ? 0 : 110);
        });
        t.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') closeLater(); });
        p.addEventListener('pointerenter', () => clearTimeout(closeTimer));
        p.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') closeLater(); });
        t.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || ((e.key === 'Enter' || e.key === ' ') && openKey !== key)) {
                e.preventDefault();
                setOpen(key);
                const first = p.querySelector('a');
                if (first) setTimeout(() => first.focus(), 30);
            }
        });
        // touch on a wide screen: the first tap opens the panel, the second follows the link
        t.addEventListener('click', (e) => {
            if (!fine.matches && openKey !== key) { e.preventDefault(); setOpen(key); }
        });
    });
    nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) setOpen(''); });
    scrim.addEventListener('click', () => setOpen(''));

    const sync = () => {
        ticking = false;
        const y = window.scrollY;
        nav.classList.toggle('is-top', overlay && y < 24 && !openKey);
        nav.classList.toggle('is-solid', !overlay || y >= 24 || !!openKey);
        // hide while reading down the page, come back on the way up
        const hide = y > 520 && y > lastY + 4 && !openKey && !document.body.classList.contains('is-locked');
        if (hide) nav.classList.add('is-hidden');
        else if (y < lastY - 4 || y < 520) nav.classList.remove('is-hidden');
        lastY = y;
        if (totop) totop.classList.toggle('is-visible', y > 700);
    };
    const requestSync = () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } };
    window.addEventListener('scroll', requestSync, { passive: true });
    window.addEventListener('resize', requestSync);
    sync();

    // mobile drawer
    const openDrawer = () => {
        setOpen('');
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        burger.setAttribute('aria-expanded', 'true');
        document.body.classList.add('is-locked');
        setTimeout(() => document.getElementById('wx-drawer-close').focus(), 60);
    };
    const closeDrawer = () => {
        if (!drawer.classList.contains('is-open')) return;
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        burger.setAttribute('aria-expanded', 'false');
        if (!document.getElementById('wx-modal').classList.contains('is-open')) document.body.classList.remove('is-locked');
        burger.focus();
    };
    burger.addEventListener('click', openDrawer);
    document.getElementById('wx-drawer-close').addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => {
        const toggle = e.target.closest('[data-drawer-toggle]');
        if (toggle) {
            const g = toggle.parentElement;
            const on = !g.classList.contains('is-open');
            g.classList.toggle('is-open', on);
            toggle.setAttribute('aria-expanded', String(on));
            return;
        }
        if (e.target.closest('a')) closeDrawer();
        if (e.target.closest('[data-contact]')) closeDrawer();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (document.getElementById('wx-modal').classList.contains('is-open')) { closeContactModal(); return; }
        if (drawer.classList.contains('is-open')) { closeDrawer(); return; }
        if (openKey) {
            const t = triggers.find((x) => x.getAttribute('data-mega') === openKey);
            setOpen('');
            if (t) t.focus();
        }
    });
    if (totop) totop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
}

function initGlass() {
    // category tiles and step tops get a glass pane here; on product cards the slanted frame
    // itself is the glass (wellax.css, .wx-card__frame)
    document.querySelectorAll('.wx-tile, .wx-step__top').forEach((el) => {
        if (!el.querySelector(':scope > .wx-glass')) el.insertAdjacentHTML('beforeend', '<span class="wx-glass" aria-hidden="true"></span>');
    });
}

/* ---------------------------------------------------------------------
   Başlıklar en fazla iki satır: h1-h3 ya da poster yazısı üç veya daha
   çok satıra kırılacaksa yazı boyutu iki satıra sığana kadar küçülür
   (CSS boyutunun en az %55'i). Ölçüm, başlığın bölünmemiş gizli bir
   kopyasında yapılır; GSAP SplitText satırlara bölmüş olsa da sonuç
   aynıdır. İlk ölçüm sayfanın kendi betikleri çizdikten hemen sonra, GSAP
   gelmeden yapılır; yazı tipleri yüklenince ve pencere genişliği
   değişince yinelenir (SplitText kendi bölmesini bundan sonra yapar).
   --------------------------------------------------------------------- */
const FIT_SEL = 'main h1, main h2, main h3, main .t-poster';
const FIT_SKIP = '.wx-poster__word, .wx-lineup__word, .wx-cta__word, [data-fit="off"]';
const fitSource = new WeakMap();
const fitBase = new WeakMap();

// distinct line boxes of the visible text (sr-only text is a 1 px box: left out)
function visualLines(el) {
    const tops = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim() || n.parentElement.closest('.sr-only')) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
            if (r.width >= 1 && !tops.some((t) => Math.abs(t - r.top) < r.height * 0.5)) tops.push(r.top);
        }
    }
    return tops.length;
}

function fitHeading(el) {
    if (el.matches(FIT_SKIP)) return;
    const split = !!el.querySelector('.wx-line');
    if (!split) fitSource.set(el, el.innerHTML); // not split: the live markup is the source
    const source = fitSource.get(el);
    if (source == null) return;
    const was = el.style.fontSize;
    applyFit(el, source);
    // lines split by wellax-motion.js at the old size are split again at the new one
    if (split && el.style.fontSize !== was && el._wxSplit) el._wxSplit.split();
}

function applyFit(el, source) {
    el.style.removeProperty('font-size');
    const cs = getComputedStyle(el);
    const base = parseFloat(cs.fontSize);
    if (!base || cs.display === 'none' || el.getBoundingClientRect().width < 2) return;
    fitBase.set(el, base);
    // a hidden copy beside it: same container, same inherited styles, same width
    const probe = el.cloneNode(false);
    probe.removeAttribute('id');
    probe.setAttribute('aria-hidden', 'true');
    probe.innerHTML = source;
    probe.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    Object.assign(probe.style, { position: 'absolute', left: '0', top: '0', width: cs.width, margin: '0', visibility: 'hidden', pointerEvents: 'none', animation: 'none', transition: 'none' });
    el.after(probe);
    const lines = (px) => { probe.style.fontSize = `${px}px`; return visualLines(probe); };
    let size = base;
    if (lines(base) > 2) {
        let lo = Math.max(14, base * 0.55);
        let hi = base;
        if (lines(lo) <= 2) {
            for (let i = 0; i < 8; i++) {
                const mid = (lo + hi) / 2;
                if (lines(mid) > 2) hi = mid; else lo = mid;
            }
        }
        size = lo;
    }
    probe.remove();
    if (size < base) el.style.fontSize = `${Math.floor(size * 10) / 10}px`;
}

function fitHeadings(root) {
    (root || document).querySelectorAll(FIT_SEL).forEach(fitHeading);
}

// One step smaller (3 %, not below the floor). GSAP SplitText can break a line a hair earlier than
// the browser does; wellax-motion.js calls this when its split of a fitted heading has three lines
// and splits again. False for headings the fit does not manage and at the floor.
function fitStep(el) {
    const base = fitBase.get(el);
    if (!base) return false;
    const floor = Math.max(14, base * 0.55);
    const now = parseFloat(getComputedStyle(el).fontSize);
    if (!(now > floor + 0.1)) return false;
    el.style.fontSize = `${Math.max(floor, Math.floor(now * 0.97 * 10) / 10)}px`;
    return true;
}

function initHeadingFit() {
    window.wxFitHeadings = fitHeadings;
    window.wxFitHeading = fitHeading;
    window.wxFitStep = fitStep;
    // after the page's own inline script has drawn its content, before GSAP can split a line
    Promise.resolve().then(() => fitHeadings());
    if (document.fonts) {
        document.fonts.addEventListener('loadingdone', () => fitHeadings());
        document.fonts.ready.then(() => fitHeadings());
    }
    // in the resize event itself, so the splits that follow (on the width change) use the new size
    let vw = window.innerWidth;
    window.addEventListener('resize', () => {
        if (window.innerWidth === vw) return;
        vw = window.innerWidth;
        fitHeadings();
    });
    document.addEventListener('wx:render', (e) => fitHeadings(e.detail && e.detail.grid));
}

/* ---------------------------------------------------------------------
   SSS: soru açılırken ve kapanırken yükseklik yumuşakça değişir, cevap
   hafifçe belirir. Klavye (Enter, Boşluk) aynı tıklama yolundan geçer;
   hareket azaltıldığında tarayıcının kendi aç/kapa davranışı kalır.
   Yarıda tıklanırsa o anki yükseklikten geri döner.
   --------------------------------------------------------------------- */
function initFaq() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ease = 'cubic-bezier(.22, .8, .16, 1)';
    document.querySelectorAll('.wx-faq details').forEach((d) => {
        const summary = d.querySelector(':scope > summary');
        if (!summary || d.hasAttribute('data-wx-faq')) return;
        d.setAttribute('data-wx-faq', '');
        let size = null;
        let fades = [];
        summary.addEventListener('click', (e) => {
            if (reduce.matches || typeof d.animate !== 'function') return;
            e.preventDefault();
            const body = [...d.children].filter((c) => c !== summary);
            // where it is now, also halfway through a previous animation
            const from = d.getBoundingClientRect().height;
            const shown = body.map((c) => getComputedStyle(c).opacity);
            if (size) size.cancel();
            fades.forEach((a) => a.cancel());
            const closing = d.open && !d.classList.contains('is-closing');
            d.classList.toggle('is-closing', closing);
            if (!closing) d.open = true;
            const cs = getComputedStyle(d);
            const frame = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
            const to = closing ? summary.getBoundingClientRect().height + frame : d.getBoundingClientRect().height;
            d.style.overflow = 'hidden';
            size = d.animate({ height: [`${from}px`, `${to}px`] }, { duration: closing ? 320 : 420, easing: ease });
            fades = body.map((c, i) => c.animate(
                closing ? { opacity: [shown[i], 0] } : { opacity: [shown[i] === '1' ? 0 : shown[i], 1], transform: ['translateY(-6px)', 'none'] },
                closing ? { duration: 200, easing: 'ease-out', fill: 'forwards' } : { duration: 380, delay: 70, easing: ease, fill: 'backwards' }
            ));
            const run = size;
            size.onfinish = () => {
                if (run !== size) return;
                if (closing) d.open = false;
                d.classList.remove('is-closing');
                d.style.overflow = '';
                fades.forEach((a) => a.cancel());
                size = null;
                fades = [];
            };
        });
    });
}

/* ---------------------------------------------------------------------
   Aurora: siyah bölümlerin arkasında yavaşça kayan beyaz ve gümüş ışık.
   Ekranda olmayan bölümlerde animasyon durur.
   --------------------------------------------------------------------- */
function initAurora() {
    const hosts = document.querySelectorAll('.sec--ink, .wx-phead, .wx-lineup, .wx-cta, .wx-foot');
    hosts.forEach((el) => {
        if (el.querySelector(':scope > .wx-aurora')) return;
        el.insertAdjacentHTML('afterbegin', '<div class="wx-aurora" aria-hidden="true"><i></i><i></i><i></i></div>');
        if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
        if (getComputedStyle(el).isolation !== 'isolate') el.style.isolation = 'isolate';
    });
    const layers = document.querySelectorAll('.wx-aurora');
    if (!('IntersectionObserver' in window)) { layers.forEach((a) => a.classList.add('is-live')); return; }
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('is-live', entry.isIntersecting));
    }, { rootMargin: '120px 0px' });
    layers.forEach((a) => io.observe(a));
}

function initReveal() {
    const els = document.querySelectorAll('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach((el) => io.observe(el));
}

function syncCountLabels() {
    document.querySelectorAll('[data-wx-count]').forEach((el) => {
        el.textContent = String(countProducts(el.getAttribute('data-wx-count')));
    });
}

function initWellaxShell(activePage) {
    document.documentElement.classList.add('js');
    const legacy = document.body.classList.contains('is-legacy');   // the label studio page keeps its v3 sections
    const navMount = document.getElementById('wx-nav-mount');
    const footMount = document.getElementById('wx-footer-mount');
    if (navMount) navMount.outerHTML = navHTML(activePage);
    if (footMount) footMount.outerHTML = footerHTML();
    document.body.insertAdjacentHTML('beforeend', drawerHTML(activePage) + modalHTML());

    hydrateIcons();
    hydrateCuts();
    syncCountLabels();
    initNav();
    initFaq();
    if (legacy) {
        initGlass();
        initAurora();
        initHeadingFit();
    }

    // Teklif formu penceresi: data-contact="Başlık" (+ data-contact-message, data-topic)
    const modal = document.getElementById('wx-modal');
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('[data-modal-close]')) closeContactModal();
    });
    document.addEventListener('click', (e) => {
        const wa = e.target.closest('[data-wa]');
        if (wa) { e.preventDefault(); handleWhatsAppSend(wa); return; }
        const trigger = e.target.closest('[data-contact]');
        if (!trigger) return;
        e.preventDefault();
        openContactModal(trigger.getAttribute('data-contact'), trigger.getAttribute('data-contact-message') || '', trigger.getAttribute('data-topic') || '');
    });
    document.querySelectorAll('form[data-mail-form], form[data-inline-form]').forEach((form) => form.addEventListener('submit', handleMailFormSubmit));
    document.addEventListener('input', (e) => {
        const f = e.target.closest && e.target.closest('.wl-field.is-invalid');
        if (f && String(e.target.value || '').trim()) f.classList.remove('is-invalid');
    });

    // v3 reveals belong to wellax-motion.js (label studio page); v4 pages reveal in site.js
    if (legacy && typeof window.loadWellaxMotion !== 'function') initReveal();

    // smooth in-page scrolling once the page has settled (see html.wx-smooth in the CSS)
    const smooth = () => setTimeout(() => document.documentElement.classList.add('wx-smooth'), 0);
    if (document.readyState === 'complete') smooth(); else window.addEventListener('load', smooth, { once: true });
}
