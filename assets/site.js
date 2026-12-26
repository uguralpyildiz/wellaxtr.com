/* =====================================================================
   WELLAX v4: sayfa betikleri
   Ana sayfa (video hero, A/B ürün rafları, C/D fason, tesis filmi,
   uygulama videoları, iletişim noktaları), ürün kataloğu, ürün sayfası ve
   iletişim sayfası. Ürün verisi, site kabuğu ve yardımcılar
   assets/wellax.js içindedir; bu dosya ondan sonra yüklenir.
   ===================================================================== */

const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

// reduced motion or data saver: no autoplaying video, the posters stay
function quietMedia() {
    return REDUCE_MOTION.matches || !!(navigator.connection && navigator.connection.saveData);
}

function groupOf(item) {
    return GROUPS.find((g) => g.key === (item.group === 'sivi' ? 'sivi' : 'aerosol'));
}

// the catalog tab a product belongs to (liquids by their sub-group, aerosols by category)
function subKeyOf(item) {
    if (item.group === 'sivi') return item.sub && hasCatalogFilter(item.sub) ? item.sub : 'sivi';
    return hasCatalogFilter(item.category) ? item.category : 'aerosol';
}

/* ---------------------------------------------------------------------
   Ürün kartı: ürün, grubundaki en uzun ürüne göre gerçek boyunda durur
   (wellax.js, sizeScale). Cetvel ve hacim etiketi boyu okutur.
   --------------------------------------------------------------------- */
function productCardHTML(item, opts) {
    const o = opts || {};
    const vol = volumeLabel(item);
    const badge = (item.badges || [])[0];
    const Tag = o.tag || 'h3';
    return `
<article class="wl-pcard${o.current ? ' is-current' : ''}" data-id="${item.id}">
    <div class="wl-pcard__stage">
        ${vol ? `<span class="wl-pcard__vol">${escapeHTML(vol)}</span>` : ''}
        ${badge ? `<span class="wl-pcard__badge">${escapeHTML(badge)}</span>` : ''}
        <span class="wl-pcard__ruler" aria-hidden="true"></span>
        <span class="wl-pcard__floor" aria-hidden="true"></span>
        ${figHTML(item, { lazy: o.lazy !== false, shine: true })}
    </div>
    <div class="wl-pcard__body">
        <span class="wl-pcard__type">${escapeHTML(item.type)}</span>
        <${Tag} class="wl-pcard__name"><a href="${productHref(item)}" title="${escapeHTML(item.name)}">${escapeHTML(item.short)}</a></${Tag}>
        <span class="wl-pcard__go" aria-hidden="true">${icon('arrow-right')}</span>
    </div>
</article>`;
}

// wake lazy product pictures (cutSVG data-href) when their block comes near the screen
function wakeWhenNear(el) {
    if (!('IntersectionObserver' in window)) { wakeCuts(el); return; }
    const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { wakeCuts(el); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(el);
}

/* ---------------------------------------------------------------------
   Raf: yatay kaydırılan ürün kartları, alt grup düğmeleri ve oklar
   <div data-rail="aerosol"> … [data-rail-tabs] [data-rail-track] [data-rail-prev/next]
   --------------------------------------------------------------------- */
function railFilterHTML(keys, counts, current) {
    return keys.map((k) => `<button type="button" class="wl-tab" data-tab="${k}" aria-pressed="${k === current}">${k === keys[0] ? 'Tümü' : escapeHTML(CATALOG_FILTERS[k].label)} <small>${counts[k]}</small></button>`).join('');
}

function initRails(root) {
    (root || document).querySelectorAll('[data-rail]').forEach((rail) => {
        const g = GROUPS.find((x) => x.key === rail.getAttribute('data-rail'));
        const track = rail.querySelector('[data-rail-track]');
        if (!g || !track) return;
        const items = catalogProducts.filter(CATALOG_FILTERS[g.key].test);
        const keys = [g.key].concat(g.subs);
        const counts = {};
        keys.forEach((k) => { counts[k] = items.filter(CATALOG_FILTERS[k].test).length; });
        const more = (k) => `<a href="urunler.html?cat=${k}"><strong>${k === g.key ? `Tüm ${g.short.toLocaleLowerCase('tr')} ürünler` : escapeHTML(CATALOG_FILTERS[k].label)}</strong><span>${counts[k]} ürünün hepsi katalogda</span>${icon('arrow-right')}</a>`;
        track.innerHTML = items.map((p) => `<li data-id="${p.id}">${productCardHTML(p)}</li>`).join('')
            + `<li class="wl-rail__more">${more(g.key)}</li>`;
        const tabs = rail.querySelector('[data-rail-tabs]');
        const prev = rail.querySelector('[data-rail-prev]');
        const next = rail.querySelector('[data-rail-next]');
        const moreLi = track.querySelector('.wl-rail__more');

        const sync = () => {
            const max = track.scrollWidth - track.clientWidth;
            if (prev) prev.disabled = track.scrollLeft <= 4;
            if (next) next.disabled = track.scrollLeft >= max - 4;
        };
        const apply = (k) => {
            const test = CATALOG_FILTERS[k].test;
            track.querySelectorAll('li[data-id]').forEach((li) => { li.hidden = !test(getProduct(Number(li.getAttribute('data-id')))); });
            moreLi.innerHTML = more(k);
            tabs.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === k)));
            track.scrollTo({ left: 0, behavior: 'auto' });
            sync();
        };
        if (tabs) {
            tabs.innerHTML = railFilterHTML(keys, counts, g.key);
            tabs.addEventListener('click', (e) => {
                const b = e.target.closest('[data-tab]');
                if (b) apply(b.getAttribute('data-tab'));
            });
        }
        const step = (dir) => {
            const card = track.querySelector('li:not([hidden])');
            const w = card ? card.getBoundingClientRect().width + 16 : 300;
            const n = Math.max(1, Math.floor((track.clientWidth - 80) / w));
            track.scrollBy({ left: dir * n * w, behavior: REDUCE_MOTION.matches ? 'auto' : 'smooth' });
        };
        if (prev) prev.addEventListener('click', () => step(-1));
        if (next) next.addEventListener('click', () => step(1));
        track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
        window.addEventListener('resize', sync);
        sync();
        wakeWhenNear(rail);
    });
}

