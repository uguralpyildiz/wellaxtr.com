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
    // ---------------- Sıvı grubu: yıkama, cila, jant ve iç temizlik ----------------
    {
        id: 1, group: 'sivi', category: 'sivi', short: 'Ecogreen',
        type: 'Yıkama köpüğü',
        name: 'Wx Eco Green Cilalı Araç Yıkama Köpüğü',
        packName: 'Ecogreen Shampoo',
        volume: '23 L', dilution: '1:60',
        specs: [['Hacim', '23 L'], ['Seyreltme', '1:60']],
        summary: 'Alkali bazlı konsantre köpük; dış yüzeyi fırça ve sünger kullanmadan temizler.',
        features: ['Alkali bazlı konsantre formül', 'Fırça ve sünger gerektirmeyen dış yüzey yıkama', '1:60 oranında seyreltilerek kullanılır'],
        images: ['wx-ecogreen.jpg', 'wx-ecogreen-2.jpg']
    },
    {
        id: 2, group: 'sivi', category: 'sivi', short: 'Extra Pink',
        type: 'Yıkama köpüğü',
        name: 'Wx Extra Pink Cilalı Araç Yıkama Köpüğü',
        packName: 'Extra Pink Shampoo',
        volume: '23 L', dilution: '1:60',
        specs: [['Hacim', '23 L'], ['Seyreltme', '1:60']],
        summary: 'Eco Green ile aynı yapıda, çözücülüğü artırılmış cilalı yıkama köpüğü.',
        features: ['Çözücülüğü artırılmış konsantre formül', 'Cilalı, fırçasız dış yüzey yıkama', '1:60 oranında seyreltilerek kullanılır'],
        images: ['wx-extra-pink.jpg']
    },
    {
        id: 8, group: 'sivi', category: 'sivi', short: 'Pink Foam',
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
        id: 20, group: 'sivi', category: 'sivi', short: 'Ultra Shampoo',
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
        id: 5, group: 'sivi', category: 'sivi', short: 'Wheel & Engine',
        type: 'Jant ve motor',
        name: 'Wx Wheel And Engine Jant Ve Motor Temizleyici',
        packName: 'Wx Wheel and Engine, Jant ve Motor Temizleyici',
        volume: '23 L', dilution: '1:3',
        specs: [['Hacim', '23 L'], ['Seyreltme', '1:3']],
        summary: 'Jant ve motor aksamındaki ağır kir için güçlü konsantre temizleyici.',
        features: ['Jant ve motor aksamı için', 'Ağır kire karşı güçlü konsantre formül', '1:3 oranında seyreltilerek kullanılır'],
        images: ['wx-wheel-engine.jpg']
    },
    {
        id: 21, group: 'sivi', category: 'sivi', short: 'Iron Remover',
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
        id: 6, group: 'sivi', category: 'sivi', short: 'Hızlı Cila',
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
        id: 4, group: 'sivi', category: 'sivi', short: 'Premium Detailing',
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
        id: 7, group: 'sivi', category: 'sivi', short: 'Detailing',
        type: 'İç temizlik',
        name: 'Wx Detailing Araç İçi Temizlik İlacı',
        packName: 'Wx Detailing, Araç İçi Temizleyici',
        volume: '23 L', dilution: '',
        specs: [['Hacim', '23 L'], ['Kullanım', 'Araç içi']],
        summary: 'Döşemedeki leke ve kire karşı yüksek çözücülük; yoğun kullanım için 23 L ambalaj.',
        features: ['Döşemedeki leke ve kire karşı yüksek çözücülük', 'Hijyen odaklı araç içi temizlik', 'Yıkama ve detay merkezleri için 23 L ambalaj'],
        images: ['wx-premium-detailing.jpg']
    },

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
    {
        id: 22, group: 'sivi', category: 'koku', short: 'Exclusive',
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
    'wx-wheel-engine': [871, 1100]
};

// Katalog filtreleri: etiketler ve ürün sayıları buradan üretilir
const CATALOG_FILTERS = {
    all: { label: 'Tümü', test: () => true },
    sivi: { label: 'Sıvı grubu', test: (p) => p.group === 'sivi' },
    aerosol: { label: 'Aerosol grubu', test: (p) => p.group === 'aerosol' },
    sprey: { label: 'Bakım spreyleri', test: (p) => p.category === 'sprey' },
    klima: { label: 'Klima bombaları', test: (p) => p.category === 'klima' },
    koku: { label: 'Ortam kokuları', test: (p) => p.category === 'koku' }
};

const CATEGORY_INFO = {
    sivi: { title: 'Sıvı grubu', desc: 'Yıkama köpükleri, hızlı cila, jant ve iç temizlik bidonları' },
    sprey: { title: 'Araç bakım spreyleri', desc: 'Lastik, torpido, motor, fren balata, cila ve yağlayıcı' },
    klima: { title: 'Klima bombaları', desc: 'Klima ve kabin için ortam tazeleme spreyleri' },
    koku: { title: 'Ortam ve geniş alan kokuları', desc: 'Showroom, servis, ofis ve otoparklar için kokular' }
};
const GROUP_LABELS = { sivi: 'Sıvı (bidon)', aerosol: 'Aerosol (sprey kutu)' };

// Vitrin ürünleri: anasayfa raflarında kendi gruplarının başında durur (sıvı: 2, 6, 1; aerosol: 17, 14, 29)
const HOME_SHOWCASE_IDS = [2, 17, 6, 14, 1, 29];
const MEGA_FEATURED_IDS = [2, 17, 14];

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
   Ürün kartı (fiyat yok): ürün eğik bir çerçevenin önünde durur, altında
   Wellax yazısı ve büyük ürün adı, iki parçalı etiket bilgi kutusunun üst
   çizgisine oturur. Kartın tamamı tek bağlantıdır (ürün adı); "İncele"
   yalnızca görsel ipucudur.
   --------------------------------------------------------------------- */
function productCardHTML(item, opts) {
    const lazy = !!(opts && opts.lazy);
    const href = productHref(item);
    const hasImage = !!productSlug(item);
    const badges = badgesHTML(item);
    const group = item.group === 'aerosol' ? 'Aerosol' : 'Sıvı';
    const specs = (item.specs || []).map((s) => `<div><dt>${escapeHTML(s[0])}</dt><dd>${escapeHTML(s[1])}</dd></div>`).join('');
    const media = hasImage
        ? `<span class="wx-card__floor" aria-hidden="true"></span>`
          + `<div class="wx-cutbox${isWide(item) ? ' is-wide' : ''}">${cutSVG(item, { decorative: true, lazy })}</div>`
        : noImageHTML();
    return `
<article class="wx-card">
    <div class="wx-card__stage">
        <span class="wx-card__hatch" aria-hidden="true"><i></i><i></i></span>
        <span class="wx-card__frame" aria-hidden="true"></span>
        ${media}${badges ? `<div class="wx-card__badges">${badges}</div>` : ''}
    </div>
    <div class="wx-card__body">
        <img class="wx-card__brand" src="assets/brand/wellax-script.svg" alt="" width="186" height="67" loading="lazy" decoding="async">
        <h3 class="wx-card__title"><a class="wx-card__link" href="${href}">${escapeHTML(item.short || item.name)}<span class="sr-only">, ${escapeHTML(item.name)}, İncele</span></a></h3>
        <div class="wx-card__info">
            <p class="wx-card__tag"><span>${group}</span><span>${escapeHTML(item.type)}</span></p>
            <p class="wx-card__summary">${escapeHTML(item.summary)}</p>
            <div class="wx-card__foot">
                ${specs ? `<dl class="wx-card__specs">${specs}</dl>` : ''}
                <span class="wx-card__go" aria-hidden="true">İncele ${icon('arrow-right', 'wx-ico--move')}</span>
            </div>
        </div>
    </div>
</article>`;
}

/* ---------------------------------------------------------------------
   Site kabuğu: üst menü, mega menü, mobil menü, alt bilgi, form penceresi
   --------------------------------------------------------------------- */
