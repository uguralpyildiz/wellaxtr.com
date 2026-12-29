#!/usr/bin/env python3
"""
Wellax SEO derleyicisi
======================

Sayfaların <head> kısmına SEO bloğunu yazar ve sitemap.xml, robots.txt,
site.webmanifest dosyalarını yeniden üretir. Her çalıştırmada aynı sonucu verir
(idempotent): eski blok silinir, yenisi yazılır.

Kullanım (repo kökünden):  python3 _seo/build.py

Site dosyaları güncellendiğinde (yeni HTML, yeni ürün) bunu yeniden çalıştırmak
yeterli: başlık ve açıklamalar sayfanın kendi <title> ve <meta description>
etiketlerinden, sayfa yolu .wx-crumbs listesinden, SSS'ler <details> bloklarından,
ürünler assets/wellax.js içindeki catalogProducts listesinden okunur.

Klasör "_" ile başladığı için GitHub Pages (Jekyll) bunu yayınlamaz.
"""
import datetime
import html
import json
import os
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://wellaxtr.com/'
ORG_ID = SITE + '#organization'
WEBSITE_ID = SITE + '#website'
OG_IMAGE = {
    'url': SITE + 'assets/og/wellax-og.jpg', 'width': 1200, 'height': 630,
    'alt': 'Wellax profesyonel araç bakım ürünleri: %100 yerli üretim',
}

# Arama motoru doğrulama kodları: Search Console / Bing / Yandex'in verdiği kodu yazın.
VERIFY = {'google-site-verification': '', 'msvalidate.01': '', 'yandex-verification': ''}

ORGANIZATION = {
    '@type': 'Organization',
    '@id': ORG_ID,
    'name': 'Wellax',
    'url': SITE,
    'logo': {'@type': 'ImageObject', 'url': SITE + 'assets/brand/wellax-shield.png', 'width': 439, 'height': 504},
    'image': OG_IMAGE['url'],
    'description': '%100 yerli üretim profesyonel araç yıkama, detay bakım ve aerosol çözümleri.',
    'telephone': '+90 532 453 60 23',
    'address': {
        '@type': 'PostalAddress',
        'streetAddress': 'İnönü, Büyük Atatürk Cd. 17/A',
        'addressLocality': 'Ataşehir',
        'addressRegion': 'İstanbul',
        'postalCode': '34750',
        'addressCountry': 'TR',
    },
    'location': [
        {
            '@type': 'Place',
            'name': 'Aerosol üretim tesisi',
            'address': {
                '@type': 'PostalAddress',
                'streetAddress': 'Atatürk Sanayi Bölgesi, Hadımköy Mah. Hamit Kaplan Sk. No:10',
                'addressLocality': 'Arnavutköy',
                'addressRegion': 'İstanbul',
                'postalCode': '34555',
                'addressCountry': 'TR',
            },
        },
        {
            '@type': 'Place',
            'name': 'Wellax depo',
            'address': {
                '@type': 'PostalAddress',
                'streetAddress': 'İnönü Mah. Büyük Atatürk Cd. No:17/A',
                'addressLocality': 'Ataşehir',
                'addressRegion': 'İstanbul',
                'postalCode': '34750',
                'addressCountry': 'TR',
            },
        },
    ],
    'contactPoint': [{
        '@type': 'ContactPoint',
        'telephone': '+90 532 453 60 23',
        'contactType': 'customer service',
        'areaServed': 'TR',
        'availableLanguage': ['Turkish'],
        'hoursAvailable': {
            '@type': 'OpeningHoursSpecification',
            'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            'opens': '09:00',
            'closes': '18:00',
        },
    }],
    'areaServed': {'@type': 'Country', 'name': 'Türkiye'},
}

WEBSITE = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    'url': SITE,
    'name': 'Wellax',
    'inLanguage': 'tr-TR',
    'publisher': {'@id': ORG_ID},
}

# Sayfa türleri (schema.org). Listede olmayan yeni bir sayfa "WebPage" olur.
PAGE_TYPES = {
    'index.html': 'WebPage',
    'urunler.html': 'CollectionPage',
    'hakkimizda.html': 'AboutPage',
    'iletisim.html': 'ContactPage',
    'destek.html': 'WebPage',
    'markani-olustur.html': 'WebPage',
    'aerosol-fason-uretim.html': 'WebPage',
    'sivi-fason-uretim.html': 'WebPage',
}
# Kanonik adresini ürüne göre assets/wellax-seo.js kuran sayfa
DYNAMIC = {'urun.html'}
# Dizine girmemesi gereken sayfalar
NOINDEX = {'404.html'}
# Sitemap sırası (geri kalanlar alfabetik)
ORDER = ['index.html', 'urunler.html', 'aerosol-fason-uretim.html', 'sivi-fason-uretim.html', 'markani-olustur.html',
         'hakkimizda.html', 'destek.html', 'iletisim.html']