// product cut-outs standing in front of a section photo: <div data-props="17,31,14">
function initProps(root) {
    (root || document).querySelectorAll('[data-props]').forEach((el) => {
        const items = el.getAttribute('data-props').split(',').map((s) => getProduct(Number(s))).filter(Boolean);
        el.innerHTML = items.map((p) => figHTML(p, { lazy: true, shine: false })).join('');
        // row width in figure heights (each product: scale × aspect): lets the CSS shrink a row to its box
        el.style.setProperty('--sumw', items.reduce((a, p) => a + sizeScale(p) * cutRatio(p), 0).toFixed(3));
        el.style.setProperty('--n', String(items.length));
        wakeWhenNear(el);
    });
}

// liquid pack sizes drawn at their true relative height (HEIGHT_MM.sivi): <div data-packs>
const PACK_SVG = {
    1000: '<svg viewBox="0 0 44 100" aria-hidden="true" focusable="false"><rect class="l" x="15" y="1" width="14" height="7" rx="1.5"/><path class="b" d="M16.5 8h11v8l6.5 8.5V92a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V24.5L16.5 16z"/><rect class="l" x="14" y="46" width="16" height="30" rx="1.5" opacity=".16"/></svg>',
    5000: '<svg viewBox="0 0 74 100" aria-hidden="true" focusable="false"><path class="b" d="M7 30a7 7 0 0 1 7-7h7V11a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v12h11a7 7 0 0 1 7 7v60a7 7 0 0 1-7 7H14a7 7 0 0 1-7-7z"/><rect x="27" y="12" width="16" height="7" rx="2" fill="var(--bg)" stroke="var(--fg)" stroke-width="1.4"/><rect class="l" x="53" y="13" width="11" height="10" rx="2"/><rect class="l" x="15" y="44" width="44" height="34" rx="2" opacity=".16"/></svg>',
    23000: '<svg viewBox="0 0 80 100" aria-hidden="true" focusable="false"><path class="b" d="M5 26a7 7 0 0 1 7-7h9V9a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v10h15a7 7 0 0 1 7 7v64a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7z"/><rect x="27" y="9" width="20" height="7" rx="2" fill="var(--bg)" stroke="var(--fg)" stroke-width="1.4"/><rect class="l" x="58" y="9" width="12" height="10" rx="2"/><path d="M5 58h70" stroke="var(--fg)" stroke-width="1" opacity=".25"/><rect class="l" x="13" y="34" width="54" height="40" rx="2" opacity=".16"/></svg>'
};
function packHeightMM(ml) {
    return heightMM({ group: 'sivi', category: 'sivi', volume: `${ml} ml` });
}
function initPacks(root) {
    (root || document).querySelectorAll('[data-packs]').forEach((el) => {
        const sizes = [1000, 5000, 23000];
        const max = packHeightMM(23000);
        el.innerHTML = sizes.map((ml) => `<div class="wl-pack" style="--s:${(packHeightMM(ml) / max).toFixed(3)}">${PACK_SVG[ml]}<b>${ml / 1000} L</b></div>`).join('')
            + '<p class="wl-packs__note">Ambalajlar gerçek oranlarıyla: 1 L şişe, 5 L ve 23 L bidon.</p>';
    });
}

/* ---------------------------------------------------------------------
   İletişim noktaları: A aerosol ve B sıvı için ayrı e-posta, üretim
   tesisi ve depo (CONTACT, wellax.js); yanında merkez ofis.
   --------------------------------------------------------------------- */
function contactRow(ico, label, value, href) {
    const v = value
        ? (href ? `<a href="${href}">${escapeHTML(value)}</a>` : escapeHTML(value))
        : '<span class="is-pending">Adres bilgisi eklenecek</span>';
    return `<div>${icon(ico)}<dt>${escapeHTML(label)}</dt><dd>${v}</dd></div>`;
}

