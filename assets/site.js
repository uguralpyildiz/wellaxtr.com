/* =====================================================================
   WELLAX: sayfa betikleri
   Ana sayfa (video hero, kaydırmayla akan satırlar, tesis filmi,
   uygulama videoları, iletişim noktaları), ürün kataloğu, ürün
   sayfası, iletişim sayfası ve başvuru sayfasının slider'ı. Ürün verisi, site kabuğu ve yardımcılar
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
   (wellax.js, sizeScale); 600 ml kutu 150 ml kutudan, 23 L bidon 5 L
   bidondan büyük görünür. Gerçek oran yalnızca kartlarda kullanılır.
   --------------------------------------------------------------------- */
function productCardHTML(item, opts) {
    const o = opts || {};
    const vol = volumeLabel(item);
    const badge = (item.badges || [])[0];
    const Tag = o.tag || 'h3';
    return `
<article class="wl-pcard${o.current ? ' is-current' : ''}" data-id="${item.id}">
    <div class="wl-pcard__stage">
        ${badge ? `<span class="wl-pcard__badge">${escapeHTML(badge)}</span>` : ''}
        ${(isTrio(item) ? trioFigHTML : figHTML)(item, { lazy: o.lazy !== false, shine: true })}
    </div>
    <div class="wl-pcard__body">
        <div>
            <${Tag} class="wl-pcard__name"><a href="${productHref(item)}" title="${escapeHTML(item.name)}">${escapeHTML(item.short)}</a></${Tag}>
            <span class="wl-pcard__type">${escapeHTML(item.type)}</span>
        </div>
        ${vol ? `<span class="wl-pcard__vol">${escapeHTML(vol)}</span>` : ''}
    </div>
</article>`;
}

function cardGridHTML(items, opts) {
    const o = opts || {};
    return `<ul class="wl-grid${o.rail ? ' wl-grid--rail' : ''}">${items.map((p) => `<li>${productCardHTML(p, { current: o.current === p.id })}</li>`).join('')}</ul>`;
}

