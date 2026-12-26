/* =====================================================================
   WELLAX SEO: ürün sayfası (urun.html?id=N)
   wellax.js ürünü çizdikten sonra çalışır ve <head> içine şunları ekler:
   kanonik adres, Open Graph etiketleri, Product ve BreadcrumbList yapısal
   verisi. Ürün bulunamazsa sayfa "noindex" olur (boş sayfa dizine girmez).
   Sayfanın görünümüne ve davranışına dokunmaz; bir şey eksikse sessizce çıkar.
   ===================================================================== */
(function () {
    'use strict';

    var SITE = 'https://wellaxtr.com/';
    var ORG_ID = SITE + '#organization';

    function upsertMeta(attr, key, value) {
        var el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
        if (!el) {
            el = document.createElement('meta');
            el.setAttribute(attr, key);
            document.head.appendChild(el);
        }
        el.setAttribute('content', value);
    }

    function upsertLink(rel, href) {
        var el = document.head.querySelector('link[rel="' + rel + '"]');
        if (!el) {
            el = document.createElement('link');
            el.setAttribute('rel', rel);
            document.head.appendChild(el);
        }
        el.setAttribute('href', href);
    }

    function addJsonLd(data) {
        var s = document.createElement('script');
        s.type = 'application/ld+json';
        s.text = JSON.stringify(data);
        document.head.appendChild(s);
    }

    function run() {
        if (typeof getProduct !== 'function') return;
        var id = Number(new URLSearchParams(window.location.search).get('id'));
        var item = getProduct(id);
        if (!item) {
            upsertMeta('name', 'robots', 'noindex, follow');
            return;
        }

        var url = SITE + 'urun.html?id=' + item.id;
        var title = item.name + ' | Wellax';
        var description = item.name + ': ' + item.summary;
        var images = (item.images || []).map(function (file) { return SITE + 'assets/products/' + file; });
        var filters = typeof CATALOG_FILTERS === 'object' ? CATALOG_FILTERS : {};
        // sıvı ürünler katalogda alt gruplarıyla (yikama, jant, bakim) listelenir
        var catKey = item.group === 'sivi' && item.sub && filters[item.sub] ? item.sub : item.category;
        var category = filters[catKey] ? filters[catKey].label : '';

        upsertLink('canonical', url);
        upsertMeta('property', 'og:url', url);
        upsertMeta('property', 'og:title', title);
        upsertMeta('property', 'og:description', description);
        if (images.length) {
            upsertMeta('property', 'og:image', images[0]);
            upsertMeta('property', 'og:image:width', '900');
            upsertMeta('property', 'og:image:height', '1125');
            upsertMeta('property', 'og:image:alt', item.name);
        }

        var props = [];
        if (item.type) props.push(['Ürün tipi', item.type]);
        if (item.volume) props.push(['Hacim', item.volume]);
        if (item.dilution) props.push(['Seyreltme', item.dilution]);
        (item.specs || []).forEach(function (s) {
            if (s && s[0] && s[1] && s[0] !== 'Hacim' && s[0] !== 'Seyreltme') props.push([s[0], s[1]]);
        });

        var product = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            '@id': url + '#product',
            name: item.name,
            description: item.summary,
            url: url,
            brand: { '@type': 'Brand', name: 'Wellax' },
            manufacturer: { '@id': ORG_ID },
            countryOfOrigin: { '@type': 'Country', name: 'Türkiye' },
            additionalProperty: props.map(function (p) {
                return { '@type': 'PropertyValue', name: p[0], value: p[1] };
            })
        };
        if (images.length) product.image = images;
        if (category) product.category = category;
        if (item.packName) product.alternateName = item.packName;
        addJsonLd(product);

        var crumbs = [['Anasayfa', SITE], ['Ürünlerimiz', SITE + 'urunler.html']];
        if (category) crumbs.push([category, SITE + 'urunler.html?cat=' + catKey]);
        crumbs.push([item.name, url]);
        addJsonLd({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: crumbs.map(function (c, i) {
                return { '@type': 'ListItem', position: i + 1, name: c[0], item: c[1] };
            })
        });
    }

    // SEO eki sayfayı asla bozmamalı: her hata burada yutulur
    function safeRun() {
        try { run(); } catch (e) { /* yoksay */ }
    }
    if (document.readyState === 'complete') safeRun();
    else document.addEventListener('DOMContentLoaded', safeRun);
})();