function mapsHref(address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function pointsHTML() {
    const groupCard = (g, i) => `
    <article class="wl-point" data-rise style="--d:${(i * 0.08).toFixed(2)}s">
        <div class="wl-point__head"><span class="wl-point__letter" aria-hidden="true">${g.letter}</span><h3><span class="sr-only">${g.letter}: </span>${escapeHTML(g.title)}</h3></div>
        <dl>
            ${contactRow('mail', 'E-posta', g.email, `mailto:${g.email}`)}
            ${g.sites.map((s) => contactRow(s.kind === 'Depo' ? 'warehouse' : 'factory', s.kind, s.address, s.address ? mapsHref(s.address) : '')).join('')}
        </dl>
        <div class="wl-point__foot">
            <button type="button" class="wl-btn wl-btn--sm" data-contact="${escapeHTML(g.title)} hakkında talep" data-topic="${g.key}">Talep gönder</button>
            <a class="wl-btn wl-btn--sm wl-btn--ghost" href="mailto:${g.email}">${icon('mail')}E-posta yaz</a>
        </div>
    </article>`;
    const hq = `
    <article class="wl-point wl-point--dark" data-rise style="--d:.16s">
        <div class="wl-point__head"><img class="wl-point__shield" src="assets/brand/wellax-shield-144.png" alt="" width="125" height="144" loading="lazy"><h3>${escapeHTML(CONTACT.hq.title)}</h3></div>
        <dl>
            ${contactRow('map-pin', 'Adres', CONTACT.hq.address, mapsHref(CONTACT.hq.address))}
            ${contactRow('phone', 'Telefon', PHONE_LABEL, PHONE_HREF)}
            ${contactRow('mail', 'Genel ve bayilik', CONTACT.email, `mailto:${CONTACT.email}`)}
            ${contactRow('factory', 'Fason üretim (C · D)', CONTACT.fason.email, `mailto:${CONTACT.fason.email}`)}
            ${contactRow('clock', 'Çalışma saatleri', CONTACT.hours)}
        </dl>
        <div class="wl-point__foot">
            <a class="wl-btn wl-btn--sm wl-btn--light" href="${PHONE_HREF}">${icon('phone')}Ara</a>
            <a class="wl-btn wl-btn--sm wl-btn--ghost" href="${mapsHref(CONTACT.hq.address)}" target="_blank" rel="noopener">${icon('map-pin')}Yol tarifi</a>
        </div>
    </article>`;
    return CONTACT.groups.map(groupCard).join('') + hq;
}

function initPoints(root) {
    (root || document).querySelectorAll('[data-points]').forEach((el) => { el.innerHTML = pointsHTML(); });
}

/* ---------------------------------------------------------------------
   Videolar: aynı anda tek video sesli oynar
   --------------------------------------------------------------------- */
function pauseOtherVideos(except) {
    document.querySelectorAll('[data-film] video, .wl-app video').forEach((v) => {
        if (v !== except && !v.paused) v.pause();
    });
}

// Hero: wide or tall cut by screen shape; pauses off screen, in a hidden tab, and for
// reduced motion or data saver (then the poster stays until the visitor presses play)
function initHero() {
    const hero = document.querySelector('[data-hero]');
    if (!hero) return;
    const video = hero.querySelector('video');
    const toggle = hero.querySelector('[data-hero-toggle]');
    const seal = hero.querySelector('.wl-hero__seal');
    if (seal) setTimeout(() => seal.classList.add('is-lit'), 400);
    if (!video) return;
    const tall = window.matchMedia('(max-aspect-ratio: 4/5)');
    let userPaused = quietMedia();
    let onScreen = true;
    let raf = 0;

    const source = () => video.getAttribute(tall.matches ? 'data-tall' : 'data-wide');
    const load = () => {
        const src = source();
        if (src && video.getAttribute('src') !== src) { video.setAttribute('src', src); video.load(); }
    };
    const label = () => {
        const paused = video.paused || userPaused;
        hero.classList.toggle('is-paused', paused);
        if (toggle) toggle.setAttribute('aria-label', paused ? 'Arka plan videosunu oynat' : 'Arka plan videosunu durdur');
    };
    const tick = () => {
        raf = 0;
        if (video.duration && toggle) toggle.style.setProperty('--p', (video.currentTime / video.duration).toFixed(4));
        if (!video.paused) raf = requestAnimationFrame(tick);
    };
    const play = () => {
        if (userPaused || !onScreen || document.hidden) return;
        load();
        const p = video.play();
        if (p && p.catch) p.catch(() => label());
    };
    video.addEventListener('play', () => { label(); if (!raf && toggle) raf = requestAnimationFrame(tick); });
    video.addEventListener('pause', label);
    if (toggle) toggle.addEventListener('click', () => {
        userPaused = !video.paused && !userPaused;
        if (userPaused) video.pause(); else play();
        label();
    });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            onScreen = entries[0].isIntersecting;
            if (onScreen) play(); else video.pause();
        }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else play(); });
    const onShape = () => {
        if (!video.getAttribute('src')) return;
        const t = video.currentTime;
        load();
        video.addEventListener('loadedmetadata', () => { video.currentTime = t % (video.duration || 1); }, { once: true });
        play();
    };
    if (tall.addEventListener) tall.addEventListener('change', onShape);
    label();
    play();
}