// wake lazy product pictures (cutSVG data-href) when their block comes near the screen
function wakeWhenNear(el) {
    if (!('IntersectionObserver' in window)) { wakeCuts(el); return; }
    const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { wakeCuts(el); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(el);
}

// products side by side at one height (fason pages): <div data-props="17,31,14">
function initProps(root) {
    (root || document).querySelectorAll('[data-props]').forEach((el) => {
        const items = el.getAttribute('data-props').split(',').map((x) => getProduct(Number(x))).filter(Boolean);
        el.innerHTML = items.map((p) => figHTML(p, { lazy: true, shine: false, uniform: true })).join('');
        el.setAttribute('style', `${el.getAttribute('style') ? el.getAttribute('style') + ';' : ''}${figRowStyle(items)}`);
        wakeWhenNear(el);
    });
}

/* ---------------------------------------------------------------------
   İletişim noktaları: aerosol ve sıvı ekiplerinin e-postaları ve üretim
   tesisi (CONTACT, wellax.js); yanında Wellax depo adresi.
   --------------------------------------------------------------------- */
// value: plain text (linked when href is given), or ready HTML
function contactRow(ico, label, value, href) {
    const v = value.html || (href ? `<a href="${href}">${escapeHTML(value)}</a>` : escapeHTML(value));
    return `<div>${icon(ico)}<dt>${escapeHTML(label)}</dt><dd>${v}</dd></div>`;
}

function mapsHref(address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function pointsHTML() {
    const groupCard = (g, i) => `
    <article class="wl-point" data-rise style="--d:${(i * 0.08).toFixed(2)}s">
        <h3>${escapeHTML(g.title)}</h3>
        <dl>
            ${contactRow('mail', 'E-posta', { html: mailLinksHTML(g, '<br>') })}
            ${g.plant ? contactRow('factory', 'Üretim tesisi', g.plant, mapsHref(g.plant)) : ''}
        </dl>
        <div class="wl-point__foot">
            <button type="button" class="wl-btn wl-btn--sm" data-contact="${escapeHTML(g.title)} hakkında talep" data-topic="${g.key}">Talep gönder</button>
            <a class="wl-btn wl-btn--sm wl-btn--ghost" href="${mailtoOf(g)}">E-posta yaz</a>
        </div>
    </article>`;
    const depot = `
    <article class="wl-point" data-rise style="--d:.16s">
        <h3>${escapeHTML(CONTACT.depot.title)}</h3>
        <dl>
            ${contactRow('map-pin', 'Adres', CONTACT.depot.address, mapsHref(CONTACT.depot.address))}
            ${contactRow('phone', 'Telefon ve WhatsApp', PHONE_LABEL, PHONE_HREF)}
            ${contactRow('mail', 'Genel bilgi ve bayilik', { html: mailLinksHTML(CONTACT, '<br>') })}
            ${contactRow('mail', 'Fason üretim', { html: mailLinksHTML(CONTACT.fason, '<br>') })}
            ${contactRow('clock', 'Çalışma saatleri', CONTACT.hours)}
        </dl>
        <div class="wl-point__foot">
            <a class="wl-btn wl-btn--sm" href="${PHONE_HREF}">Arayın</a>
            <a class="wl-btn wl-btn--sm wl-btn--ghost" href="${mapsHref(CONTACT.depot.address)}" target="_blank" rel="noopener">Yol tarifi</a>
        </div>
    </article>`;
    return CONTACT.groups.map(groupCard).join('') + depot;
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

// Home hero: the background video, and in front of it the Wellax product of the scene on screen.
// The video is cut in equal scenes (HERO_SCENE seconds, in the order of data-hero-products) and the
// next scene starts to fade in HERO_FADE seconds early; the products follow the video's own clock.
// Where the video cannot play (low power mode, a failed download) a plain timer moves them on.
// Reduced motion or data saver: the poster and the first product stay, the bars still change it.
const HERO_SCENE = 3.8;
const HERO_FADE = 0.6;
const HERO_IMG_DIR = 'assets/media/hero/';

function heroStage(hero) {
    const el = hero.querySelector('[data-hero-products]');
    const items = el ? el.getAttribute('data-hero-products').split(',').map((id) => getProduct(Number(id))).filter(Boolean) : [];
    if (!items.length) return null;
    const label = (p) => `${p.short}, ${p.type.toLocaleLowerCase('tr')}`;
    // the canisters are wide: a little lower than the cans, so every product weighs the same
    el.innerHTML = `
<div class="wl-hero__figs" aria-hidden="true">${items.map((p) => `<span class="wl-hero__fig" data-pos="wait" style="--k:${p.group === 'sivi' ? '.76' : '1'}"><img alt="" decoding="async" data-src="${HERO_IMG_DIR}${productSlug(p)}.webp"></span>`).join('')}</div>
<div class="wl-hero__bars" role="group" aria-label="Videodaki ürünler">${items.map((p) => `<button type="button" aria-label="${escapeHTML(label(p))}"><i></i></button>`).join('')}</div>
<a class="wl-hero__cap" href="${productHref(items[0])}"><b></b><span></span></a>`;
    const figs = [...el.querySelectorAll('.wl-hero__fig')];
    const bars = [...el.querySelectorAll('.wl-hero__bars button')];
    const cap = el.querySelector('.wl-hero__cap');
    const n = items.length;
    let current = -1;
    let swap = 0;
    const wake = (i) => {
        const img = figs[(i + n) % n].firstChild;
        const src = img.getAttribute('data-src');
        if (!src) return;
        img.removeAttribute('data-src');
        img.addEventListener('load', () => img.parentNode.classList.add('is-loaded'), { once: true });
        img.src = src;
    };
    const caption = () => {
        const p = items[current];
        cap.setAttribute('href', productHref(p));
        cap.firstChild.textContent = p.short;
        cap.lastChild.textContent = p.type;
        cap.classList.remove('is-changing');
    };
    const show = (i) => {
        if (i === current) return;
        const first = current < 0;
        current = i;
        [0, 1, 2].forEach((d) => wake(i + d));
        // 0 in front, 1 and 2 waiting behind it on the right, the last one leaving on the left
        figs.forEach((f, k) => {
            const d = (k - i + n) % n;
            f.setAttribute('data-pos', d === n - 1 && n > 3 ? 'out' : (d < 3 ? d : 'wait'));
        });
        bars.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        clearTimeout(swap);
        if (first || REDUCE_MOTION.matches) { caption(); return; }
        cap.classList.add('is-changing');
        swap = setTimeout(caption, 260);
    };
    const total = n * HERO_SCENE;
    return {
        el, bars, total,
        start: (i) => i * HERO_SCENE,
        draw(t) {
            const i = Math.floor((t % total + HERO_FADE) / HERO_SCENE) % n;
            show(i);
            const done = ((t % total + HERO_FADE) % HERO_SCENE) / HERO_SCENE;
            bars.forEach((b, k) => b.style.setProperty('--p', k < i ? 1 : (k === i ? done.toFixed(3) : 0)));
        }
    };
}

function initHero() {
    const hero = document.querySelector('[data-hero]');
    if (!hero) return;
    const video = hero.querySelector('video');
    const toggle = hero.querySelector('[data-hero-toggle]');
    if (!video) return;
    const poster = hero.querySelector('.wl-hero__poster img');
    const tall = window.matchMedia('(max-aspect-ratio: 4/5)');
    const stage = heroStage(hero);
    let userPaused = quietMedia();
    let onScreen = true;
    let held = false;       // the keyboard is on the product link: it must not change under it

    const source = () => video.getAttribute(tall.matches ? 'data-tall' : 'data-wide');
    const load = () => {
        const src = source();
        // the same image as the video's own poster, for browsers that paint the video box early
        const still = poster && poster.currentSrc;
        if (still && video.getAttribute('poster') !== still) video.setAttribute('poster', still);
        if (src && video.getAttribute('src') !== src) { video.setAttribute('src', src); video.load(); }
    };
    const label = () => {
        hero.classList.toggle('is-paused', userPaused);
        if (toggle) toggle.setAttribute('aria-label', userPaused ? 'Arka plan videosunu oynat' : 'Arka plan videosunu durdur');
    };

    // the products' clock: the video's time while it moves, a timer once it has stood still for 4 s
    let clock = 0;
    let raf = 0;
    let last = 0;
    let seen = -1;
    let seenAt = 0;
    let want = 0;           // where the video should start once its file is there
    const running = () => !userPaused && !held && onScreen && !document.hidden;
    const frame = (now) => {
        raf = 0;
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        if (!want && video.currentTime !== seen) { seen = video.currentTime; seenAt = now; clock = seen; }
        else if (now - seenAt > 4000) clock = (clock + dt) % stage.total;
        stage.draw(clock);
        tick();
    };
    const tick = () => {
        if (!stage || raf) return;
        if (running()) raf = requestAnimationFrame(frame); else last = 0;
    };

    const play = () => {
        if (!running()) return;
        load();
        const p = video.play();
        // refused (low power mode): the poster stays and the timer takes over at once
        if (p && p.catch) p.catch((e) => { if (e && e.name === 'NotAllowedError') seenAt = -Infinity; });
        if (!last) seenAt = performance.now();
        tick();
    };
    if (toggle) toggle.addEventListener('click', () => {
        userPaused = !userPaused;
        if (userPaused) video.pause(); else play();
        label();
    });
    if (stage) {
        stage.draw(0);
        stage.bars.forEach((b, i) => b.addEventListener('click', () => {
            clock = stage.start(i);
            if (video.readyState > 0) video.currentTime = clock; else want = clock;
            stage.draw(clock);
        }));
        const link = stage.el.querySelector('.wl-hero__cap');
        link.addEventListener('focus', () => { if (link.matches(':focus-visible')) { held = true; video.pause(); } });
        link.addEventListener('blur', () => { if (held) { held = false; play(); } });
    }
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            onScreen = entries[0].isIntersecting;
            if (onScreen) play(); else video.pause();
        }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else play(); });
    video.addEventListener('loadedmetadata', () => { if (want) video.currentTime = want % (video.duration || 1); want = 0; });
    const onShape = () => {
        if (!video.getAttribute('src')) return;
        want = video.currentTime;
        load();
        play();
    };
    if (tall.addEventListener) tall.addEventListener('change', onShape);
    label();
    play();
}