# Doğrulama dosyaları gibi dokunulmayacak sayfalar
SKIP = re.compile(r'^(google[0-9a-f]+|yandex_[0-9a-f]+)\.html$', re.I)

SERVICES = {
    'aerosol-fason-uretim.html': {
        '@type': 'Service',
        'name': 'Aerosol fason üretim',
        'serviceType': 'Fason (private label) aerosol üretim ve dolum',
        'provider': {'@id': ORG_ID},
        'areaServed': {'@type': 'Country', 'name': 'Türkiye'},
    },
    'sivi-fason-uretim.html': {
        '@type': 'Service',
        'name': 'Sıvı fason üretim',
        'serviceType': 'Fason (private label) sıvı araç bakım ve temizlik ürünü üretimi',
        'provider': {'@id': ORG_ID},
        'areaServed': {'@type': 'Country', 'name': 'Türkiye'},
    },
    'markani-olustur.html': {
        '@type': 'Service',
        'name': 'Kendi markanızla fason üretim ve aerosol dolum',
        'serviceType': 'Fason (private label) araç bakım ürünü üretimi ve aerosol dolum',
        'provider': {'@id': ORG_ID},
        'areaServed': {'@type': 'Country', 'name': 'Türkiye'},
    },
}

START = '<!-- SEO:START (bu blok _seo/build.py ile üretilir; elle değiştirmeyin, betiği yeniden çalıştırın) -->'
END = '<!-- SEO:END -->'
BLOCK_RE = re.compile(r'[ \t]*<!-- SEO:START.*?<!-- SEO:END -->[ \t]*\n?', re.S)
# Blok dışında kalırsa silinen (blokta yeniden yazılan) etiketler
STALE_RE = re.compile(
    r'^[ \t]*(?:<link\s[^>]*rel="(?:icon|shortcut icon|apple-touch-icon|manifest|canonical)"[^>]*>'
    r'|<meta\s[^>]*(?:property="og:[^"]*"|name="twitter:[^"]*"|name="robots")[^>]*>'
    r'|<script type="application/ld\+json">.*?</script>)[ \t]*\n', re.M)

TODAY = datetime.date.today().isoformat()


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return f.read()


def write(path, text):
    full = os.path.join(ROOT, path)
    old = None
    if os.path.exists(full):
        with open(full, encoding='utf-8') as f:
            old = f.read()
    if old != text:
        with open(full, 'w', encoding='utf-8', newline='\n') as f:
            f.write(text)
        print('  yazıldı:', path)


def page_url(page):
    return SITE if page == 'index.html' else SITE + page


def abs_url(href):
    href = href.split('#')[0]
    if href in ('', 'index.html', './', '/'):
        return SITE
    return SITE + href.lstrip('./')


def lastmod(path):
    """Değişmemiş dosyada son commit tarihi, değişmişte bugün."""
    try:
        dirty = subprocess.run(['git', 'status', '--porcelain', '--', path], cwd=ROOT,
                               capture_output=True, text=True, check=True).stdout.strip()
        if dirty:
            return TODAY
        date = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', path], cwd=ROOT,
                              capture_output=True, text=True, check=True).stdout.strip()
        return date or TODAY
    except (OSError, subprocess.CalledProcessError):
        return TODAY


def first_added(path):
    """Dosyanın repoya ilk girdiği gün (videonun yayın tarihi); henüz girmediyse bugün."""
    try:
        out = subprocess.run(['git', 'log', '--diff-filter=A', '--follow', '--format=%cs', '--', path], cwd=ROOT,
                             capture_output=True, text=True, check=True).stdout.split()
        return out[-1] if out else TODAY
    except (OSError, subprocess.CalledProcessError):
        return TODAY


def mp4_duration(path):
    """MP4 süresi ISO 8601 biçiminde (PT1M2S), dosyanın mvhd kutusundan okunur; ffprobe gerekmez."""
    try:
        with open(os.path.join(ROOT, path), 'rb') as f:
            data = f.read()
    except OSError:
        return None
    i = data.find(b'mvhd')
    if i < 4 or len(data) < i + 36:
        return None
    if data[i + 4] == 1:
        scale, length = int.from_bytes(data[i + 24:i + 28], 'big'), int.from_bytes(data[i + 28:i + 36], 'big')
    else:
        scale, length = int.from_bytes(data[i + 16:i + 20], 'big'), int.from_bytes(data[i + 20:i + 24], 'big')
    if not scale:
        return None
    m, s = divmod(round(length / scale), 60)
    return f'PT{m}M{s}S' if m else f'PT{s}S'