// muted loops that play only while on screen (aerosol line in section C)
function initInviewVideos() {
    const vids = document.querySelectorAll('[data-inview-video]');
    if (!vids.length || quietMedia() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting && !document.hidden) {
            v.preload = 'auto';
            const p = v.play();
            if (p && p.catch) p.catch(() => {});
        } else v.pause();
    }), { threshold: 0.2 });
    vids.forEach((v) => io.observe(v));
}

// factory film: a poster cover with a play button; the film then plays with its controls
function initFilm() {
    document.querySelectorAll('[data-film]').forEach((fig) => {
        const video = fig.querySelector('video');
        const cover = fig.querySelector('[data-film-play]');
        if (!video || !cover) return;
        cover.addEventListener('click', () => {
            fig.classList.add('is-playing');
            pauseOtherVideos(video);
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
            video.focus({ preventScroll: true });
        });
        video.addEventListener('play', () => { fig.classList.add('is-playing'); pauseOtherVideos(video); });
        video.addEventListener('ended', () => fig.classList.remove('is-playing'));
    });
}

// field videos: a muted preview under the mouse; the play button plays with sound and controls
function initApps() {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    document.querySelectorAll('.wl-app').forEach((card) => {
        const video = card.querySelector('video');
        const btn = card.querySelector('.wl-app__play');
        if (!video || !btn) return;
        video.controls = false;
        let preview = false;
        card.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse' || !fine.matches || quietMedia() || card.classList.contains('is-playing')) return;
            preview = true;
            video.muted = true;
            pauseOtherVideos(video);
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
        });
        card.addEventListener('pointerleave', () => {
            if (!preview) return;
            preview = false;
            video.pause();
        });
        btn.addEventListener('click', () => {
            preview = false;
            card.classList.add('is-playing');
            video.muted = false;
            video.controls = true;
            pauseOtherVideos(video);
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
        });
        video.addEventListener('play', () => { if (!preview) pauseOtherVideos(video); });
        video.addEventListener('ended', () => {
            card.classList.remove('is-playing');
            video.controls = false;
            video.currentTime = 0;
        });
    });
}

/* ---------------------------------------------------------------------
   Hareket: bloklar ekrana girerken bir kez yükselir; dev arka plan
   kelimeleri kaydırmayla yana kayar; bölüm fotoğrafları hafifçe yaklaşır;
   rakamlar sayar. Hareket azaltmada hepsi durağandır.
   --------------------------------------------------------------------- */