// Fason product lists: on phones each group folds under its heading (the first starts open);
// wider screens, and visitors without script, see every list.
function initRange() {
    const groups = [...document.querySelectorAll('[data-range] .wl-range__group')].filter((g) => g.querySelector('ul'));
    if (!groups.length) return;
    const phone = window.matchMedia('(max-width: 680px)');
    const rows = groups.map((g, i) => {
        const h = g.querySelector('h3');
        return { h, name: h.textContent, n: g.querySelectorAll('li').length, list: g.querySelector('ul'), open: i === 0 };
    });
    const draw = () => rows.forEach((r) => {
        if (!phone.matches) { r.h.textContent = r.name; r.list.hidden = false; return; }
        r.h.innerHTML = `<button type="button" class="wl-range__btn" aria-expanded="${r.open}" aria-controls="${r.list.id}"><span>${escapeHTML(r.name)}</span><small>${r.n} ürün</small>${icon('chevron-down')}</button>`;
        r.list.hidden = !r.open;
        r.h.firstChild.addEventListener('click', (e) => {
            r.open = !r.open;
            r.list.hidden = !r.open;
            e.currentTarget.setAttribute('aria-expanded', String(r.open));
        });
    });
    draw();
    if (phone.addEventListener) phone.addEventListener('change', draw);
}