def text_of(fragment):
    text = re.sub(r'<[^>]+>', ' ', fragment)
    return re.sub(r'\s+', ' ', html.unescape(text)).strip()


class PageParser(HTMLParser):
    """Sayfa yolu (.wx-crumbs), SSS (<details>) ve videoları (<figure> içinde <video>) toplar."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.crumbs, self.faq, self.videos = [], [], []
        self._fig, self._fig_depth, self._title_tag = None, 0, None
        self._in_crumbs = self._in_li = False
        self._li_text, self._li_href = [], None
        self._details = 0
        self._in_summary = False
        self._q, self._a = [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'ol' and 'wx-crumbs' in (a.get('class') or '').split():
            self._in_crumbs = True
        elif self._in_crumbs and tag == 'li':
            self._in_li, self._li_text, self._li_href = True, [], None
        elif self._in_li and tag == 'a':
            self._li_href = a.get('href')
        elif tag == 'details':
            self._details += 1
            if self._details == 1:
                self._q, self._a = [], []
        elif self._details and tag == 'summary':
            self._in_summary = True
        elif tag == 'figure':
            self._fig_depth += 1
            if self._fig_depth == 1:
                self._fig = {'video': None, 'title': []}
        elif self._fig is not None and tag == 'video' and a.get('src'):
            self._fig['video'] = a
        elif self._fig is not None and 'wx-gal__title' in (a.get('class') or '').split():
            self._title_tag = tag

    def handle_endtag(self, tag):
        if tag == 'ol' and self._in_crumbs:
            self._in_crumbs = False
        elif tag == 'li' and self._in_li:
            self._in_li = False
            name = re.sub(r'\s+', ' ', ''.join(self._li_text)).strip()
            if name:
                self.crumbs.append((name, self._li_href))
        elif tag == 'summary':
            self._in_summary = False
        elif tag == 'details' and self._details:
            self._details -= 1
            if not self._details:
                q = re.sub(r'\s+', ' ', ''.join(self._q)).strip()
                a = re.sub(r'\s+', ' ', ''.join(self._a)).strip()
                if q and a:
                    self.faq.append((q, a))
        elif tag == 'figure' and self._fig_depth:
            self._fig_depth -= 1
            if not self._fig_depth:
                if self._fig['video']:
                    self.videos.append((self._fig['video'], re.sub(r'\s+', ' ', ''.join(self._fig['title'])).strip()))
                self._fig = None
        elif tag == self._title_tag:
            self._title_tag = None

    def handle_data(self, data):
        if self._in_li:
            self._li_text.append(data)
        if self._details:
            (self._q if self._in_summary else self._a).append(data)
        if self._title_tag and self._fig is not None:
            self._fig['title'].append(data)


def head_end_of(doc):
    # re.I ile aranır: doc.lower() Türkçe "İ" harfini iki karaktere açıp konumu kaydırır
    m = re.search(r'</head\s*>', doc, re.I)
    return m.start() if m else -1


def head_value(doc, pattern):
    m = re.search(pattern, doc, re.S | re.I)
    return text_of(m.group(1)) if m else ''


def load_products():
    """assets/wellax.js içindeki catalogProducts dizisini Node ile okur."""
    src = read('assets/wellax.js')
    start = src.index('const catalogProducts')
    i = src.index('[', start)
    depth, j, quote = 0, i, None
    while j < len(src):
        ch = src[j]
        if quote:
            if ch == '\\':
                j += 1
            elif ch == quote:
                quote = None
        elif ch in '\'"`':
            quote = ch
        elif src.startswith('//', j):
            j = src.index('\n', j)
        elif src.startswith('/*', j):
            j = src.index('*/', j) + 1
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                break
        j += 1
    literal = src[i:j + 1]
    node = shutil.which('node')
    if not node:
        sys.exit('Node.js bulunamadı: ürün listesi okunamıyor.')
    code = ('const vm=require("vm");let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{'
            'process.stdout.write(JSON.stringify(vm.runInNewContext("("+s+")",{},{timeout:2000})));});')
    out = subprocess.run([node, '-e', code], input=literal, capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def jsonld(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def esc(value):
    return html.escape(value, quote=True)


def build_block(page, doc, products, faq_seen):
    title = head_value(doc, r'<title>(.*?)</title>')
    desc = head_value(doc, r'<meta\s+name="description"\s+content="(.*?)"\s*/?>')
    url = page_url(page)
    p = PageParser()
    p.feed(doc)
    lines = []

    if page in NOINDEX:
        lines.append('<meta name="robots" content="noindex, follow">')
    else:
        if page not in DYNAMIC:
            lines.append(f'<link rel="canonical" href="{url}">')
        lines.append('<meta name="robots" content="index, follow, max-image-preview:large">')
        for key, value in VERIFY.items():
            if value:
                lines.append(f'<meta name="{key}" content="{esc(value)}">')
        lines += [
            '<meta property="og:site_name" content="Wellax">',
            '<meta property="og:locale" content="tr_TR">',
            '<meta property="og:type" content="website">',
            f'<meta property="og:title" content="{esc(title)}">',
            f'<meta property="og:description" content="{esc(desc)}">',
        ]
        if page not in DYNAMIC:
            lines.append(f'<meta property="og:url" content="{url}">')
        lines += [
            f'<meta property="og:image" content="{OG_IMAGE["url"]}">',
            f'<meta property="og:image:width" content="{OG_IMAGE["width"]}">',
            f'<meta property="og:image:height" content="{OG_IMAGE["height"]}">',
            f'<meta property="og:image:alt" content="{esc(OG_IMAGE["alt"])}">',
            '<meta name="twitter:card" content="summary_large_image">',
        ]

    lines += [
        '<link rel="icon" href="favicon.ico" sizes="48x48">',
        '<link rel="icon" type="image/png" sizes="192x192" href="assets/icons/icon-192.png">',
        '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
        '<link rel="manifest" href="site.webmanifest">',
    ]

    if page not in NOINDEX:
        graph = [ORGANIZATION, WEBSITE]
        if page not in DYNAMIC:
            webpage = {
                '@type': PAGE_TYPES.get(page, 'WebPage'),
                '@id': url + '#webpage',
                'url': url,
                'name': title,
                'description': desc,
                'inLanguage': 'tr-TR',
                'isPartOf': {'@id': WEBSITE_ID},
                'publisher': {'@id': ORG_ID},
                'primaryImageOfPage': {'@type': 'ImageObject', 'url': OG_IMAGE['url']},
            }
            if webpage['@type'] in ('AboutPage', 'ContactPage') or page == 'index.html':
                webpage['about'] = {'@id': ORG_ID}
            graph.append(webpage)
            if p.crumbs:
                items = []
                for pos, (name, href) in enumerate(p.crumbs, 1):
                    items.append({'@type': 'ListItem', 'position': pos, 'name': name,
                                  'item': abs_url(href) if href else url})
                graph.append({'@type': 'BreadcrumbList', '@id': url + '#breadcrumb', 'itemListElement': items})
                webpage['breadcrumb'] = {'@id': url + '#breadcrumb'}
            if page == 'urunler.html':
                graph.append({
                    '@type': 'ItemList',
                    '@id': url + '#products',
                    'name': 'Wellax ürün kataloğu',
                    'numberOfItems': len(products),
                    'itemListElement': [
                        {'@type': 'ListItem', 'position': i, 'url': f'{SITE}urun.html?id={pr["id"]}', 'name': pr['name']}
                        for i, pr in enumerate(products, 1)],
                })
                webpage['mainEntity'] = {'@id': url + '#products'}
            if page in SERVICES:
                graph.append(dict(SERVICES[page], **{'@id': url + '#service', 'url': url, 'description': desc}))
                webpage['mainEntity'] = {'@id': url + '#service'}
            if webpage['@type'] in ('AboutPage', 'ContactPage'):
                webpage['mainEntity'] = {'@id': ORG_ID}
            # galeri videoları (anasayfa): başlık figcaption'dan, açıklama aria-label'dan, kapak poster'dan
            videos = []
            for v, name in p.videos:
                if not v.get('poster'):
                    continue  # Google kapak görseli ister
                video = {
                    '@type': 'VideoObject',
                    '@id': f'{url}#video-{len(videos) + 1}',
                    'name': name or v.get('aria-label') or 'Wellax uygulama videosu',
                    'description': v.get('aria-label') or name,
                    'thumbnailUrl': abs_url(v['poster']),
                    'contentUrl': abs_url(v['src']),
                    'uploadDate': first_added(v['src']),
                    'inLanguage': 'tr-TR',
                    'publisher': {'@id': ORG_ID},
                }
                duration = mp4_duration(v['src'])
                if duration:
                    video['duration'] = duration
                videos.append(video)
            if videos:
                graph += videos
                webpage['video'] = [{'@id': v['@id']} for v in videos]
            questions = []
            for q, a in p.faq:
                key = q.casefold()
                if key in faq_seen:   # aynı soru iki sayfada işaretlenmez
                    continue
                faq_seen.add(key)
                questions.append({'@type': 'Question', 'name': q,
                                  'acceptedAnswer': {'@type': 'Answer', 'text': a}})
            if questions:
                graph.append({'@type': 'FAQPage', '@id': url + '#faq', 'url': url, 'inLanguage': 'tr-TR',
                              'isPartOf': {'@id': WEBSITE_ID}, 'mainEntity': questions})
        lines.append('<script type="application/ld+json">'
                     + jsonld({'@context': 'https://schema.org', '@graph': graph}) + '</script>')

    if page in DYNAMIC:
        lines.append('<script src="assets/wellax-seo.js?v=2" defer></script>')
    return lines


def inject(page, products, faq_seen):
    doc = read(page)
    head_end = head_end_of(doc)
    if head_end < 0:
        print('  ATLANDI (head yok):', page)
        return
    head, rest = doc[:head_end], doc[head_end:]
    head = BLOCK_RE.sub('', head)
    head = STALE_RE.sub('', head)
    indent = '    '
    lines = build_block(page, head + rest, products, faq_seen)
    block = indent + START + '\n' + ''.join(indent + l + '\n' for l in lines) + indent + END + '\n'
    anchor = None
    for pattern in (r'^[ \t]*<meta\s+name="theme-color"[^>]*>[ \t]*\n',
                    r'^[ \t]*<meta\s+name="description"[^>]*>[ \t]*\n'):
        anchor = re.search(pattern, head, re.M)
        if anchor:
            break
    if anchor:
        head = head[:anchor.end()] + block + head[anchor.end():]
    else:
        head = head.rstrip(' \t') + block
    write(page, head + rest)


def build_sitemap(pages, products):
    js_date = lastmod('assets/wellax.js')
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
           'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
    for page in pages:
        if page in NOINDEX or page in DYNAMIC:
            continue
        out.append(f'  <url><loc>{page_url(page)}</loc><lastmod>{lastmod(page)}</lastmod>'
                   + (f'<image:image><image:loc>{OG_IMAGE["url"]}</image:loc></image:image>' if page == 'index.html' else '')
                   + '</url>')
    for pr in products:
        imgs = ''.join(f'<image:image><image:loc>{SITE}assets/products/{html.escape(f)}</image:loc></image:image>'
                       for f in dict.fromkeys(pr.get('images') or []))
        out.append(f'  <url><loc>{SITE}urun.html?id={pr["id"]}</loc><lastmod>{js_date}</lastmod>{imgs}</url>')
    out.append('</urlset>')
    write('sitemap.xml', '\n'.join(out) + '\n')


def build_robots():
    write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + 'sitemap.xml\n')


def build_manifest():
    manifest = {
        'name': 'Wellax',
        'short_name': 'Wellax',
        'description': ORGANIZATION['description'],
        'lang': 'tr',
        'start_url': '/',
        'scope': '/',
        'display': 'standalone',
        'background_color': '#ffffff',
        'theme_color': '#ffffff',
        'icons': [
            {'src': '/assets/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
            {'src': '/assets/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
            {'src': '/assets/icons/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
        ],
    }
    write('site.webmanifest', json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')


def check(pages):
    """Her sayfada tek blok olmalı ve tüm JSON-LD geçerli JSON olmalı."""
    ok = True
    for page in pages:
        doc = read(page)
        head = doc[:head_end_of(doc)]
        if head.count('<!-- SEO:START') != 1:
            print('  HATA: blok sayısı', page)
            ok = False
        for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', head, re.S):
            try:
                json.loads(m.group(1).replace('<\\/', '</'))
            except ValueError as e:
                print('  HATA: JSON-LD', page, e)
                ok = False
    ET.parse(os.path.join(ROOT, 'sitemap.xml'))
    json.loads(read('site.webmanifest'))
    return ok


def main():
    pages = sorted((f for f in os.listdir(ROOT) if f.endswith('.html') and not SKIP.match(f)),
                   key=lambda f: (ORDER.index(f) if f in ORDER else len(ORDER), f))
    products = load_products()
    print(f'{len(pages)} sayfa, {len(products)} ürün')
    faq_seen = set()
    for page in pages:
        inject(page, products, faq_seen)
    build_sitemap(pages, products)
    build_robots()
    build_manifest()
    if not check(pages):
        sys.exit(1)
    print('tamam')


if __name__ == '__main__':
    main()