function initRise() {
    const els = document.querySelectorAll('[data-rise], .wl-split-line, [data-draw]');
    if (REDUCE_MOTION.matches || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    els.forEach((el) => io.observe(el));
}

function initScrollFx() {
    const drift = Array.from(document.querySelectorAll('[data-drift]'));
    const zoom = Array.from(document.querySelectorAll('[data-zoom]'));
    if ((!drift.length && !zoom.length) || REDUCE_MOTION.matches) return;
    let ticking = false;
    const progress = (el) => {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        if (r.bottom < -100 || r.top > vh + 100) return -1;
        return Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    };
    const update = () => {
        ticking = false;
        drift.forEach((el, i) => {
            const p = progress(el.parentElement);
            if (p < 0) return;
            el.style.setProperty('--bx', `${((p - 0.5) * (i % 2 ? 9 : -9)).toFixed(2)}vw`);
        });
        zoom.forEach((el) => {
            const p = progress(el);
            if (p < 0) return;
            el.style.setProperty('--zoom', (1.14 - Math.min(p, 0.6) * 0.23).toFixed(4));
        });
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
}

function initCountUp() {
    const els = Array.from(document.querySelectorAll('[data-count-up]')).filter((el) => /^\d+$/.test(el.textContent.trim()));
    if (!els.length || REDUCE_MOTION.matches || !('IntersectionObserver' in window)) return;
    const run = (el) => {
        const to = Number(el.textContent.trim());
        const t0 = performance.now();
        const dur = 1300;
        const step = (t) => {
            const k = Math.min(1, (t - t0) / dur);
            el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
            if (k < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
}

/* ---------------------------------------------------------------------
   E-posta bağlantıları ve canlı çalışma durumu
   --------------------------------------------------------------------- */
// <a data-mail="fason|aerosol|sivi|info">: adres CONTACT'tan gelir (tek yerden değişir)
function mailOf(key) {
    if (key === 'fason') return CONTACT.fason.email;
    const g = CONTACT.groups.find((x) => x.key === key);
    return g ? g.email : CONTACT.email;
}

function initMails() {
    document.querySelectorAll('a[data-mail]').forEach((a) => {
        const to = mailOf(a.getAttribute('data-mail'));
        a.href = `mailto:${to}`;
        if (a.textContent.indexOf('@') !== -1) a.textContent = to;
    });
}

// "Şu an açığız · 18:00'e kadar" (İstanbul saatiyle, pazartesi–cuma 09:00–18:00).
// Test: ?now=2026-12-15T10:30
const WORK = { open: 9 * 60, close: 18 * 60, days: [1, 2, 3, 4, 5] };
const DAY_NAMES = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

function istanbulNow() {
    const forced = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(new URLSearchParams(location.search).get('now') || '');
    if (forced) {
        const wd = new Date(Date.UTC(+forced[1], +forced[2] - 1, +forced[3])).getUTCDay();
        return { day: wd === 0 ? 7 : wd, min: +forced[4] * 60 + +forced[5] };
    }
    const parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach((p) => { parts[p.type] = p.value; });
    const day = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[parts.weekday];
    const min = (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10);
    if (!day || Number.isNaN(min)) throw new Error('unreadable time');
    return { day, min };
}

function workStatus(now) {
    const workday = WORK.days.indexOf(now.day) !== -1;
    if (workday && now.min >= WORK.open && now.min < WORK.close) return { open: true, state: 'Şu an açığız', detail: '18:00’e kadar' };
    if (workday && now.min < WORK.open) return { open: false, state: 'Şu an kapalıyız', detail: 'Bugün 09:00’da açılıyoruz' };
    let next = now.day;
    let steps = 0;
    do { next = (next % 7) + 1; steps += 1; } while (WORK.days.indexOf(next) === -1);
    return { open: false, state: 'Şu an kapalıyız', detail: `${steps === 1 ? 'Yarın' : DAY_NAMES[next]} 09:00’da açılıyoruz` };
}

function paintStatus() {
    let s;
    try { s = workStatus(istanbulNow()); } catch (err) { return; } // the static text stays
    document.querySelectorAll('[data-wx-status]').forEach((el) => {
        el.setAttribute('data-state', s.open ? 'open' : 'closed');
        const state = el.querySelector('[data-wx-status-state]');
        const detail = el.querySelector('[data-wx-status-detail]');
        if (state && state.textContent !== s.state) state.textContent = s.state;
        if (detail && detail.textContent !== s.detail) detail.textContent = s.detail;
    });
}

function initStatus() {
    if (!document.querySelector('[data-wx-status]')) return;
    paintStatus();
    setTimeout(() => { paintStatus(); setInterval(paintStatus, 60000); }, 60500 - (Date.now() % 60000));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) paintStatus(); });
}

// shared by every v4 page, after initWellaxShell()
function initPage() {
    document.documentElement.classList.add('wl-ready');
    initMails();
    initStatus();
    initRails();
    initProps();
    initPacks();
    initPoints();
    initInviewVideos();
    initFilm();
    initApps();
    initRise();
    initScrollFx();
    initCountUp();
}

/* ---------------------------------------------------------------------
   Ana sayfa
   --------------------------------------------------------------------- */
function initHome() {
    // eski bağlantılar: index.html?product=N → urun.html?id=N
    const legacy = Number(new URLSearchParams(location.search).get('product'));
    if (legacy && getProduct(legacy)) { location.replace(`urun.html?id=${legacy}`); return; }
    initHero();
    initPage();
}

/* ---------------------------------------------------------------------
   Ürün kataloğu (urunler.html): ?cat=anahtar, ?q=arama, #ara arama kutusu
   Filtresiz: A ve B grupları alt gruplarına ayrılmış bölümler halinde.
   --------------------------------------------------------------------- */
function initCatalogPage() {
    const root = document.getElementById('catalog-root');
    if (!root) return;
    const params = new URLSearchParams(location.search);
    let cat = hasCatalogFilter(params.get('cat')) ? params.get('cat') : 'all';
    let query = (params.get('q') || '').trim();
    const input = document.getElementById('catalog-search');
    const groupBar = document.querySelector('[data-cat-groups]');
    const subBar = document.querySelector('[data-cat-subs]');
    const countEl = document.querySelector('[data-cat-count]');
    const titleEl = document.querySelector('[data-cat-title]');
    if (input) input.value = query;

    const groupKey = (k) => (k === 'all' ? 'all' : (CATALOG_FILTERS[k].group || k));
    const grid = (items, current) => `<ul class="wl-grid">${items.map((p) => `<li>${productCardHTML(p, { tag: 'h3', current: current === p.id })}</li>`).join('')}</ul>`;
    const subSection = (k, items) => `
        <section class="wl-catsub" aria-labelledby="sub-${k}">
            <div class="wl-catsub__head">
                <h3 class="wl-catsub__title" id="sub-${k}">${escapeHTML(CATALOG_FILTERS[k].label)} <small>${items.length}</small></h3>
                <p>${escapeHTML((CATEGORY_INFO[k] || {}).desc || '')}</p>
            </div>
            ${grid(items)}
        </section>`;
    const groupSection = (g, only) => {
        const items = catalogProducts.filter(CATALOG_FILTERS[g.key].test);
        const subs = g.subs.map((k) => [k, items.filter(CATALOG_FILTERS[k].test)]).filter(([, list]) => list.length);
        return `
        <section class="wl-catgroup" id="grup-${g.key}" aria-labelledby="grp-${g.key}">
            <div class="wl-catgroup__head">
                <span class="wl-catgroup__letter" aria-hidden="true">${g.letter}</span>
                <div>
                    <p class="wl-eyebrow">${g.letter} · ${escapeHTML(g.short)} grubu · ${items.length} ürün</p>
                    <h2 class="wl-h3" id="grp-${g.key}">${escapeHTML(g.title)}</h2>
                </div>
                ${only ? '' : `<button type="button" class="wl-link" data-cat="${g.key}">Yalnız bu grup ${icon('arrow-right')}</button>`}
            </div>
            ${subs.map(([k, list]) => subSection(k, list)).join('')}
        </section>`;
    };

    function render(push) {
        const g = groupKey(cat);
        if (groupBar) groupBar.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === g)));
        const grp = GROUPS.find((x) => x.key === g);
        if (subBar) {
            subBar.hidden = !grp;
            subBar.innerHTML = grp
                ? [grp.key].concat(grp.subs).map((k) => `<button type="button" class="wl-tab" data-cat="${k}" aria-pressed="${k === cat}">${k === grp.key ? 'Tümü' : escapeHTML(CATALOG_FILTERS[k].label)} <small>${countProducts(k)}</small></button>`).join('')
                : '';
        }
        const tokens = searchTokens(query);
        const test = CATALOG_FILTERS[cat].test;
        const items = catalogProducts.filter((p) => test(p) && tokens.every((t) => productHaystack(p).includes(t)));
        let html;
        if (!items.length) {
            html = `<div class="wl-empty"><p class="wl-h3">Sonuç bulunamadı</p><p>“${escapeHTML(query)}” için ${cat === 'all' ? '' : `${escapeHTML(CATALOG_FILTERS[cat].label)} içinde `}ürün bulamadık. Farklı bir kelime deneyin ya da bize sorun.</p><div class="wl-empty__btns"><button type="button" class="wl-btn" data-cat-reset>Tüm ürünler</button><button type="button" class="wl-btn wl-btn--ghost" data-contact="Ürün sorusu" data-contact-message="${escapeHTML(query)}" data-topic="diger">Bize sorun</button></div></div>`;
        } else if (tokens.length) {
            html = grid(items);
        } else if (cat === 'all') {
            html = GROUPS.map((x) => groupSection(x, false)).join('');
        } else if (cat === g) {
            html = groupSection(grp, true);
        } else {
            html = grid(items);
        }
        root.innerHTML = html;
        if (countEl) countEl.textContent = tokens.length ? `${items.length} sonuç` : `${items.length} ürün`;
        if (titleEl) titleEl.textContent = cat === 'all' ? 'Tüm ürünler' : (cat === g ? grp.title : CATALOG_FILTERS[cat].label);
        wakeWhenNear(root);
        if (push) {
            const u = new URL(location.href);
            if (cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
            if (query) u.searchParams.set('q', query); else u.searchParams.delete('q');
            history.replaceState(null, '', u.pathname + u.search + u.hash);
        }
    }

    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-cat]');
        if (b && b.closest('.wl-catalog')) {
            cat = b.getAttribute('data-cat');
            render(true);
            if (b.closest('#catalog-root')) document.getElementById('katalog').scrollIntoView({ behavior: REDUCE_MOTION.matches ? 'auto' : 'smooth' });
            return;
        }
        if (e.target.closest('[data-cat-reset]')) {
            cat = 'all';
            query = '';
            if (input) input.value = '';
            render(true);
        }
    });
    if (input) {
        let timer = 0;
        input.addEventListener('input', () => {
            clearTimeout(timer);
            timer = setTimeout(() => { query = input.value.trim(); render(true); }, 140);
        });
        input.closest('form').addEventListener('submit', (e) => { e.preventDefault(); query = input.value.trim(); render(true); input.blur(); });
        if (location.hash === '#ara') setTimeout(() => input.focus({ preventScroll: false }), 200);
    }
    render(false);
}