// muted loops that play only while on screen (the aerosol line, the production stages)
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
   Slider (fason üretim başvurusu): fotoğraflar ve kısa videolar sırayla,
   kendiliğinden geçer; sonuncudan sonra başa döner. Fotoğraf PHOTO_MS
   kalır, video bir kez oynar. Ekranda değilken ve sekme gizliyken
   bekler; durdur düğmesi kalıcı olarak durdurur (fareyle üzerine gelmek
   durdurmaz: tıklanan video donmasın). Hareket azaltma ya da veri tasarrufunda
   kendiliğinden geçmez, videolar posterde kalır (oynat düğmesi başlatır).
   Videolar data-src'den yalnızca sırası gelince yüklenir, fotoğraflar ve
   video posterleri (data-src, data-srcset, data-poster) bir önceki slayt
   gösterilirken; ilk slaytın posteri hemen gelir. <figure> içinde
   olmadıkları için _seo/build.py onları VideoObject saymaz.
   --------------------------------------------------------------------- */
function initSlider(root) {
    const slides = Array.from(root.querySelectorAll('.wl-slide'));
    const caps = Array.from(root.querySelectorAll('.wl-slider__cap'));
    const segs = Array.from(root.querySelectorAll('.wl-slider__seg'));
    const capsBox = root.querySelector('.wl-slider__caps');
    const stage = root.querySelector('.wl-slider__stage');
    const toggle = root.querySelector('[data-slider-toggle]');
    const N = slides.length;
    if (N < 2) return;
    const PHOTO_MS = 6000;
    const FADE_MS = 900;
    const STALL_MS = 4000; // a video that has not started by then shows its poster for a photo's time
    const holds = new Set(['away']); // why it waits: away (off screen), hidden (tab), user (stopped)
    if (quietMedia()) holds.add('user');
    const leaving = new Map();
    let index = 0;
    let elapsed = 0;
    let last = 0;
    let raf = 0;

    const running = () => holds.size === 0;
    const videoOf = (i) => slides[i].querySelector('video');
    // pictures of a slide: on the slide before it, whatever the motion settings
    function dress(i) {
        slides[i].querySelectorAll('img[data-src]').forEach((el) => {
            if (el.dataset.srcset) { el.srcset = el.dataset.srcset; el.removeAttribute('data-srcset'); }
            el.src = el.dataset.src;
            el.removeAttribute('data-src');
        });
        slides[i].querySelectorAll('video[data-poster]').forEach((el) => {
            el.poster = el.dataset.poster;
            el.removeAttribute('data-poster');
        });
    }
    const asPhoto = (v) => !v || v.dataset.stalled === '1';
    function load(i) {
        const v = videoOf(i);
        if (v && !v.getAttribute('src') && v.dataset.src) {
            v.preload = 'auto';
            v.src = v.dataset.src;
        }
    }
    function play(v) {
        load(slides.findIndex((s) => s.contains(v)));
        const p = v.play();
        if (p && p.catch) p.catch(() => { v.dataset.stalled = '1'; });
    }
    function fill(i, p) {
        segs[i].style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4));
    }
    function tick(t) {
        raf = 0;
        if (!running()) return;
        const dt = last ? Math.min(t - last, 100) : 0;
        last = t;
        elapsed += dt;
        const v = videoOf(index);
        if (v && !asPhoto(v) && v.currentTime === 0 && elapsed > STALL_MS) v.dataset.stalled = '1';
        if (asPhoto(v)) {
            if (v && !v.paused) v.pause();
            fill(index, elapsed / PHOTO_MS);
            if (elapsed >= PHOTO_MS) { go(index + 1); return; }
        } else {
            fill(index, v.duration ? v.currentTime / v.duration : 0);
        }
        raf = requestAnimationFrame(tick);
    }
    function sync() {
        const on = running();
        root.classList.toggle('is-held', !on);
        const v = videoOf(index);
        if (on) {
            if (v && !asPhoto(v)) play(v);
            if (!quietMedia()) load((index + 1) % N);
            last = 0;
            if (!raf) raf = requestAnimationFrame(tick);
        } else {
            if (v) v.pause();
            cancelAnimationFrame(raf);
            raf = 0;
        }
        const stopped = holds.has('user');
        toggle.setAttribute('aria-label', stopped ? 'Oynat' : 'Durdur');
        toggle.innerHTML = icon(stopped ? 'play' : 'pause');
        // announce slide changes only while it does not move on by itself
        capsBox.setAttribute('aria-live', stopped ? 'polite' : 'off');
    }
    function hold(why, on) {
        if (on === holds.has(why)) return;
        if (on) holds.add(why); else holds.delete(why);
        sync();
    }
    function go(i) {
        const n = (i + N) % N;
        if (n === index) return;
        const prev = index;
        index = n;
        elapsed = 0;
        last = 0;
        // the old slide stays under the new one while it fades in, then rests (its video rewound)
        clearTimeout(leaving.get(prev));
        slides[prev].classList.remove('is-active');
        slides[prev].classList.add('is-leaving');
        leaving.set(prev, setTimeout(() => {
            slides[prev].classList.remove('is-leaving');
            const pv = videoOf(prev);
            if (pv && prev !== index) { pv.pause(); if (pv.readyState) pv.currentTime = 0; }
        }, FADE_MS));
        clearTimeout(leaving.get(n));
        slides[n].classList.remove('is-leaving');
        slides[n].classList.add('is-active');
        slides.forEach((s, j) => { if (j === n) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
        caps.forEach((c, j) => {
            c.classList.toggle('is-active', j === n);
            if (j === n) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
        });
        segs.forEach((s, j) => {
            fill(j, j < n ? 1 : 0);
            if (j === n) s.setAttribute('aria-current', 'true'); else s.removeAttribute('aria-current');
        });
        dress(n);
        dress((n + 1) % N);
        const v = videoOf(n);
        if (v) delete v.dataset.stalled; // a slow start last time gets another chance
        if (v && v.readyState) v.currentTime = 0;
        if (running() && v && !asPhoto(v)) play(v);
        if (running() && !quietMedia()) load((n + 1) % N);
        cancelAnimationFrame(raf);
        raf = running() ? requestAnimationFrame(tick) : 0;
    }

    slides.forEach((s) => {
        const v = s.querySelector('video');
        if (v) v.addEventListener('ended', () => { if (slides[index] === s) go(index + 1); });
    });
    root.querySelector('[data-slider-prev]').addEventListener('click', () => go(index - 1));
    root.querySelector('[data-slider-next]').addEventListener('click', () => go(index + 1));
    segs.forEach((s, j) => s.addEventListener('click', () => go(j)));
    toggle.addEventListener('click', () => hold('user', !holds.has('user')));
    root.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') go(index - 1);
        else if (e.key === 'ArrowRight') go(index + 1);
        else return;
        e.preventDefault();
    });
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    // a sideways swipe on touch screens
    let sx = null;
    let sy = 0;
    stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
    stage.addEventListener('pointercancel', () => { sx = null; });
    stage.addEventListener('pointerup', (e) => {
        if (sx === null) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        sx = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
    });
    dress(0);
    dress(1);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => hold('away', !entries[entries.length - 1].isIntersecting), { threshold: 0.25 }).observe(root);
    } else {
        holds.delete('away');
    }
    sync();
}