function navHTML(active) {
    const link = (href, key, label) => `<a href="${href}" class="wx-nav__link${active === key ? ' is-active' : ''}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
    const cats = Object.keys(CATEGORY_INFO).map((key) => `
        <a class="wx-mega__cat" href="urunler.html?cat=${key}">
            <strong>${CATEGORY_INFO[key].title}</strong>
            <span>${CATEGORY_INFO[key].desc}</span>
            <em>${countProducts(key)} ürün ${icon('arrow-right')}</em>
        </a>`).join('');
    const featured = MEGA_FEATURED_IDS.map(getProduct).filter(Boolean).map((item) => `
        <a class="wx-mega__card" href="${productHref(item)}">
            <div class="wx-mega__stage"><div class="wx-cutbox">${cutSVG(item, { decorative: true })}</div><span class="wx-glass" aria-hidden="true"></span></div>
            <div><p>${escapeHTML(item.type)}</p><h4>${escapeHTML(item.name)}</h4></div>
        </a>`).join('');
    return `
<header class="wx-nav" id="wx-nav">
    <div class="wrap wx-nav__bar">
        <a class="wx-nav__logo" href="index.html" aria-label="Wellax anasayfa">${logoHTML()}</a>
        <nav class="wx-nav__links" aria-label="Ana menü">
            ${link('index.html', 'anasayfa', 'Anasayfa')}
            <a href="urunler.html" id="wx-mega-trigger" class="wx-nav__link${active === 'urunler' ? ' is-active' : ''}" aria-expanded="false" aria-controls="wx-mega">Ürünlerimiz ${icon('chevron-down')}</a>
            ${link('destek.html', 'destek', 'Destek')}
            ${link('hakkimizda.html', 'hakkimizda', 'Hakkımızda')}
            ${link('iletisim.html', 'iletisim', 'İletişim')}
        </nav>
        <div class="wx-nav__end">
            <a class="wx-nav__phone" href="${PHONE_HREF}">${icon('phone')}<span>${PHONE_LABEL}</span></a>
            ${brandButtonHTML(active, 'wx-btn--sm')}
            <button type="button" class="wx-btn wx-btn--red wx-btn--sm wx-nav__contact" data-contact="Genel iletişim talebi">Bize ulaşın</button>
            <button type="button" class="wx-nav__burger" id="wx-burger" aria-label="Menüyü aç" aria-expanded="false" aria-controls="wx-drawer">${icon('menu')}</button>
        </div>
    </div>
    <div class="wx-mega" id="wx-mega">
        <div class="wrap wx-mega__inner">
            <div>
                <div class="wx-mega__cats">${cats}</div>
                <a class="wx-arrowlink wx-mega__all" href="urunler.html">Tüm ürünler (${catalogProducts.length}) <span class="wx-arrowlink__line" aria-hidden="true"></span></a>
            </div>
            <div class="wx-mega__feat">${featured}</div>
        </div>
    </div>
    <span class="wx-nav__progress" aria-hidden="true"></span>
</header>`;
}

// "Kendi markanı oluştur": the private-label page. A dark plate with a light that runs round its edge.
function brandButtonHTML(active, size) {
    const on = active === 'markani';
    return `<a class="wx-btn ${size || ''} wx-btn--brand${on ? ' is-active' : ''}" href="markani-olustur.html"${on ? ' aria-current="page"' : ''}><span class="wx-btn__beam" aria-hidden="true"></span><span>Kendi markanı oluştur</span></a>`;
}

function drawerHTML(active) {
    const items = [['index.html', 'anasayfa', 'Anasayfa'], ['urunler.html', 'urunler', 'Ürünlerimiz'], ['destek.html', 'destek', 'Destek'], ['hakkimizda.html', 'hakkimizda', 'Hakkımızda'], ['iletisim.html', 'iletisim', 'İletişim']];
    const cats = ['sivi', 'aerosol', 'sprey', 'klima', 'koku'].map((key) => `<a class="wx-chip" href="urunler.html?cat=${key}">${CATALOG_FILTERS[key].label} (${countProducts(key)})</a>`).join('');
    return `
<div class="wx-drawer on-ink" id="wx-drawer" role="dialog" aria-modal="true" aria-label="Menü">
    <div class="wx-drawer__top">
        ${logoHTML()}
        <button type="button" class="wx-drawer__close" id="wx-drawer-close" aria-label="Menüyü kapat">${icon('x')}</button>
    </div>
    <nav class="wx-drawer__nav" aria-label="Mobil menü">
        ${items.map((it) => `<a class="wx-drawer__link${active === it[1] ? ' is-active' : ''}" href="${it[0]}">${it[2]} ${icon('arrow-right')}</a>`).join('')}
    </nav>
    <div class="wx-drawer__cats">${cats}</div>
    <div class="wx-drawer__foot">
        <a class="wx-nav__phone" href="${PHONE_HREF}">${icon('phone')}<span>${PHONE_LABEL}</span></a>
        ${brandButtonHTML(active, 'wx-btn--block')}
        <button type="button" class="wx-btn wx-btn--red wx-btn--block" data-contact="Genel iletişim talebi">Bize ulaşın</button>
    </div>
</div>`;
}

function footerHTML() {
    const cat = (key, label) => `<a href="urunler.html?cat=${key}">${label}</a>`;
    return `
<footer class="wx-foot">
    <div class="wrap">
        <div class="wx-foot__top">
            <div class="wx-foot__brand">
                ${logoHTML('Wellax', true)}
                <p>%100 yerli üretim profesyonel araç yıkama, detay bakım ve aerosol çözümleri.</p>
                <div class="wx-foot__actions">
                    <a class="wx-btn wx-btn--red wx-btn--sm" href="iletisim.html?konu=bayilik#iletisim-formu">Bayilik başvurusu</a>
                    <img class="wx-foot__yerli" src="assets/yerli-uretim.png" alt="Yerli Üretim" width="111" height="44" loading="lazy">
                </div>
            </div>
            <div class="wx-foot__cols">
                <div class="wx-foot__col">
                    <h2 class="wx-foot__h">Ürünler</h2>
                    ${cat('sivi', 'Sıvı grubu')}${cat('sprey', 'Bakım spreyleri')}${cat('klima', 'Klima bombaları')}${cat('koku', 'Ortam kokuları')}
                    <a href="urunler.html">Tüm ürünler (${catalogProducts.length})</a>
                </div>
                <div class="wx-foot__col">
                    <h2 class="wx-foot__h">Kurumsal</h2>
                    <a href="hakkimizda.html">Hakkımızda</a>
                    <a href="destek.html">Destek ve teknik bilgi</a>
                    <a href="iletisim.html">İletişim</a>
                    <a href="iletisim.html?konu=bayilik#iletisim-formu">Bayilik</a>
                    <a href="markani-olustur.html">Kendi markanı oluştur</a>
                </div>
                <div class="wx-foot__col">
                    <h2 class="wx-foot__h">İletişim</h2>
                    <p>İnönü, Büyük Atatürk Cd. 17/A, 34750 Ataşehir/İstanbul</p>
                    <a href="${PHONE_HREF}">${PHONE_LABEL}</a>
                    <small>Pazartesi – Cuma 09:00–18:00<br>Cumartesi ve Pazar kapalı</small>
                </div>
            </div>
        </div>
        <div class="wx-foot__bottom"><span>© 2026 Wellax. Tüm hakları saklıdır.</span><span>%100 yerli üretim</span></div>
    </div>
    <div class="wx-foot__mark" aria-hidden="true">
        <svg viewBox="0 0 1857 665" focusable="false">
            <defs>
                <pattern id="foot-hatch" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="5" height="20" fill="#fff"/></pattern>
                <linearGradient id="foot-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
                <mask id="foot-logo-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1857" height="665"><image href="assets/brand/wellax-script-letters.svg" x="0" y="0" width="1857" height="665"/></mask>
            </defs>
            <g mask="url(#foot-logo-mask)">
                <rect width="1857" height="665" fill="url(#foot-fade)"/>
                <rect width="1857" height="665" fill="url(#foot-hatch)" fill-opacity=".22"/>
            </g>
        </svg>
    </div>
</footer>`;
}

function modalHTML() {
    return `
<div class="wx-modal" id="wx-modal" role="dialog" aria-modal="true" aria-labelledby="cm-title" aria-hidden="true">
    <div class="wx-modal__panel">
        <button type="button" class="wx-modal__close" data-modal-close aria-label="Kapat">${icon('x')}</button>
        ${logoHTML('')}
        <h2 class="t-h3" id="cm-title">Genel iletişim talebi</h2>
        <p>Bilgilerinizi bırakın; Wellax ekibi en kısa sürede size dönüş yapsın.</p>
        <form class="wx-form on-ink" id="cm-form">
            <div class="wx-field"><label for="cm-name">Ad soyad</label><input id="cm-name" name="name" type="text" required autocomplete="name"></div>
            <div class="wx-field"><label for="cm-phone">Telefon</label><input id="cm-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel"></div>
            <div class="wx-field"><label for="cm-message">Mesajınız</label><textarea id="cm-message" name="message" rows="4"></textarea></div>
            <button type="submit" class="wx-btn wx-btn--red wx-btn--block">Talebi gönder</button>
        </form>
    </div>
</div>
<div class="wx-toast" id="wx-toast" role="status" aria-live="polite">${icon('check')}<span id="wx-toast-text"></span></div>
<button type="button" class="wx-totop" id="wx-totop" aria-label="Sayfanın başına dön">${icon('arrow-up')}</button>`;
}

let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById('wx-toast');
    const text = document.getElementById('wx-toast-text');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), 4200);
}

let modalReturnFocus = null;
function openContactModal(title, message) {
    const modal = document.getElementById('wx-modal');
    if (!modal) return;
    modalReturnFocus = document.activeElement;
    document.getElementById('cm-title').textContent = title || 'Genel iletişim talebi';
    const msg = document.getElementById('cm-message');
    if (msg && typeof message === 'string') msg.value = message;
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

function handleModalFormSubmit(event) {
    event.preventDefault();
    event.target.reset();
    closeContactModal();
    showToast('Talebiniz alındı. Wellax ekibi en kısa sürede dönüş yapacaktır.');
}

function handleInlineFormSubmit(event) {
    event.preventDefault();
    event.target.reset();
    showToast('Formunuz başarıyla gönderildi. En kısa sürede iletişime geçeceğiz.');
}

function initNav() {
    const nav = document.getElementById('wx-nav');
    const totop = document.getElementById('wx-totop');
    const overlay = document.body.getAttribute('data-nav') === 'overlay';
    const trigger = document.getElementById('wx-mega-trigger');
    const mega = document.getElementById('wx-mega');
    const progress = nav.querySelector('.wx-nav__progress');
    const desktop = window.matchMedia('(min-width: 1081px)');
    let closeTimer = null;
    let openTimer = null;

    // Blurred scrim behind the open mega menu (click on it closes the menu: it is outside the nav)
    const scrim = document.createElement('div');
    scrim.className = 'wx-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scrim);

    // The bar itself stays put and solid black; scrolling only drives the progress line
    let ticking = false;
    const sync = () => {
        ticking = false;
        const y = Math.max(0, window.scrollY);
        const megaOpen = mega.classList.contains('is-open');
        nav.classList.toggle('is-top', overlay && y < 12 && !megaOpen);
        totop.classList.toggle('is-visible', y > 560);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
    };
    const requestSync = () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } };
    const openMega = () => {
        clearTimeout(closeTimer);
        mega.classList.add('is-open');
        nav.classList.add('is-open');
        scrim.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        sync();
    };
    const closeMega = () => {
        clearTimeout(closeTimer);
        clearTimeout(openTimer);
        mega.classList.remove('is-open');
        nav.classList.remove('is-open');
        scrim.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        sync();
    };

    const closeLater = () => { clearTimeout(closeTimer); closeTimer = setTimeout(closeMega, 180); };

    // Hover intent: the menu opens only when the pointer rests on "Ürünlerimiz" for a moment,
    // so sweeping across the bar never flashes the menu and the blurred scrim
    trigger.addEventListener('mouseenter', () => {
        if (!desktop.matches) return;
        clearTimeout(openTimer);
        if (mega.classList.contains('is-open')) { clearTimeout(closeTimer); return; }
        openTimer = setTimeout(openMega, 140);
    });
    trigger.addEventListener('mouseleave', () => { clearTimeout(openTimer); closeLater(); });
    mega.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    mega.addEventListener('mouseleave', closeLater);
    trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' && desktop.matches) {
            e.preventDefault();
            openMega();
            const first = mega.querySelector('a');
            if (first) first.focus();
        }
    });
    nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) closeMega(); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) closeMega(); });

    // Mobil menü
    const drawer = document.getElementById('wx-drawer');
    const burger = document.getElementById('wx-burger');
    const openDrawer = () => {
        drawer.classList.add('is-open');
        document.body.classList.add('is-locked');
        burger.setAttribute('aria-expanded', 'true');
        setTimeout(() => document.getElementById('wx-drawer-close').focus(), 40);
    };
    const closeDrawer = () => {
        if (!drawer.classList.contains('is-open')) return;
        drawer.classList.remove('is-open');
        document.body.classList.remove('is-locked');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
    };
    burger.addEventListener('click', openDrawer);
    document.getElementById('wx-drawer-close').addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => { if (e.target.closest('a')) closeDrawer(); });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (document.getElementById('wx-modal').classList.contains('is-open')) { closeContactModal(); return; }
        if (drawer.classList.contains('is-open')) { closeDrawer(); return; }
        if (mega.classList.contains('is-open')) { closeMega(); trigger.focus(); }
    });

    totop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', requestSync, { passive: true });
    window.addEventListener('resize', requestSync);
    sync();
}

/* ---------------------------------------------------------------------
   Cam efekti: ürün sahnelerinde sabit yansımalar + hover'da tek bir ışık
   geçişi (tamamı CSS). İmleci izleyen parlama, gölge, eğim ya da kayma yok.
   --------------------------------------------------------------------- */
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
    const navMount = document.getElementById('wx-nav-mount');
    const footMount = document.getElementById('wx-footer-mount');
    if (navMount) navMount.outerHTML = navHTML(activePage);
    if (footMount) footMount.outerHTML = footerHTML();
    document.body.insertAdjacentHTML('beforeend', drawerHTML(activePage) + modalHTML());

    hydrateIcons();
    hydrateCuts();
    syncCountLabels();
    initNav();
    initGlass();
    initAurora();
    initHeadingFit();
    initFaq();

    // Form penceresi
    const modal = document.getElementById('wx-modal');
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('[data-modal-close]')) closeContactModal();
    });
    document.getElementById('cm-form').addEventListener('submit', handleModalFormSubmit);
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-contact]');
        if (!trigger) return;
        e.preventDefault();
        openContactModal(trigger.getAttribute('data-contact'), trigger.getAttribute('data-contact-message') || '');
    });
    document.querySelectorAll('form[data-inline-form]').forEach((form) => form.addEventListener('submit', handleInlineFormSubmit));

    // The reveals belong to wellax-motion.js: GSAP drives them, or its static fallback calls
    // initReveal(). Only a page without the motion layer starts the CSS reveal here.
    if (typeof window.loadWellaxMotion !== 'function') initReveal();

    // smooth in-page scrolling once the page has settled (see html.wx-smooth in the CSS)
    const smooth = () => setTimeout(() => document.documentElement.classList.add('wx-smooth'), 0);
    if (document.readyState === 'complete') smooth(); else window.addEventListener('load', smooth, { once: true });
}

/* ---------------------------------------------------------------------
   Katalog (anasayfa vitrini + ürünler sayfası)
   --------------------------------------------------------------------- */
const catalogState = { filter: 'all', query: '', expanded: false, alwaysExpand: false, shownFilter: null };

function getFilteredProducts() {
    const filter = CATALOG_FILTERS[catalogState.filter] || CATALOG_FILTERS.all;
    const tokens = searchTokens(catalogState.query);
    return catalogProducts.filter((p) => filter.test(p) && tokens.every((t) => productHaystack(p).includes(t)));
}

function isCatalogCollapsible() {
    return !catalogState.alwaysExpand && catalogState.filter === 'all' && !catalogState.query.trim();
}

// On phones the filters are one row that scrolls sideways: to keep the chosen (or keyboard-focused)
// plate in view only the row is scrolled, never the page
function revealFilter(btn, { center = false, smooth = false } = {}) {
    const row = document.getElementById('catalog-filters');
    if (!row || !btn || row.scrollWidth <= row.clientWidth + 1) return;
    const r = row.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const pad = 24;
    let d = 0;
    if (center) d = (b.left + b.width / 2) - (r.left + r.width / 2);
    else if (b.left < r.left + pad) d = b.left - (r.left + pad);
    else if (b.right > r.right - pad) d = b.right - (r.right - pad);
    if (Math.abs(d) < 1) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({ left: row.scrollLeft + d, behavior: smooth && !still ? 'smooth' : 'auto' });
}

function syncFilterButtons() {
    let active = null;
    document.querySelectorAll('#catalog-filters [data-filter]').forEach((btn) => {
        const key = btn.getAttribute('data-filter');
        if (!hasCatalogFilter(key)) return;
        if (!btn.dataset.ready) {
            btn.innerHTML = `${CATALOG_FILTERS[key].label} <span class="wx-filter__n">(${countProducts(key)})</span>`;
            btn.dataset.ready = '1';
        }
        const on = key === catalogState.filter;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) active = btn;
    });
    // a new choice (or the first render, e.g. urunler.html?cat=koku) brings its plate into view
    if (active && catalogState.filter !== catalogState.shownFilter) {
        revealFilter(active, { center: true, smooth: catalogState.shownFilter !== null });
        catalogState.shownFilter = catalogState.filter;
    }
}

function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const matches = getFilteredProducts();
    const collapsible = isCatalogCollapsible();
    let list = matches;
    if (collapsible && !catalogState.expanded) {
        list = HOME_SHOWCASE_IDS.map(getProduct).filter(Boolean);
    }
    // Same cards as on screen (e.g. typing "sp" → "spr" keeps the same results): leave the grid
    // alone, so it neither flickers nor replays its entrance on every keystroke
    const key = list.map((p) => p.id).join(',');
    const changed = key !== grid.dataset.shown;
    if (changed) {
        grid.innerHTML = list.map((p) => productCardHTML(p)).join('');
        grid.dataset.shown = key;
    }
    grid.classList.toggle('is-hidden', matches.length === 0);

    const empty = document.getElementById('catalog-empty');
    if (empty) empty.classList.toggle('is-hidden', matches.length > 0);

    const status = document.getElementById('catalog-status');
    if (status) status.textContent = matches.length ? `${list.length} ürün gösteriliyor` : 'Aramanızla eşleşen ürün bulunamadı';

    // home page: under the showcase a link leads to the full catalogue (urunler.html)
    const band = document.getElementById('catalog-toggle-band');
    if (band) {
        band.classList.toggle('is-hidden', !collapsible);
        const text = document.getElementById('toggle-all-products-text');
        if (text) text.textContent = `Tüm ürünleri gör (${catalogProducts.length})`;
    }
    syncFilterButtons();
    // let the motion layer animate the new cards and re-measure the page
    if (changed) document.dispatchEvent(new CustomEvent('wx:render', { detail: { grid } }));
}

function setCatalogFilter(key, alwaysExpand) {
    if (!hasCatalogFilter(key)) key = 'all';
    catalogState.filter = key;
    if (typeof alwaysExpand === 'boolean') catalogState.alwaysExpand = catalogState.alwaysExpand || alwaysExpand;
    if (catalogState.alwaysExpand && window.history && history.replaceState) {
        const url = new URL(location.href);
        if (key === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', key);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    renderCatalog();
}

function resetCatalogFilters() {
    catalogState.query = '';
    const input = document.getElementById('catalog-search');
    if (input) input.value = '';
    setCatalogFilter('all');
}

// Eski site adresleri (?product=N) doğrudan ürün sayfasına gider
function redirectLegacyProduct() {
    const id = Number(new URLSearchParams(location.search).get('product'));
    if (!id || !getProduct(id)) return false;
    location.replace(`urun.html?id=${id}`);
    return true;
}

function initCatalogPage(alwaysExpand) {
    if (redirectLegacyProduct()) return;
    const params = new URLSearchParams(location.search);
    catalogState.alwaysExpand = !!alwaysExpand;
    const cat = params.get('cat');
    if (cat && hasCatalogFilter(cat)) catalogState.filter = cat;
    const q = params.get('q');
    const input = document.getElementById('catalog-search');
    if (q) { catalogState.query = q; if (input) input.value = q; }

    const filters = document.getElementById('catalog-filters');
    if (filters) {
        filters.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-filter]');
            if (btn) setCatalogFilter(btn.getAttribute('data-filter'));
        });
        // The strip can change size after the first reveal: the web font arrives (wider plates), the
        // window is resized or the phone is turned into the one-row layout. Until the visitor moves the
        // strip themselves (or tabs through it), the chosen plate stays centred; choosing a plate
        // starts this over.
        let touched = false;
        // Tab with a keyboard: after the browser's own scrolling, nudge a half-hidden plate into view.
        // Keyboard focus only: a tap or click focuses the plate too, and its click centres it.
        filters.addEventListener('focusin', (e) => {
            const btn = e.target.closest('[data-filter]');
            if (!btn || !btn.matches(':focus-visible')) return;
            touched = true;
            requestAnimationFrame(() => revealFilter(btn, { smooth: true }));
        });
        ['pointerdown', 'touchstart', 'wheel'].forEach((type) => filters.addEventListener(type, () => { touched = true; }, { passive: true }));
        filters.addEventListener('click', () => { touched = false; });
        const recentre = () => {
            const active = filters.querySelector('.is-active');
            if (!touched && active) revealFilter(active, { center: true });
        };
        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(() => requestAnimationFrame(recentre));
            ro.observe(filters);
            filters.querySelectorAll('[data-filter]').forEach((btn) => ro.observe(btn));
        }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(recentre);
    }
    if (input) {
        let t = null;
        input.addEventListener('input', () => {
            clearTimeout(t);
            t = setTimeout(() => { catalogState.query = input.value; renderCatalog(); }, 120);
        });
    }
    renderCatalog();
}

/* ---------------------------------------------------------------------
   Ürün rafları (anasayfa, heronun altı): sıvı ve aerosol grupları iki ayrı
   rafta. Raf yatay kayar: oklar, fareyle sürükleme, dokunma ve klavye; altında
   konum çubuğu. Aerosol rafının sekmeleri rafı alt gruba göre yerinde süzer.
   İlk kartların görselleri hemen, ekran dışındakiler raf görününce iner.
   Plakanın hareketi (sıvı: dalga ve kabarcık, aerosol: sprey buğusu) yalnızca
   raf ekrandayken oynar; hareket azaltmada durur (CSS).
   --------------------------------------------------------------------- */
const SHELF_TABS = ['all', 'sprey', 'klima', 'koku']; // aerosol rafı: CATALOG_FILTERS anahtarları
const SHELF_EAGER = 4;                                 // görseli hemen inen ilk kart sayısı

// Grubun ürünleri: vitrin ürünleri başta, sonra katalog sırası (sort kararlıdır)
function shelfProducts(group, tab) {
    const rank = (p) => {
        const i = HOME_SHOWCASE_IDS.indexOf(p.id);
        return i < 0 ? HOME_SHOWCASE_IDS.length : i;
    };
    return catalogProducts
        .filter((p) => p.group === group && (!tab || tab === 'all' || CATALOG_FILTERS[tab].test(p)))
        .sort((a, b) => rank(a) - rank(b));
}

// Tekrarlanabilir rastgelelik (mulberry32): kabarcıklar ve damlalar her açılışta aynı yerde
function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), s | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Sıvı: iki dalga katmanı (iki kat genişlikte, yarısı kadar kayınca dikişsiz döner) ve yükselen kabarcıklar
function liquidFxHTML(rand) {
    const wave = (base, lift) => {
        let d = `M0 ${base} Q150 ${base - lift} 300 ${base}`;
        for (let x = 600; x <= 2400; x += 300) d += ` T${x} ${base}`;
        return d;
    };
    const layer = (cls, d, edge) => `<svg class="wx-fx-liquid__wave ${cls}" viewBox="0 0 2400 100" preserveAspectRatio="none" focusable="false">`
        + `<path d="${d} V100 H0Z"/>${edge ? `<path class="wx-fx-liquid__edge" d="${d}"/>` : ''}</svg>`;
    let bubbles = '';
    for (let i = 0; i < 10; i++) {
        const t = 5 + rand() * 5;
        bubbles += `<i style="--x:${(3 + rand() * 94).toFixed(1)}%;--s:${(4 + rand() * 6).toFixed(1)}px;--y:${rand().toFixed(2)};--t:${t.toFixed(2)}s;--dl:${(-rand() * t).toFixed(2)}s"></i>`;
    }
    return layer('is-back', wave(38, -12), false) + layer('is-front', wave(30, 12), true)
        + `<span class="wx-fx-liquid__bubbles">${bubbles}</span>`;
}

// Aerosol: sağ üstteki memeden sola açılan koni, içinde damlacıklar (memeye yakın ve eksende
// sık) ve koninin ucunda yavaşça dağılan buğu
function mistFxHTML(rand) {
    let drops = '';
    for (let i = 0; i < 64; i++) {
        const t = 2.2 + rand() * 2.6;
        const spread = (rand() + rand() - 1) * 34;   // degrees off the axis, most near it
        const reach = 0.12 + Math.pow(rand(), 1.5) * 0.88;
        drops += `<i style="--a:${(180 + spread).toFixed(1)}deg;--k:${reach.toFixed(2)};--s:${(1.1 + rand() * 2.2).toFixed(1)}px;--t:${t.toFixed(2)}s;--dl:${(-rand() * t).toFixed(2)}s"></i>`;
    }
    let fog = '';
    [[50, 2, 280], [62, 26, 220], [38, 18, 340]].forEach(([x, y, s]) => {
        const t = 8 + rand() * 5;
        fog += `<i style="--x:${x}%;--y:${y}%;--s:${s}px;--t:${t.toFixed(2)}s;--dl:${(-rand() * t).toFixed(2)}s"></i>`;
    });
    return `<span class="wx-fx-mist__cone"></span><span class="wx-fx-mist__fog">${fog}</span><span class="wx-fx-mist__jet">${drops}</span>`;
}

function initShelf(shelf) {
    const group = shelf.getAttribute('data-shelf');
    const rail = shelf.querySelector('[data-shelf-rail]');
    if (!rail || rail.dataset.ready || !CATALOG_FILTERS[group]) return;
    rail.dataset.ready = '1';
    const fx = shelf.querySelector('[data-shelf-fx]');
    const tabsBox = shelf.querySelector('[data-shelf-tabs]');
    const status = shelf.querySelector('[data-shelf-status]');
    const prev = shelf.querySelector('[data-shelf-prev]');
    const next = shelf.querySelector('[data-shelf-next]');
    const arrows = shelf.querySelector('[data-shelf-arrows]');
    const bar = shelf.querySelector('[data-shelf-bar]');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const behavior = () => (still.matches ? 'auto' : 'smooth');
    let tab = 'all';
    let awake = false;
    let raf = 0;

    if (fx) {
        const rand = seededRandom(group === 'sivi' ? 11 : 23);
        fx.classList.add(group === 'sivi' ? 'wx-fx-liquid' : 'wx-fx-mist');
        fx.innerHTML = group === 'sivi' ? liquidFxHTML(rand) : mistFxHTML(rand);
    }

    // arrows and the position bar follow the scroll; both hide when every card fits
    const update = () => {
        raf = 0;
        const max = rail.scrollWidth - rail.clientWidth;
        const fits = max <= 2;
        if (arrows) arrows.hidden = fits;
        if (bar) bar.hidden = fits;
        if (prev) prev.disabled = rail.scrollLeft <= 2;
        if (next) next.disabled = rail.scrollLeft >= max - 2;
        if (bar && !fits) {
            bar.style.setProperty('--w', (rail.clientWidth / rail.scrollWidth).toFixed(4));
            bar.style.setProperty('--p', Math.min(1, Math.max(0, rail.scrollLeft / max)).toFixed(4));
        }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    const wake = () => {
        if (awake) return;
        awake = true;
        wakeCuts(rail);
    };

    const render = () => {
        const items = shelfProducts(group, tab);
        rail.innerHTML = items.map((p, i) => `<li class="wx-shelf__item">${productCardHTML(p, { lazy: !awake && i >= SHELF_EAGER })}</li>`).join('');
        rail.scrollLeft = 0;
        queue();
        return items.length;
    };

    if (tabsBox) {
        tabsBox.innerHTML = SHELF_TABS.map((key) => {
            const n = shelfProducts(group, key).length;
            const label = key === 'all' ? 'Tümü' : CATALOG_FILTERS[key].label;
            return n ? `<button type="button" class="wx-filter" data-shelf-tab="${key}" aria-pressed="false">${label} <span class="wx-filter__n">(${n})</span></button>` : '';
        }).join('');
        const sync = () => tabsBox.querySelectorAll('[data-shelf-tab]').forEach((btn) => {
            const on = btn.getAttribute('data-shelf-tab') === tab;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        tabsBox.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-shelf-tab]');
            if (!btn || btn.getAttribute('data-shelf-tab') === tab) return;
            tab = btn.getAttribute('data-shelf-tab');
            sync();
            const n = render();
            if (status) status.textContent = `${n} ürün gösteriliyor`;
            // let the motion layer bring the new cards in
            document.dispatchEvent(new CustomEvent('wx:render', { detail: { grid: rail } }));
        });
        // the catalogue's sub-group links work here too: index.html?cat=klima
        const cat = new URLSearchParams(location.search).get('cat');
        if (cat && SHELF_TABS.includes(cat) && shelfProducts(group, cat).length) tab = cat;
        sync();
    }
    render();

    // one step is one card and its gap; the arrows turn a page of whole cards
    const step = () => {
        const items = rail.children;
        return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : rail.clientWidth;
    };
    const lead = () => (rail.firstElementChild ? rail.firstElementChild.offsetLeft : 0);
    const page = (dir) => {
        const s = step();
        const per = Math.max(1, Math.floor((rail.clientWidth - 2 * lead() + s * 0.15) / s));
        rail.scrollBy({ left: dir * per * s, behavior: behavior() });
    };
    if (prev) prev.addEventListener('click', () => page(-1));
    if (next) next.addEventListener('click', () => page(1));

    // mouse drag (touch and trackpads scroll natively); the rail settles on the nearest card, and a
    // short flick still moves one card. A drag that started on a card does not open it.
    let drag = null;
    let swallowClick = false;
    rail.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { id: e.pointerId, x: e.clientX, left: rail.scrollLeft, moved: false };
    });
    rail.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved) {
            if (Math.abs(dx) < 6) return;
            drag.moved = true;
            rail.classList.add('is-dragging');
            try { rail.setPointerCapture(drag.id); } catch (err) { /* the pointer is gone */ }
        }
        rail.scrollLeft = drag.left - dx;
    });
    const endDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const { moved, left, x } = drag;
        drag = null;
        if (!moved) return;
        swallowClick = true;
        setTimeout(() => { swallowClick = false; }, 0);
        const s = step();
        const dx = e.clientX - x;
        let to = Math.round(rail.scrollLeft / s);
        if (to === Math.round(left / s) && Math.abs(dx) > 48) to += dx < 0 ? 1 : -1;
        rail.scrollTo({ left: Math.max(0, to * s), behavior: behavior() });
        let done = false;
        const release = () => { if (!done) { done = true; rail.classList.remove('is-dragging'); } };
        rail.addEventListener('scrollend', release, { once: true });
        setTimeout(release, 700);
    };
    rail.addEventListener('pointerup', endDrag);
    rail.addEventListener('pointercancel', endDrag);
    rail.addEventListener('click', (e) => { if (swallowClick) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener('dragstart', (e) => e.preventDefault());

    rail.addEventListener('scroll', () => { wake(); queue(); }, { passive: true });
    window.addEventListener('resize', queue);
    // on screen (or about to be): the plate moves and the remaining pictures come down
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => entries.forEach((entry) => {
            shelf.classList.toggle('is-live', entry.isIntersecting);
            if (entry.isIntersecting) wake();
        }), { rootMargin: '0px 0px 25% 0px' }).observe(shelf);
    } else {
        shelf.classList.add('is-live');
        wake();
    }
}

function initShelves() {
    if (redirectLegacyProduct()) return;
    document.querySelectorAll('[data-shelf]').forEach(initShelf);
}

/* ---------------------------------------------------------------------
   Seyreltme hesaplayıcı (anasayfa, "Wellax'ın farkı" bento)
   Katalogda seyreltmesi tam olarak "1:N" olan konsantreler listelenir;
   1:N = 1 ölçü ürüne N ölçü su. Oranlar ve ambalaj hacimleri yalnızca
   katalog verisinden gelir. Oran çubuğu: 1 beyaz (ürün) + N soluk (su).
   --------------------------------------------------------------------- */
const TR_NUMBER = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });

function doseProducts() {
    return catalogProducts
        .map((item) => ({ item, m: /^1:(\d+)$/.exec(String(item.dilution || '').trim()) }))
        .filter((d) => d.m && Number(d.m[1]) > 0)
        .map((d) => ({ item: d.item, n: Number(d.m[1]) }))
        .sort((a, b) => b.n - a.n);
}

// 166,7 ml → "167 ml"; 3.333 ml → "3,33 L"; 16.667 ml → "16,7 L"
function doseAmount(ml) {
    const whole = Math.round(ml);
    if (whole < 1000) return { num: TR_NUMBER.format(whole), unit: 'ml', spoken: `${TR_NUMBER.format(whole)} mililitre` };
    const step = ml < 10000 ? 100 : 10;
    const l = Math.round((ml / 1000) * step) / step;
    return { num: TR_NUMBER.format(l), unit: 'L', spoken: `${TR_NUMBER.format(l)} litre` };
}

// "23 L" → 23 (one plain litre value only; "23 L / 5 L" or "600 ml" → null)
function packLitres(item) {
    const m = /^(\d+(?:[.,]\d+)?)\s*L$/i.exec(String(item.volume || '').trim());
    return m ? Number(m[1].replace(',', '.')) : null;
}

function initDoseCalc() {
    const root = document.getElementById('dose-calc');
    if (!root) return;
    const part = (name) => root.querySelector(`[data-dose="${name}"]`);
    const list = doseProducts();
    const opts = part('opts');
    const range = document.getElementById('dose-water');
    if (!list.length || !opts || !range) {
        root.querySelectorAll('.wx-dose__ui').forEach((el) => { el.hidden = true; });
        return;
    }

    opts.innerHTML = list.map((d, i) => `
        <label class="wx-dose__opt">
            <input type="radio" name="dose-product" value="${d.item.id}"${i === 0 ? ' checked' : ''}>
            <span><b>${escapeHTML(d.item.short)}</b><em aria-hidden="true">1:${d.n}</em><span class="sr-only">, 1 ölçü ürüne ${d.n} ölçü su</span></span>
        </label>`).join('');

    let current = list[0];
    let liveTimer = 0;
    const amountBox = root.querySelector('.wx-dose__amount');
    const bar = part('bar');
    const yieldText = part('yield');
    const live = part('live');

    // the ratio as hatch: one white bar, then one faint bar per part of water (redrawn on a new product)
    const paintProduct = (animate) => {
        const n = current.n;
        bar.classList.toggle('is-fine', n > 24);
        bar.style.setProperty('--step', `${(320 / (n + 1)).toFixed(1)}ms`);
        bar.innerHTML = Array.from({ length: n + 1 }, (_, i) => `<i${i === 0 ? ' class="is-prod"' : ''} style="--i:${i}"></i>`).join('');
        part('part').textContent = '1 ölçü ürün';
        part('water-parts').textContent = `${n} ölçü su`;
        const pack = current.item.group === 'sivi' ? packLitres(current.item) : null;
        yieldText.hidden = !pack;
        yieldText.textContent = pack ? `Bir ${TR_NUMBER.format(pack)} L bidondan ${TR_NUMBER.format(pack * (n + 1))} L kullanıma hazır karışım.` : '';
        // the link reads "Ürün sayfası" next to the product name; screen readers hear the name first
        part('link').href = productHref(current.item);
        part('link-name').textContent = `${current.item.short} `;
        part('name').textContent = current.item.short;
        if (animate) {
            [bar, amountBox].forEach((el) => { el.classList.remove('is-anim'); void el.offsetWidth; el.classList.add('is-anim'); });
        }
    };

    const paintAmount = (announce) => {
        const litres = Number(range.value);
        const min = Number(range.min);
        const max = Number(range.max);
        const amount = doseAmount((litres * 1000) / current.n);
        const water = TR_NUMBER.format(litres);
        range.style.setProperty('--f', ((litres - min) / (max - min)).toFixed(4));
        range.setAttribute('aria-valuetext', `${water} litre`);
        part('water').textContent = `${water} L`;
        part('for').textContent = `${water} L su için`;
        part('num').textContent = amount.num;
        part('unit').textContent = amount.unit;
        // one calm announcement once the value rests (not one per arrow key or drag step)
        if (announce) {
            clearTimeout(liveTimer);
            liveTimer = setTimeout(() => { live.textContent = `${water} litre su için ${amount.spoken} ${current.item.short}.`; }, 450);
        }
    };

    opts.addEventListener('change', (e) => {
        const next = list.find((d) => String(d.item.id) === e.target.value);
        if (!next || next === current) return;
        current = next;
        paintProduct(true);
        paintAmount(true);
    });
    range.addEventListener('input', () => paintAmount(true));

    paintProduct(false);
    paintAmount(false);
}

/* ---------------------------------------------------------------------
   Ürün poster sayfası (urun.html?id=N)
   --------------------------------------------------------------------- */
function splitPosterWord(text) {
    const words = text.split(' ');
    if (words.length < 2 || text.length <= 8) return [text];
    let best = [text];
    let bestMax = Infinity;
    for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(' ');
        const b = words.slice(i).join(' ');
        const m = Math.max(a.length, b.length);
        if (m < bestMax) { bestMax = m; best = [a, b]; }
    }
    return best;
}

function fitPosterWord(el) {
    if (!el) return;
    const box = el.parentElement;
    el.style.fontSize = '100px';
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h) return;
    const maxW = box.clientWidth * 0.97;
    const maxH = box.clientHeight * 0.92;
    const size = Math.max(48, Math.min((100 * maxW) / w, (100 * maxH) / h, 440));
    el.style.fontSize = `${size.toFixed(1)}px`;
}

function calloutHTML(side, y, label, value) {
    return `<div class="wx-callout wx-callout--${side}" style="--y:${y}%"><span class="wx-callout__line" aria-hidden="true"></span><span class="wx-callout__text"><b>${escapeHTML(label)}</b><span>${escapeHTML(value)}</span></span></div>`;
}

/* ---------------------------------------------------------------------
   Uygulama galerisi (anasayfa). Kartlar yatay kayar, etkin kart ortada durur (CSS scroll-snap).
   Etkin kartın videosu bölüm ekrandayken sessiz ve döngüde oynar, diğerleri durur. Her karta
   --d yazılır (0 ortada, 1 bir kart ötede): CSS kartı buna göre küçültür, karartır, renksizleştirir.
   Hareketi azalt ya da veri tasarrufu açıksa videolar kendiliğinden başlamaz (oynat düğmesi kalır).
   Fareyle sürüklenir; oklar, noktalar ve klavye (← → Home End) de kartı ortaya getirir.
   --------------------------------------------------------------------- */
function initGallery() {
    const track = document.querySelector('[data-gal-track]');
    if (!track || track.dataset.ready) return;
    track.dataset.ready = '1';
    const section = track.closest('section') || document.body;
    const slides = Array.from(track.children);
    if (!slides.length) return;
    const cards = slides.map((li) => li.querySelector('.wx-gal__card'));
    const videos = slides.map((li) => li.querySelector('video'));
    const prev = section.querySelector('[data-gal-prev]');
    const next = section.querySelector('[data-gal-next]');
    const arrows = section.querySelector('[data-gal-arrows]');
    const dotsBox = section.querySelector('[data-gal-dots]');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const autoplay = () => !still.matches && !saveData;
    let active = -1;
    let inView = false;
    let soundOn = false;
    let measureRaf = 0;
    let tickRaf = 0;
    let startTimer = 0;
    let geom = null;

    // video controls; the browser's own controls stay only without this script
    slides.forEach((li, i) => {
        const v = videos[i];
        if (!v) { li.style.setProperty('--p', '1'); return; }
        v.removeAttribute('controls');
        v.defaultMuted = true;
        v.muted = true;
        v.setAttribute('tabindex', '-1');
        cards[i].insertAdjacentHTML('beforeend',
            '<span class="wx-gal__bar" aria-hidden="true"><i></i></span>'
            + '<div class="wx-gal__tools">'
            + `<button type="button" class="wx-gal__tool" data-gal-sound aria-pressed="false" aria-label="Sesi aç">${icon('volume-off')}</button>`
            + `<button type="button" class="wx-gal__tool" data-gal-full aria-label="Tam ekran izle">${icon('expand')}</button>`
            + '</div>'
            + `<button type="button" class="wx-gal__play" data-gal-play aria-label="Videoyu oynat">${icon('play')}</button>`);
        const playBtn = cards[i].querySelector('[data-gal-play]');
        const mark = (playing) => {
            cards[i].classList.toggle('is-playing', playing);
            playBtn.innerHTML = icon(playing ? 'pause' : 'play');
            playBtn.setAttribute('aria-label', playing ? 'Videoyu durdur' : 'Videoyu oynat');
        };
        v.addEventListener('play', () => { mark(true); if (i === active) startTick(); });
        v.addEventListener('pause', () => mark(false));
        // the native controls of the full-screen player can change the sound: follow them
        v.addEventListener('volumechange', () => { if (i === active && v.muted === soundOn) syncSound(!v.muted); });
    });

    if (dotsBox) {
        dotsBox.innerHTML = slides.map((li, i) => {
            const title = (li.querySelector('.wx-gal__title') || {}).textContent || '';
            return `<button type="button" class="wx-gal__dot" aria-label="${i + 1}. içerik: ${escapeHTML(title.trim())}"><i></i></button>`;
        }).join('');
    }
    const dots = dotsBox ? Array.from(dotsBox.children) : [];
    dots.forEach((dot, i) => {
        if (!videos[i]) dot.style.setProperty('--p', '1');
        dot.addEventListener('click', () => goTo(i));
    });
    if (arrows) arrows.hidden = false;
    if (prev) prev.addEventListener('click', () => goTo(active - 1));
    if (next) next.addEventListener('click', () => goTo(active + 1));

    function readGeom() {
        const widths = slides.map((li) => li.offsetWidth);
        geom = { gap: parseFloat(getComputedStyle(track).columnGap) || 0, min: Math.min(...widths) };
    }

    // distance of every card from the centre line → --d, and the nearest card becomes active
    function measure() {
        measureRaf = 0;
        if (!geom) readGeom();
        const r = track.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        let best = 0;
        let bestDist = Infinity;
        slides.forEach((li, i) => {
            const b = li.getBoundingClientRect();
            const dist = Math.abs(b.left + b.width / 2 - cx);
            const d = Math.min(1, dist / (b.width / 2 + geom.gap + geom.min / 2));
            li.style.setProperty('--d', d < 0.005 ? '0' : d.toFixed(3));
            if (dist < bestDist) { bestDist = dist; best = i; }
        });
        setActive(best);
    }
    const queueMeasure = () => { if (!measureRaf) measureRaf = requestAnimationFrame(measure); };

    function setActive(i) {
        if (i === active) return;
        const old = active;
        active = i;
        slides.forEach((li, k) => li.classList.toggle('is-active', k === i));
        dots.forEach((dot, k) => {
            dot.classList.toggle('is-active', k === i);
            if (k === i) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
        });
        if (prev) prev.disabled = i === 0;
        if (next) next.disabled = i === slides.length - 1;
        // the card that left stops at once and autoplays again when it comes back; the new one
        // starts once the scroll settles (a fling passes several cards)
        const left = videos[old];
        if (left) { left.dataset.state = ''; if (!left.paused) left.pause(); }
        clearTimeout(startTimer);
        startTimer = setTimeout(syncPlayback, old < 0 ? 0 : 160);
    }

    function goTo(i, smooth = true) {
        i = Math.max(0, Math.min(slides.length - 1, i));
        const r = track.getBoundingClientRect();
        const b = slides[i].getBoundingClientRect();
        const delta = b.left + b.width / 2 - (r.left + r.width / 2);
        if (Math.abs(delta) < 1) { queueMeasure(); return; }
        track.scrollTo({ left: track.scrollLeft + delta, behavior: smooth && !still.matches ? 'smooth' : 'auto' });
    }

    // playback: state '' follows autoplay, 'play' was started by hand, 'hold' was paused by hand
    function play(i, byHand) {
        const v = videos[i];
        if (!v) return;
        if (byHand) v.dataset.state = 'play';
        v.muted = !soundOn;
        const run = v.play();
        if (run && run.catch) {
            run.catch(() => {
                // sound refused before any gesture: retry silently; refused again (power saving): the play plate stays
                if (!v.muted) { syncSound(false); v.muted = true; v.play().catch(() => {}); }
            });
        }
    }

    function syncPlayback() {
        videos.forEach((v, i) => {
            if (!v) return;
            const state = v.dataset.state || '';
            const want = i === active && inView && !document.hidden && (state === 'play' || (state === '' && autoplay()));
            if (want) { if (v.paused) play(i); } else if (!v.paused) v.pause();
        });
    }

    function syncSound(on) {
        soundOn = on;
        section.querySelectorAll('[data-gal-sound]').forEach((btn) => {
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            btn.setAttribute('aria-label', on ? 'Sesi kapat' : 'Sesi aç');
            btn.innerHTML = icon(on ? 'volume' : 'volume-off');
        });
    }

    function toggleSound() {
        syncSound(!soundOn);
        const v = videos[active];
        if (!v) return;
        v.muted = !soundOn;
        if (soundOn && v.paused) play(active, true);
    }

    function fullScreen(i) {
        const v = videos[i];
        if (!v) return;
        // watching full screen is a choice to listen too
        syncSound(true);
        play(i, true);
        if (v.requestFullscreen) {
            v.requestFullscreen().catch(() => {});
        } else if (v.webkitRequestFullscreen) {
            v.webkitRequestFullscreen();
        } else if (v.webkitEnterFullscreen) {
            try { v.webkitEnterFullscreen(); } catch (err) { /* not ready yet: it keeps playing in the card */ }
        }
    }
    const onFullScreen = () => {
        const el = document.fullscreenElement || document.webkitFullscreenElement;
        videos.forEach((v) => { if (v) v.controls = v === el; });
    };
    document.addEventListener('fullscreenchange', onFullScreen);
    document.addEventListener('webkitfullscreenchange', onFullScreen);
    videos.forEach((v) => {
        if (!v) return;
        v.addEventListener('webkitbeginfullscreen', () => { v.controls = true; });
        v.addEventListener('webkitendfullscreen', () => { v.controls = false; syncPlayback(); });
    });

    // progress of the active video: the bar in the card and its pill
    function tick() {
        tickRaf = 0;
        const v = videos[active];
        if (!v) return;
        const p = v.duration ? (v.currentTime / v.duration).toFixed(4) : '0';
        slides[active].style.setProperty('--p', p);
        if (dots[active]) dots[active].style.setProperty('--p', p);
        if (!v.paused) tickRaf = requestAnimationFrame(tick);
    }
    function startTick() { if (!tickRaf) tickRaf = requestAnimationFrame(tick); }

    track.addEventListener('click', (e) => {
        const li = e.target.closest('.wx-gal__slide');
        if (!li) return;
        const i = slides.indexOf(li);
        if (e.target.closest('a')) return;
        if (i !== active) { goTo(i); return; }
        if (e.target.closest('[data-gal-sound]')) { toggleSound(); return; }
        if (e.target.closest('[data-gal-full]')) { fullScreen(i); return; }
        const v = videos[i];
        if (!v) return;
        if (v.paused) play(i, true);
        else { v.dataset.state = 'hold'; v.pause(); }
    });
    track.addEventListener('focusin', (e) => {
        const li = e.target.closest('.wx-gal__slide');
        if (li && slides.indexOf(li) !== active) goTo(slides.indexOf(li));
    });
    track.addEventListener('keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); goTo(active + step); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); goTo(e.key === 'Home' ? 0 : slides.length - 1); }
    });

    // mouse drag (touch and trackpads scroll natively); snapping waits until the card settles
    let drag = null;
    let swallowClick = false;
    track.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a, .wx-gal__tools')) return;
        drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft, from: active, moved: false };
    });
    track.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x;
        if (!drag.moved) {
            if (Math.abs(dx) < 6) return;
            drag.moved = true;
            track.classList.add('is-dragging');
            try { track.setPointerCapture(drag.id); } catch (err) { /* the pointer is gone */ }
        }
        track.scrollLeft = drag.left - dx;
    });
    const endDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const { moved, from, x } = drag;
        drag = null;
        if (!moved) return;
        swallowClick = true;
        setTimeout(() => { swallowClick = false; }, 0);
        measure();
        const dx = e.clientX - x;
        // a short flick still moves one card in its direction
        goTo(active === from && Math.abs(dx) > 48 ? active + (dx < 0 ? 1 : -1) : active);
        let done = false;
        const release = () => { if (!done) { done = true; track.classList.remove('is-dragging'); } };
        track.addEventListener('scrollend', release, { once: true });
        setTimeout(release, 700);
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', (e) => { if (swallowClick) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener('dragstart', (e) => e.preventDefault());

    track.addEventListener('scroll', queueMeasure, { passive: true });
    let resizeRaf = 0;
    window.addEventListener('resize', () => {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => { geom = null; goTo(active, false); measure(); });
    });
    document.addEventListener('visibilitychange', syncPlayback);

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            entries.forEach((entry) => { inView = entry.isIntersecting && entry.intersectionRatio >= 0.35; });
            syncPlayback();
        }, { threshold: [0, 0.35, 0.6] }).observe(track);
    } else {
        inView = true;
    }
    measure();
}

// Bayilik bandı: üç avantaj ve çelik şerit üzerinde duran ürünler
const CTA_DEFAULT_IDS = [2, 17, 14];
const CTA_PERKS = [
    ['Toptan sipariş', '23 L konsantrelerden 150 ml klima bombalarına'],
    ['Bayilik avantajları', 'Servis, yıkama merkezi ve satış noktaları için'],
    ['Fason aerosol dolum', 'Markanıza özel aerosol üretim çözümleri']
];

function perksHTML() {
    return `<ul class="wx-perks">${CTA_PERKS.map((p) => `<li><b>${p[0]}</b><span>${p[1]}</span></li>`).join('')}</ul>`;
}

function ctaStageHTML(ids) {
    const items = ids.map(getProduct).filter((p) => p && productSlug(p));
    return `<div class="wx-cta__stage${items.length === 1 ? ' wx-cta__stage--solo' : ''}" aria-hidden="true"><span class="wx-cta__floor"></span>`
        + items.map((p, i) => `<div class="wx-cta__prod wx-cta__prod--${i + 1}"><div class="wx-cutbox" style="--ar:${cutRatio(p).toFixed(4)}">${cutSVG(p, { decorative: true })}</div></div>`).join('')
        + '</div>';
}

function relatedProducts(item) {
    const same = catalogProducts.filter((p) => p.id !== item.id && p.category === item.category);
    const more = catalogProducts.filter((p) => p.id !== item.id && p.category !== item.category && p.group === item.group);
    const withImageFirst = (list) => list.filter((p) => productSlug(p)).concat(list.filter((p) => !productSlug(p)));
    // four: two full rows of two on phones and tablets; the three-column grid shows the first three
    return withImageFirst(same).concat(withImageFirst(more)).slice(0, 4);
}

function productPageHTML(item) {
    const n = catalogProducts.length;
    const idx = catalogProducts.indexOf(item);
    const prev = catalogProducts[(idx - 1 + n) % n];
    const next = catalogProducts[(idx + 1) % n];
    const catLabel = CATALOG_FILTERS[item.category].label;
    const lines = splitPosterWord(posterCase(item.short || item.name));
    const hasImage = !!productSlug(item);
    const specs = item.specs || [];
    const callouts = hasImage ? [
        specs[0] ? calloutHTML('l', 30, specs[0][0], specs[0][1]) : '',
        specs[1] ? calloutHTML('l', 64, specs[1][0], specs[1][1]) : '',
        calloutHTML('r', 42, 'Ürün tipi', item.type),
        calloutHTML('r', 78, 'Üretim', '%100 yerli')
    ].join('') : '';
    const thumbs = (item.images || []).length > 1
        ? `<div class="wx-poster__thumbs" role="group" aria-label="Ürün görselleri">${item.images.map((f, i) => `<button type="button" class="wx-thumb" data-index="${i}" aria-pressed="${i === 0}" aria-label="${i + 1}. görsel"><span class="wx-cutbox">${cutSVG(item, { index: i, decorative: true })}</span></button>`).join('')}</div>`
        : '';
    const chips = [item.volume ? chipHTML(item.volume, 'ink') : '', item.dilution ? chipHTML(`Seyreltme ${item.dilution}`) : '', badgesHTML(item)].join('');
    const rows = [['Ürün tipi', item.type], ['Kategori', catLabel], ['Ambalaj', GROUP_LABELS[item.group]]];
    if (item.volume) rows.push(['Hacim', item.volume]);
    if (item.dilution) rows.push(['Seyreltme', item.dilution]);
    specs.forEach((s) => { if (!['Hacim', 'Seyreltme'].includes(s[0])) rows.push(s); });
    rows.push(['Etiket adı', item.packName]);
    const related = relatedProducts(item);
    const contactTitle = `${item.name} için teklif talebi`;
    const contactMsg = `Merhaba, ${item.name}${item.volume ? ` (${item.volume})` : ''} ürünü için teklif almak istiyorum.`;

    return `
<section class="wx-poster" aria-labelledby="product-title">
    <div class="wrap wx-poster__top">
        <ol class="wx-crumbs" aria-label="Sayfa yolu">
            <li><a href="index.html">Anasayfa</a></li>
            <li><a href="urunler.html">Ürünlerimiz</a></li>
            <li><a href="urunler.html?cat=${item.category}">${catLabel}</a></li>
        </ol>
        <p class="wx-poster__no">Ürün <em>${String(item.id).padStart(4, '0')}</em></p>
    </div>
    <div class="wx-poster__stage">
        <p class="wx-poster__word t-poster" id="poster-word" aria-hidden="true">${lines.map((l) => `<span>${escapeHTML(l)}</span>`).join('')}</p>
        <div class="wx-poster__product" style="--ar:${cutRatio(item).toFixed(4)}">
            <div class="wx-cutbox">${cutSVG(item, { size: 'lg', shine: true })}</div>
            ${callouts}
        </div>
    </div>
    <div class="wrap wx-poster__bottom">
        <div>
            <p class="wx-card__type">${escapeHTML(item.type)}</p>
            <h1 class="wx-poster__title" id="product-title">${escapeHTML(item.name)}</h1>
            <div class="wx-poster__type">${chips}</div>
            ${thumbs}
        </div>
        <div class="wx-poster__actions">
            <button type="button" class="wx-btn wx-btn--red wx-btn--lg" data-contact="${escapeHTML(contactTitle)}" data-contact-message="${escapeHTML(contactMsg)}">Teklif al</button>
            <a class="wx-btn wx-btn--ghost wx-btn--lg" href="urunler.html?cat=${item.category}">Benzer ürünler</a>
        </div>
    </div>
</section>

<section class="sec sec--tight" aria-label="Ürün bilgileri">
    <div class="wrap wx-specs">
        <div class="wx-specs__col">
            <h2 class="t-label">Ürün hakkında:</h2>
            <p class="t-lead">${escapeHTML(item.summary)}</p>
        </div>
        <div class="wx-specs__col">
            <h2 class="t-label">Özellikler:</h2>
            <ul class="wx-specs__list">${(item.features || []).map((f) => `<li>${icon('check')}<span>${escapeHTML(f)}</span></li>`).join('')}</ul>
        </div>
        <div class="wx-specs__col">
            <h2 class="t-label">Teknik bilgi:</h2>
            <dl class="wx-specs__table">${rows.map((r) => `<div><dt>${escapeHTML(r[0])}</dt><dd>${escapeHTML(r[1])}</dd></div>`).join('')}</dl>
        </div>
    </div>
</section>

<section class="wx-cta sec on-ink" aria-labelledby="cta-title">
    <div class="wx-cta__bg" aria-hidden="true">
        <span class="wx-cta__word t-poster">Toptan</span>
        <span class="wx-cta__stripe"></span>
        <span class="wx-cta__stripe wx-cta__stripe--thin"></span>
    </div>
    <div class="wrap wx-cta__inner">
        <div class="wx-cta__text">
            <h2 class="wx-cta__title t-poster" id="cta-title" style="--fit:10.2">Toplu sipariş ve bayilik</h2>
            <p class="t-lead">${escapeHTML(item.short)} ve tüm Wellax ürünleri için toplu sipariş, bayilik ve fason üretim taleplerinizi ekibimize iletin.</p>
            ${perksHTML()}
            <div class="wx-cta__actions">
                <button type="button" class="wx-btn wx-btn--white wx-btn--lg" data-contact="${escapeHTML(contactTitle)}" data-contact-message="${escapeHTML(contactMsg)}">Teklif al</button>
                <a class="wx-btn wx-btn--ghost-w" href="${PHONE_HREF}">${icon('phone')} ${PHONE_LABEL}</a>
            </div>
        </div>
        ${ctaStageHTML(hasImage ? [item.id] : CTA_DEFAULT_IDS)}
    </div>
</section>

<section class="sec" aria-labelledby="related-title">
    <div class="wrap">
        <div class="head">
            <div class="head__text"><h2 class="t-h2" id="related-title">Aynı gruptaki diğer ürünler</h2></div>
            <a class="wx-arrowlink" href="urunler.html?cat=${item.category}">${catLabel} (${countProducts(item.category)}) <span class="wx-arrowlink__line" aria-hidden="true"></span></a>
        </div>
        <div class="wx-grid wx-grid--related">${related.map((p) => productCardHTML(p)).join('')}</div>
        <nav class="wx-pager" aria-label="Ürünler arasında gezin" style="margin-top:clamp(64px,7vw,104px)">
            <a href="${productHref(prev)}"><small>${icon('arrow-left')} Önceki ürün</small><strong>${escapeHTML(posterCase(prev.short))}</strong></a>
            <a href="${productHref(next)}"><small>Sonraki ürün ${icon('arrow-right')}</small><strong>${escapeHTML(posterCase(next.short))}</strong></a>
        </nav>
    </div>
</section>`;
}

function productMissingHTML() {
    return `
<section class="wx-missing">
    <h1 class="t-h2">Ürün bulunamadı</h1>
    <p class="t-lead">Bağlantı eksik ya da bu ürün artık katalogda değil. Aradığınız ürünü tüm ürünler sayfasında bulabilirsiniz.</p>
    <a class="wx-btn wx-btn--red wx-btn--lg" href="urunler.html">Tüm ürünleri gör</a>
</section>`;
}

function initProductPage() {
    const root = document.getElementById('product-root');
    if (!root) return;
    const item = getProduct(Number(new URLSearchParams(location.search).get('id')));
    if (!item) {
        root.innerHTML = productMissingHTML();
        document.title = 'Ürün bulunamadı | Wellax';
        return;
    }
    document.title = `${item.name} | Wellax`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', `${item.name}: ${item.summary}`);
    root.innerHTML = productPageHTML(item);
    // the shell decorated the sections that existed before this render; add the CTA's light here
    initAurora();

    const word = document.getElementById('poster-word');
    const fit = () => fitPosterWord(word);
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    let raf = 0;
    window.addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });

    root.querySelectorAll('.wx-thumb').forEach((btn) => {
        btn.addEventListener('click', () => {
            const i = Number(btn.getAttribute('data-index'));
            const holder = root.querySelector('.wx-poster__product');
            holder.style.setProperty('--ar', cutRatio(item, i).toFixed(4));
            holder.querySelector('.wx-cutbox').innerHTML = cutSVG(item, { size: 'lg', index: i, shine: true });
            root.querySelectorAll('.wx-thumb').forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
            document.dispatchEvent(new CustomEvent('wx:poster', { detail: { holder } }));
        });
    });
}