/* ---------------------------------------------------------------------
   Ürün sayfası (urun.html?id=N): görsel sahne, bilgiler, özellikler,
   kullanım ve uyarılar; aynı alt gruptaki ürünler gerçek boylarıyla
   tek bir rafta; ardından benzer ürünler.
   --------------------------------------------------------------------- */
function productMissingHTML() {
    return `
    <section class="wl-phead wl-dark">
        <div class="wl-wrap wl-phead__inner">
            <p class="wl-eyebrow">Ürün bulunamadı</p>
            <h1 class="wl-h1">Bu ürün <span class="wl-outline">yok</span></h1>
            <p class="wl-lead">Aradığınız ürün katalogdan kaldırılmış ya da bağlantı hatalı olabilir.</p>
            <div class="wl-phead__btns"><a class="wl-btn wl-btn--light" href="urunler.html">Tüm ürünler ${icon('arrow-right')}</a></div>
        </div>
    </section>`;
}

function productPageHTML(item) {
    const g = groupOf(item);
    const sub = subKeyOf(item);
    const subLabel = CATALOG_FILTERS[sub].label;
    const vols = volumeList(item);
    const images = (item.images || []).length;
    const waText = `Merhaba, ${item.name} hakkında bilgi ve fiyat almak istiyorum.`;
    const specs = [['Ürün tipi', item.type]].concat(item.volume ? [['Hacim', item.volume]] : [])
        .concat(item.dilution ? [['Seyreltme', item.dilution]] : [])
        .concat((item.specs || []).filter((s) => s[0] !== 'Hacim' && s[0] !== 'Seyreltme'));
    const thumbs = images > 1
        ? `<div class="wl-prod__thumbs" role="group" aria-label="Ürün görselleri">${item.images.map((_, i) => `<button type="button" class="wl-prod__thumb" data-img="${i}" aria-pressed="${i === 0}" aria-label="Görsel ${i + 1}"><span class="wl-fig" style="--s:1;--ar:${cutRatio(item, i).toFixed(4)}">${cutSVG(item, { index: i, decorative: true, shine: false })}</span></button>`).join('')}</div>`
        : '';
    const siblings = catalogProducts.filter(CATALOG_FILTERS[sub].test);
    const related = catalogProducts.filter((p) => p.id !== item.id && subKeyOf(p) === sub)
        .concat(catalogProducts.filter((p) => p.id !== item.id && subKeyOf(p) !== sub && groupOf(p) === g))
        .slice(0, 10);
    return `
    <section class="wl-prod" aria-labelledby="prod-title">
        <div class="wl-wrap wl-prod__grid">
            <div class="wl-prod__stage" data-stage>
                <span class="wl-prod__word" aria-hidden="true">${escapeHTML(posterCase(item.short))}</span>
                ${vols.length ? `<span class="wl-pcard__vol wl-prod__vol">${escapeHTML(volumeLabel(item))}</span>` : ''}
                <span class="wl-prod__ruler" aria-hidden="true"></span>
                <span class="wl-prod__floor" aria-hidden="true"></span>
                <div class="wl-prod__fig" data-main-fig>${figHTML(item, { size: 'lg', shine: true, decorative: false })}</div>
                ${thumbs}
            </div>
            <div class="wl-prod__info">
                <ol class="wx-crumbs wl-crumbs">
                    <li><a href="index.html">Anasayfa</a></li>
                    <li><a href="urunler.html">Ürünlerimiz</a></li>
                    <li><a href="urunler.html?cat=${g.key}">${g.letter} · ${escapeHTML(g.short)}</a></li>
                    <li><a href="urunler.html?cat=${sub}">${escapeHTML(subLabel)}</a></li>
                </ol>
                <p class="wl-eyebrow"><b>${g.letter}</b> · ${escapeHTML(subLabel)}</p>
                <h1 class="wl-h1 wl-prod__title" id="prod-title">${escapeHTML(item.short)}</h1>
                <p class="wl-prod__name">${escapeHTML(item.name)}${item.packName ? ` <span>(${escapeHTML(item.packName)})</span>` : ''}</p>
                <p class="wl-lead">${escapeHTML(item.summary)}</p>
                ${(item.badges || []).length ? `<div class="wl-prod__badges">${item.badges.map((b) => `<span class="wl-pcard__badge">${escapeHTML(b)}</span>`).join('')}</div>` : ''}
                <dl class="wl-prod__specs">${specs.map((s) => `<div><dt>${escapeHTML(s[0])}</dt><dd>${escapeHTML(s[1])}</dd></div>`).join('')}</dl>
                <div class="wl-prod__btns">
                    <button type="button" class="wl-btn" data-contact="${escapeHTML(item.name)}" data-contact-message="${escapeHTML(`${item.name} için fiyat ve teklif almak istiyorum.`)}" data-topic="${g.key}">Teklif iste ${icon('arrow-right')}</button>
                    ${WHATSAPP_NUMBER ? `<a class="wl-btn wl-btn--ghost" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>` : ''}
                </div>
                <p class="wl-prod__note">${icon('factory')}<span>Wellax tesislerinde üretilir. Toptan ve bayi satışı için <a href="mailto:${(CONTACT.groups.find((x) => x.key === g.key) || CONTACT).email}">${(CONTACT.groups.find((x) => x.key === g.key) || CONTACT).email}</a></span></p>
            </div>
        </div>
    </section>

    <section class="wl-sec wl-sec--white wl-prod__more" aria-label="Ürün bilgileri">
        <div class="wl-wrap wl-prod__cols">
            <div class="wl-prod__col">
                <h2 class="wl-prod__h">Özellikler</h2>
                <ul class="wl-checks">${(item.features || []).map((f) => `<li>${icon('check')}<span>${escapeHTML(f)}</span></li>`).join('')}</ul>
            </div>
            ${item.usage ? `<div class="wl-prod__col"><h2 class="wl-prod__h">Kullanım</h2><p>${escapeHTML(item.usage)}</p></div>` : ''}
            ${item.warn ? `<div class="wl-prod__col wl-prod__col--warn"><h2 class="wl-prod__h">Uyarılar</h2><p>${escapeHTML(item.warn)}</p></div>` : ''}
            ${!item.usage && !item.warn ? `<div class="wl-prod__col"><h2 class="wl-prod__h">Teknik bilgi</h2><p>Kullanım talimatı, güvenlik bilgi formu ve toplu alım koşulları için ekibimize yazın; ürün etiketindeki talimatlara uyun.</p><p><button type="button" class="wl-link" data-contact="${escapeHTML(item.name)} teknik bilgi" data-topic="${g.key}">Teknik bilgi iste ${icon('arrow-right')}</button></p></div>` : ''}
        </div>
    </section>

    ${siblings.length > 1 ? `
    <section class="wl-sec wl-lineup" aria-labelledby="lineup-title">
        <div class="wl-wrap">
            <p class="wl-eyebrow">${g.letter} · ${escapeHTML(subLabel)}</p>
            <h2 class="wl-h2" id="lineup-title">Gerçek <span class="wl-outline">boyutlarıyla</span></h2>
            <p class="wl-lead">Aynı gruptaki ürünler yan yana, gerçek oranlarıyla. Bir ürüne dokunun, sayfası açılsın.</p>
        </div>
        <div class="wl-lineup__shelf" data-lineup>
            <ul class="wl-lineup__row">${siblings.map((p) => `<li${p.id === item.id ? ' class="is-current"' : ''}><a href="${productHref(p)}"${p.id === item.id ? ' aria-current="page"' : ''}>${figHTML(p, { lazy: true, shine: true })}<span class="wl-lineup__label"><b>${escapeHTML(p.short)}</b>${volumeLabel(p) ? `<small>${escapeHTML(volumeLabel(p))}</small>` : ''}</span></a></li>`).join('')}</ul>
        </div>
    </section>` : ''}

    ${related.length ? `
    <section class="wl-sec wl-sec--alt" aria-labelledby="rel-title">
        <div class="wl-wrap wl-facility__head">
            <div>
                <p class="wl-eyebrow">${g.letter} · ${escapeHTML(g.title)}</p>
                <h2 class="wl-h2" id="rel-title">Benzer <span class="wl-outline">ürünler</span></h2>
            </div>
            <a class="wl-link" href="urunler.html?cat=${g.key}">Tüm ${g.short.toLocaleLowerCase('tr')} ürünler ${icon('arrow-right')}</a>
        </div>
        <div class="wl-rail" data-related>
            <ul class="wl-rail__track" tabindex="0" aria-label="Benzer ürünler">${related.map((p) => `<li>${productCardHTML(p)}</li>`).join('')}</ul>
        </div>
    </section>` : ''}`;
}