function initSliders() {
    document.querySelectorAll('[data-slider]').forEach(initSlider);
}

/* ---------------------------------------------------------------------
   Hareket: bloklar ekrana girerken bir kez hafifçe yükselir; rakamlar
   sayar. Hareket azaltmada hepsi durağandır.
   --------------------------------------------------------------------- */
function initRise() {
    // [data-open] rows uncover their picture, once a good part of the row is on screen
    const els = document.querySelectorAll('[data-rise], [data-open]');
    if (REDUCE_MOTION.matches || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const seen = (entries, io) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
    const rise = new IntersectionObserver(seen, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    const open = new IntersectionObserver(seen, { threshold: 0.22 });
    els.forEach((el) => (el.hasAttribute('data-open') ? open : rise).observe(el));
}

// Drift: [data-drift] blocks get --p, from -1 (coming in at the bottom of the screen) to 1 (leaving at
// the top); the stylesheet moves outlined words, pictures and the running title with it. The value
// eases after the scroll, so the wheel's steps do not show. Off with reduced motion.
function initDrift() {
    const els = document.querySelectorAll('[data-drift]');
    if (!els.length || REDUCE_MOTION.matches || !('IntersectionObserver' in window)) return;
    const live = new Map();
    let raf = 0;
    let last = 0;
    const target = (el) => {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        return Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2)));
    };
    // frame times are compared only with each other: a scroll event's clock can be ahead of its own frame,
    // and a negative step would push the value away from its target. After a rest: one ordinary frame.
    const step = (now) => {
        const dt = last ? Math.max(0, Math.min(0.05, (now - last) / 1000)) : 1 / 60;
        const k = 1 - Math.pow(0.0016, dt);
        let moving = false;
        [...live.keys()].map((el) => [el, target(el)]).forEach(([el, to]) => {
            const from = live.get(el);
            const next = from === null || Math.abs(to - from) < 0.0006 ? to : from + (to - from) * k;
            if (next !== to) moving = true;
            live.set(el, next);
            el.style.setProperty('--p', next.toFixed(4));
        });
        last = moving ? now : 0;
        raf = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!raf && live.size) raf = requestAnimationFrame(step); };
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { if (!live.has(e.target)) live.set(e.target, null); } else live.delete(e.target); });
        wake();
    }, { rootMargin: '12% 0px' });
    els.forEach((el) => io.observe(el));
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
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
    return key === 'fason' ? CONTACT.fason : CONTACT.groups.find((x) => x.key === key) || CONTACT;
}

function initMails() {
    document.querySelectorAll('a[data-mail]').forEach((a) => {
        const to = mailOf(a.getAttribute('data-mail'));
        a.href = mailtoOf(to);
        if (a.textContent.indexOf('@') !== -1) a.textContent = to.emails.join(', ');
    });
}

// "Şu an açığız, 18:00'e kadar" (İstanbul saatiyle, pazartesi-cuma 09:00-18:00).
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

// shared by every page, after initWellaxShell()
function initPage() {
    document.documentElement.classList.add('wl-ready');
    initMails();
    initStatus();
    initProps();
    initPoints();
    initInviewVideos();
    initRange();
    initFilm();
    initApps();
    initSliders();
    initRise();
    initDrift();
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
   Filtresiz: aerosol ve sıvı grupları, alt gruplarına ayrılmış bölümler
   halinde; kartlarda ürünler gerçek oranlarıyla durur.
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
    if (input) input.value = query;

    const groupKey = (k) => (k === 'all' ? 'all' : (CATALOG_FILTERS[k].group || k));
    const subHead = (k, n, Tag) => `
            <div class="wl-catsub__head">
                <${Tag} id="sub-${k}">${escapeHTML(CATALOG_FILTERS[k].label)}</${Tag}>
                <small>${n} ürün</small>
                <p>${escapeHTML((CATEGORY_INFO[k] || {}).desc || '')}</p>
            </div>`;
    const subSection = (k, items) => `
        <section class="wl-catsub" aria-labelledby="sub-${k}">${subHead(k, items.length, 'h3')}
            ${cardGridHTML(items)}
        </section>`;
    const groupSection = (g) => {
        const items = catalogProducts.filter(CATALOG_FILTERS[g.key].test);
        const subs = g.subs.map((k) => [k, items.filter(CATALOG_FILTERS[k].test)]).filter(([, list]) => list.length);
        return `
        <section class="wl-catgroup" id="grup-${g.key}" aria-labelledby="grp-${g.key}">
            <div class="wl-catgroup__head">
                <h2 class="wl-h2" id="grp-${g.key}">${escapeHTML(g.title)}</h2>
                <span>${items.length} ürün</span>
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
            html = `<div class="wl-empty"><p class="wl-h3">Sonuç bulunamadı</p><p>“${escapeHTML(query)}” için ${cat === 'all' ? '' : `${escapeHTML(CATALOG_FILTERS[cat].label)} içinde `}ürün bulamadık. Farklı bir kelime deneyin ya da bize sorun.</p><div class="wl-btns"><button type="button" class="wl-btn" data-cat-reset>Tüm ürünler</button><button type="button" class="wl-btn wl-btn--ghost" data-contact="Ürün sorusu" data-contact-message="${escapeHTML(query)}" data-topic="diger">Bize sorun</button></div></div>`;
        } else if (tokens.length) {
            html = `<section class="wl-catsub wl-catsub--solo" aria-labelledby="sub-search"><div class="wl-catsub__head"><h2 class="wl-h3" id="sub-search">“${escapeHTML(query)}” için sonuçlar</h2><small>${items.length} ürün</small></div>${cardGridHTML(items)}</section>`;
        } else if (cat === 'all') {
            html = GROUPS.map((x) => groupSection(x)).join('');
        } else if (cat === g) {
            html = groupSection(grp);
        } else {
            html = `<section class="wl-catsub wl-catsub--solo" aria-labelledby="sub-${cat}">${subHead(cat, items.length, 'h2')}${cardGridHTML(items)}</section>`;
        }
        root.innerHTML = html;
        if (countEl) countEl.textContent = `${items.length} ürün`;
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
            const top = document.getElementById('katalog');
            if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: REDUCE_MOTION.matches ? 'auto' : 'smooth' });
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
   Ürün sayfası (urun.html?id=N): görsel, bilgiler, özellikler, kullanım
   ve uyarılar; ardından aynı gruptan üç ürün kartı.
   --------------------------------------------------------------------- */
function productMissingHTML() {
    return `
    <section class="wl-phead">
        <div class="wl-wrap">
            <ol class="wx-crumbs wl-crumbs" aria-label="Sayfa yolu">
                <li><a href="index.html">Anasayfa</a></li>
                <li><a href="urunler.html">Ürünler</a></li>
            </ol>
            <h1 class="wl-h1">Ürün bulunamadı</h1>
            <p class="wl-lead" style="margin-top:16px">Aradığınız ürün katalogdan kaldırılmış ya da bağlantı hatalı olabilir.</p>
            <div class="wl-btns"><a class="wl-btn" href="urunler.html">Tüm ürünler ${icon('arrow-right')}</a></div>
        </div>
    </section>`;
}

function productPageHTML(item) {
    const g = groupOf(item);
    const sub = subKeyOf(item);
    const subLabel = CATALOG_FILTERS[sub].label;
    const images = (item.images || []).length;
    const team = CONTACT.groups.find((x) => x.key === g.key) || CONTACT;
    const waText = `Merhaba, ${item.name} hakkında bilgi ve fiyat almak istiyorum.`;
    const specs = [['Ürün tipi', item.type]].concat(item.volume ? [['Hacim', item.volume]] : [])
        .concat(item.dilution ? [['Seyreltme', item.dilution]] : [])
        .concat((item.specs || []).filter((x) => x[0] !== 'Hacim' && x[0] !== 'Seyreltme'));
    const thumbs = images > 1
        ? `<div class="wl-prod__thumbs" role="group" aria-label="Ürün görselleri">${item.images.map((_, i) => `<button type="button" class="wl-prod__thumb" data-img="${i}" aria-pressed="${i === 0}" aria-label="Görsel ${i + 1}"><span class="wl-fig" style="--s:1;--ar:${cutRatio(item, i).toFixed(4)}">${cutSVG(item, { index: i, decorative: true, shine: false })}</span></button>`).join('')}</div>`
        : '';
    const related = catalogProducts.filter((p) => p.id !== item.id && subKeyOf(p) === sub)
        .concat(catalogProducts.filter((p) => p.id !== item.id && subKeyOf(p) !== sub && groupOf(p) === g))
        .slice(0, 3);
    const cols = [
        `<div class="wl-prod__col"><h2 class="wl-prod__h">Özellikler</h2><ul class="wl-checks">${(item.features || []).map((f) => `<li>${icon('check')}<span>${escapeHTML(f)}</span></li>`).join('')}</ul></div>`
    ];
    if (item.usage) cols.push(`<div class="wl-prod__col"><h2 class="wl-prod__h">Kullanım</h2><p>${escapeHTML(item.usage)}</p></div>`);
    if (item.warn) cols.push(`<div class="wl-prod__col"><h2 class="wl-prod__h">Uyarılar</h2><p>${escapeHTML(item.warn)}</p></div>`);
    if (!item.usage && !item.warn) cols.push(`<div class="wl-prod__col"><h2 class="wl-prod__h">Teknik bilgi</h2><p>Kullanım talimatı, güvenlik bilgi formu ve toplu alım koşulları için ekibimize yazın. Ürün etiketindeki talimatlara uyun.</p><p><button type="button" class="wl-link" data-contact="${escapeHTML(item.name)} teknik bilgi" data-topic="${g.key}">Teknik bilgi isteyin ${icon('arrow-right')}</button></p></div>`);
    return `
    <section class="wl-prod" aria-labelledby="prod-title">
        <div class="wl-wrap">
            <ol class="wx-crumbs wl-crumbs" aria-label="Sayfa yolu">
                <li><a href="index.html">Anasayfa</a></li>
                <li><a href="urunler.html">Ürünler</a></li>
                <li><a href="urunler.html?cat=${g.key}">${escapeHTML(g.title)}</a></li>
                <li><a href="urunler.html?cat=${sub}">${escapeHTML(subLabel)}</a></li>
            </ol>
            <div class="wl-prod__grid">
                <div class="wl-prod__stage" data-stage>
                    <div class="wl-prod__fig" data-main-fig>${figHTML(item, { size: 'lg', shine: true, decorative: false, uniform: true })}</div>
                    ${thumbs}
                </div>
                <div class="wl-prod__info">
                    <h1 class="wl-h1" id="prod-title">${escapeHTML(item.short)}</h1>
                    <p class="wl-prod__name">${escapeHTML(item.name)}</p>
                    <p class="wl-lead">${escapeHTML(item.summary)}</p>
                    ${(item.badges || []).length ? `<div class="wl-prod__badges">${item.badges.map((b) => `<span class="wl-badge">${escapeHTML(b)}</span>`).join('')}</div>` : ''}
                    <dl class="wl-prod__specs">${specs.map((x) => `<div><dt>${escapeHTML(x[0])}</dt><dd>${escapeHTML(x[1])}</dd></div>`).join('')}</dl>
                    <div class="wl-btns">
                        <button type="button" class="wl-btn" data-contact="${escapeHTML(item.name)}" data-contact-message="${escapeHTML(`${item.name} için fiyat ve teklif almak istiyorum.`)}" data-topic="${g.key}">Teklif iste</button>
                        ${WHATSAPP_NUMBER ? `<a class="wl-btn wl-btn--ghost" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>` : ''}
                    </div>
                    <p class="wl-prod__note">${icon('factory')}<span>Wellax tesislerinde üretilir. Toptan ve bayi satışı için: ${mailLinksHTML(team)}</span></p>
                </div>
            </div>
        </div>
    </section>

    <section class="wl-sec wl-sec--alt" aria-label="Ürün bilgileri">
        <div class="wl-wrap wl-prod__cols">${cols.join('')}</div>
    </section>

    ${related.length ? `
    <section class="wl-sec" aria-labelledby="rel-title">
        <div class="wl-wrap">
            <div class="wl-head">
                <div class="wl-head__text"><h2 class="wl-h2" id="rel-title">Benzer ürünler</h2></div>
                <a class="wl-link" href="urunler.html?cat=${g.key}">Tüm ${g.title.toLocaleLowerCase('tr')} ${icon('arrow-right')}</a>
            </div>
            <div data-related>${cardGridHTML(related, { rail: true })}</div>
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
        main.innerHTML = `<span class="wl-fig" style="--s:1;--ar:${cutRatio(item, i).toFixed(4)}">${cutSVG(item, { index: i, size: 'lg', decorative: false })}</span>`;
        root.querySelectorAll('[data-img]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    root.querySelectorAll('[data-related]').forEach(wakeWhenNear);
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