function initProductPage() {
    const root = document.getElementById('product-root');
    if (!root) return;
    const id = Number(new URLSearchParams(location.search).get('id'));
    const item = getProduct(id);
    if (!item) {
        document.title = 'Ürün bulunamadı | Wellax';
        root.innerHTML = productMissingHTML();
        initPage();
        return;
    }
    document.title = `${item.name} | Wellax`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', `${item.name}: ${item.summary}`);
    root.innerHTML = productPageHTML(item);

    // more than one picture: the thumbnails swap the main one
    const main = root.querySelector('[data-main-fig]');
    root.querySelectorAll('[data-img]').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.getAttribute('data-img'));
        main.innerHTML = `<span class="wl-fig" style="--s:${sizeScale(item).toFixed(3)};--ar:${cutRatio(item, i).toFixed(4)}">${cutSVG(item, { index: i, size: 'lg', decorative: false })}</span>`;
        root.querySelectorAll('[data-img]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    root.querySelectorAll('[data-lineup], [data-related]').forEach(wakeWhenNear);
    // the lineup opens centred on the current product
    const cur = root.querySelector('.wl-lineup__row .is-current');
    const shelf = root.querySelector('[data-lineup]');
    if (cur && shelf) requestAnimationFrame(() => { shelf.scrollLeft = cur.offsetLeft - (shelf.clientWidth - cur.clientWidth) / 2; });
    initPage();
}

/* ---------------------------------------------------------------------
   İletişim sayfası: form konusu ?konu=anahtar ile seçili gelir
   --------------------------------------------------------------------- */
// eski bağlantıların ?konu= değerleri (bayilik, siparis, urun, fason, marka …) yeni konulara
const TOPIC_ALIAS = {
    bayi: 'bayilik', siparis: 'diger', 'sipariş': 'diger', toplu: 'diger', teklif: 'diger', toptan: 'diger',
    urun: 'diger', 'ürün': 'diger', bilgi: 'diger', fason: 'aerosol-fason', dolum: 'aerosol-fason',
    marka: 'aerosol-fason', 'markani-olustur': 'aerosol-fason', 'kendi-markan': 'aerosol-fason', 'private-label': 'aerosol-fason'
};

function initContactPage() {
    const raw = (new URLSearchParams(location.search).get('konu') || '').toLocaleLowerCase('tr');
    const topic = TOPIC_ALIAS[raw] || raw;
    const sel = document.getElementById('cf-topic');
    if (sel && topic && REQUEST_TOPICS.some((t) => t.key === topic)) sel.value = topic;
    initPage();
}
