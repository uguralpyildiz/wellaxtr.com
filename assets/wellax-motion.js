/* =====================================================================
   WELLAX: hareket katmanı
   GSAP 3.15 + ScrollTrigger + SplitText (jsDelivr CDN)
   ---------------------------------------------------------------------
   Tek fikir: hız.
   - Hero: fotoğraf hızlı bir kamera savruluşuyla netleşir, WELLAX logosu
     aracın arkasından süzülür, LED bar iki kez yanıp söner; aşağı
     kaydırınca kamera araca yaklaşır, logo arkada yukarı kayar.
     İmleci takip eden hiçbir ışık yok.
   - Sayfa geçişi: eğik siyah panel hız çizgileriyle ekranı süpürür,
     sayfa arabanın arkasında sürüklenir. Ürün detayında ürün drift
     yaparak girer, üzerinden bir ışık geçer.
   - Bölümler: bir kez oynayan hafif girişler ve ölçülü paralaks.
   GSAP yüklenemezse ya da "hareketi azalt" açıksa site statik çalışır.
   ===================================================================== */
(function () {
    'use strict';

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const $ = (sel, ctx) => (ctx || document).querySelector(sel);
    const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
    const SHIFT_KEY = 'wx-shift';

    // Until this moment (performance.now) the page entrance is still covering the screen;
    // scroll entrances that fire earlier wait for it instead of playing under the cover.
    let gate = 0;
    const wait = () => Math.max(0, (gate - performance.now()) / 1000);
    // true when the CSS failsafe already showed the [data-intro] copy: no entrance may replay it
    let introDone = false;

    const ready = () => !!(window.gsap && window.ScrollTrigger) && !reduceMotion.matches;
    window.wxMotionReady = ready;
    // false once the static fallback took over: late events must not animate anything
    const live = () => root.classList.contains('wx-motion');

    /* ---------------------------------------------------------------
       Shared pieces
       --------------------------------------------------------------- */

    // Line-by-line entrance. SplitText re-splits when fonts load or the width changes and
    // keeps the tween's progress; without the plugin the element enters as one block.
    function lines(el, from, to) {
        const h = { played: false, tween: null };
        if (!el) return { play() {} };
        const build = (targets) => {
            h.tween = gsap.fromTo(targets, from, Object.assign({}, to, { paused: !h.played }));
            return h.tween;
        };
        if (window.SplitText && !el.querySelector('img, svg')) {
            // split at the final size: the two-line fit (wellax.js) first. A later refit re-splits
            // through el._wxSplit; the returned tween keeps its progress across splits.
            if (typeof window.wxFitHeading === 'function') window.wxFitHeading(el);
            el._wxSplit = SplitText.create(el, {
                type: 'lines',
                linesClass: 'wx-line',
                autoSplit: true,
                onSplit: (self) => {
                    // never three lines: one step smaller and split again, once this split is done
                    if (self.lines.length > 2 && !h.refit && typeof window.wxFitStep === 'function') {
                        h.refit = true;
                        queueMicrotask(() => { h.refit = false; if (window.wxFitStep(el)) self.split(); });
                    }
                    return build(self.lines);
                }
            });
        } else {
            build(el);
        }
        return {
            play(delay) {
                if (h.played) return;
                h.played = true;
                const go = () => { if (h.tween) h.tween.play(); };
                if (delay > 0) gsap.delayedCall(delay, go); else go();
            }
        };
    }

    // One-time entrance when the trigger scrolls into view
    function onEnter(trigger, fn, start) {
        if (!trigger) return;
        ScrollTrigger.create({ trigger, start: start || 'top 86%', once: true, onEnter: () => fn(wait()) });
    }

    // Light streaks crossing a distance; deterministic spread so every run looks the same
    function streakRun(list, span, distance, ease) {
        const tl = gsap.timeline();
        const dist = distance || window.innerWidth;
        list.forEach((s, i) => {
            const d = span * (0.62 + ((i * 37) % 10) / 26);
            const at = (((i * 53) % 10) / 10) * span * 0.35;
            tl.fromTo(s, { x: -dist * 0.4 }, { x: dist * 1.1, duration: d, ease: ease || 'power2.in' }, at)
                .fromTo(s, { opacity: 0 }, { opacity: 1, duration: d * 0.25, ease: 'none' }, at)
                .to(s, { opacity: 0, duration: d * 0.3, ease: 'none' }, at + d * 0.7);
        });
        return tl;
    }

    const pageParts = () => [$('main'), $('.wx-foot')].filter(Boolean);

    /* ---------------------------------------------------------------
       Page shift: a slanted black panel crosses the screen like a car
       pulling away; the page is dragged along with a light blur.
       --------------------------------------------------------------- */
    function buildShift() {
        const el = document.createElement('div');
        el.className = 'wx-shift';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<div class="wx-shift__panel"></div><div class="wx-shift__streaks">' + '<i></i>'.repeat(14)
            + '</div><div class="wx-shift__brand"><img src="assets/brand/wellax-shield.png" alt="" width="439" height="504"></div>';
        document.body.appendChild(el);
        const streaks = $$('.wx-shift__streaks i', el);
        streaks.forEach((s, i) => {
            s.style.top = `${(5 + ((i * 0.618034) % 1) * 90).toFixed(1)}%`;
            s.style.width = `${12 + ((i * 7) % 5) * 7}vw`;
        });
        return { el, panel: $('.wx-shift__panel', el), streaks, logo: $('.wx-shift__brand img', el) };
    }

    // Arrival: the cover (painted by CSS from the first frame) pulls away to the right and the
    // page rides in behind it. The page is stretched along the direction of travel (pinned at the
    // right edge) instead of shifted, so no strip of empty background ever opens at an edge.
    function enterPage(s) {
        gsap.set(s.el, { visibility: 'visible' });
        gsap.set(s.panel, { xPercent: 0 });
        gsap.set(s.logo, { opacity: 1, x: 0, filter: 'blur(0px)' });
        root.classList.remove('wx-shifting');
        if (s.enterTl) s.enterTl.kill();
        // kept on the shift so a departure started during the arrival can stop it
        s.enterTl = gsap.timeline({ onComplete: () => { s.enterTl = null; gsap.set(s.el, { visibility: 'hidden' }); } })
            .to(s.logo, { x: 110, opacity: 0, filter: 'blur(10px)', duration: 0.4, ease: 'power2.in' }, 0)
            .to(s.panel, { xPercent: 112, duration: 0.9, ease: 'expo.inOut' }, 0.05)
            .add(streakRun(s.streaks, 0.7), 0.15)
            .fromTo(pageParts(), { scaleX: 1.14, transformOrigin: '100% 50%', filter: 'blur(10px)' },
                { scaleX: 1, filter: 'blur(0px)', duration: 0.95, ease: 'expo.out', clearProps: 'transform,transformOrigin,filter' }, 0.3);
        return 0.5;
    }

    let leaving = null;
    // Departure: streaks fly past at once, the page stretches toward the right (pinned at the left
    // edge) as if pulled along, then the panel floors it across the screen and we navigate.
    function leave(s, url) {
        if (leaving) return;
        const go = () => {
            if (!leaving || leaving.done) return;
            leaving.done = true;
            clearTimeout(leaving.timer);
            // Watchdog: if this document is still here after 4 s the navigation was cancelled
            // (Esc, the Stop button, Back to this page's own #hash entry) or is hanging: uncover
            leaving.timer = setTimeout(() => restore(s), 4000);
            window.location.href = url;
        };
        // A link clicked while this page is still arriving: if the cover has not yet cleared half
        // the screen it closes again from where it is, instead of jumping off to the left and
        // flashing the half-drawn page before sweeping in
        const at = s.enterTl ? Number(gsap.getProperty(s.panel, 'xPercent')) || 0 : 112;
        const back = at < 56;
        if (s.enterTl) { s.enterTl.kill(); s.enterTl = null; }
        leaving = { done: false, timer: setTimeout(go, 1500), tl: null };
        try { sessionStorage.setItem(SHIFT_KEY, String(Date.now())); } catch (err) { /* storage off: the next page skips its entrance */ }
        root.classList.add('wx-leaving');
        gsap.set(s.el, { visibility: 'visible' });
        if (!back) gsap.set(s.logo, { opacity: 0, x: -100, filter: 'blur(10px)' });
        const tl = leaving.tl = gsap.timeline({ onComplete: go })
            .add(streakRun(s.streaks, 0.5), 0);
        if (back) {
            tl.to(s.panel, { xPercent: 0, duration: 0.3, ease: 'power2.out' }, 0)
                .to(s.logo, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.24, ease: 'power2.out' }, 0.1);
        } else {
            tl.fromTo(s.panel, { xPercent: -112 }, { xPercent: 0, duration: 0.52, ease: 'power3.in' }, 0)
                .to(pageParts(), { scaleX: 1.16, transformOrigin: '0% 50%', filter: 'blur(8px)', duration: 0.42, ease: 'power3.in' }, 0.1)
                .to(s.logo, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.24, ease: 'power2.out' }, 0.4);
        }
    }

    // The page is shown again while still covered (back/forward cache, or a cancelled
    // navigation): play the arrival again and make every link work
    function restore(s) {
        if (!leaving) return;
        clearTimeout(leaving.timer);
        if (leaving.tl) leaving.tl.kill();
        leaving = null;
        try { sessionStorage.removeItem(SHIFT_KEY); } catch (err) { /* nothing stored */ }
        root.classList.remove('wx-leaving');
        gsap.set(pageParts(), { clearProps: 'transform,transformOrigin,filter' });
        enterPage(s);
    }

    function bindLinks(s) {
        document.addEventListener('click', (e) => {
            if (!live() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const a = e.target.closest ? e.target.closest('a[href]') : null;
            if (!a || a.hasAttribute('download') || a.hasAttribute('data-no-shift')) return;
            if (a.target && a.target.toLowerCase() !== '_self') return;
            const raw = a.getAttribute('href') || '';
            if (!raw || raw.charAt(0) === '#') return;
            if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:/i.test(raw)) return; // tel:, mailto: ...
            let url;
            try { url = new URL(a.href); } catch (err) { return; }
            if (url.protocol !== window.location.protocol || url.host !== window.location.host) return;
            if (!/(\.html?|\/)$/i.test(url.pathname)) return;
            if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
            e.preventDefault();
            leave(s, url.href);
        });
        window.addEventListener('pageshow', (e) => { if (e.persisted) restore(s); });
        window.addEventListener('pagehide', () => { if (leaving) clearTimeout(leaving.timer); });
        // a navigation that is cancelled leaves this document alive: uncover it at once
        const cancelled = () => { if (leaving && leaving.done) restore(s); };
        window.addEventListener('popstate', cancelled);
        window.addEventListener('hashchange', cancelled);
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cancelled(); });
    }

    /* ---------------------------------------------------------------
       Hero: the photo rushes in like a whip-pan, the WELLAX mark wipes
       in behind the car and the LED bar flashes on; scrolling away pushes
       the camera in while the mark drifts up behind the car. Nothing in
       the hero follows the pointer.
       --------------------------------------------------------------- */
    function hero(t0) {
        const sec = $('.wx-hero');
        if (!sec) return;
        const frame = $('.wx-hero__frame', sec);
        const mark = $('.wx-hero__mark', sec);
        const car = $('.wx-hero__car', sec);
        const streaks = $$('.wx-hero__streaks i', sec);
        const lights = $$('.wx-hero__lights i, .wx-hero__lights b', sec);
        const titleLines = $$('.wx-hero__title > span', sec);
        const sub = $('.wx-hero__sub', sec);
        const ctas = $('.wx-hero__ctas', sec);
        const badge = $('.wx-hero__badge', sec);

        // the copy is already on screen (CSS failsafe): keep it, only light the lamps and add the scroll
        if (introDone) {
            if (lights.length) gsap.set(lights, { opacity: 0.35 });
        } else {
            heroIntro(t0, { frame, mark, car, streaks, lights, titleLines, sub, ctas, badge });
        }

        // Scrolling away: the camera pushes in on the car, the mark drifts up behind it
        const scrub = () => ({ trigger: sec, start: 'top top', end: 'bottom top', scrub: 0.6 });
        if (frame) gsap.to(frame, { scale: 1.07, yPercent: 3, transformOrigin: '50% 86%', ease: 'none', scrollTrigger: scrub() });
        if (mark) gsap.to(mark, { yPercent: -60, ease: 'none', scrollTrigger: scrub() });
    }

    function heroIntro(t0, { frame, mark, car, streaks, lights, titleLines, sub, ctas, badge }) {
        const tl = gsap.timeline({ delay: t0 });
        // scaled up from the ground line, so the rocks always cover the frame edges while it settles
        if (car) {
            tl.fromTo(car, { opacity: 0, scale: 1.16, xPercent: -5, filter: 'blur(16px)', transformOrigin: '50% 86%' },
                { opacity: 1, scale: 1, xPercent: 0, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out', clearProps: 'filter,transform' }, 0);
        }
        if (streaks.length) tl.add(streakRun(streaks, 0.85, frame ? frame.offsetWidth : window.innerWidth, 'power3.out'), 0.05);
        if (mark) {
            tl.fromTo(mark, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)', xPercent: -3 },
                { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', xPercent: 0, duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.15);
        }
        // the LED bar and the headlight switch on: two quick blinks, then a soft glow stays
        if (lights.length) {
            tl.fromTo(lights, { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'none', stagger: 0.035, repeat: 1, yoyo: true }, 1.0)
                .to(lights, { opacity: 1, duration: 0.06, ease: 'none', stagger: 0.035 }, 1.3)
                .to(lights, { opacity: 0.35, duration: 1.4, ease: 'power2.out' }, 1.65);
        }
        if (titleLines.length) {
            tl.fromTo(titleLines, { opacity: 0, yPercent: 70, filter: 'blur(10px)' },
                { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.1, clearProps: 'filter' }, 0.55);
        }
        if (sub) tl.fromTo(sub, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }, 0.8);
        if (ctas) tl.fromTo(ctas, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }, 0.9);
        // the 20th-year seal stamps down once the car has landed, then a light band crosses it
        if (badge) {
            tl.fromTo(badge, { opacity: 0, scale: 1.5, rotation: -10 },
                { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.6)', clearProps: 'transform' }, 1.2)
                .call(() => badge.classList.add('is-lit'), null, 1.75);
        }
    }

    /* ---------------------------------------------------------------
       Inner page headers and the product poster
       --------------------------------------------------------------- */
    function pageHead(t0) {
        const head = $('.wx-phead');
        if (!head || introDone) return;
        const title = $('.wx-phead__title', head);
        if (title) {
            const from = { opacity: 0, x: -70, skewX: -12, filter: 'blur(10px)' };
            const to = { opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', stagger: 0.1, clearProps: 'filter' };
            const preset = $$('.wx-phead__line', title);
            gsap.set(title, { opacity: 1 });
            if (preset.length) gsap.fromTo(preset, from, Object.assign({ delay: t0 }, to));
            else lines(title, from, to).play(t0);
        }
        const rest = $$('.wx-crumbs, .wx-phead__lead, .wx-phead__meta', head);
        if (rest.length) gsap.fromTo(rest, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: t0 + 0.3 });
    }

    // Light band across the product silhouette (rect inside the cut-out's own mask)
    function sweep(box, tl, at) {
        const shine = box && $('.wx-cut__shine', box);
        const svg = shine && shine.ownerSVGElement;
        if (!svg) return;
        const vb = svg.viewBox.baseVal;
        const anim = gsap.fromTo(shine, { attr: { x: -vb.width * 0.75 } },
            { attr: { x: vb.width + vb.height * 0.3 }, duration: 1.25, ease: 'power2.inOut', immediateRender: false });
        if (tl) tl.add(anim, at);
    }

    function product(t0) {
        const poster = $('.wx-poster');
        if (!poster) return;
        const top = $('.wx-poster__top', poster);
        const words = $$('.wx-poster__word span', poster);
        const holder = $('.wx-poster__product', poster);
        const box = holder && $(':scope > .wx-cutbox', holder);
        const noimg = holder && $(':scope > .wx-noimg', holder);
        const callouts = $$('.wx-callout', poster);
        const no = $('.wx-poster__no em', poster);
        const meta = $$('.wx-poster__bottom .wx-card__type, .wx-poster__type, .wx-poster__thumbs, .wx-poster__actions', poster);

        // the copy is already on screen (CSS failsafe): only the parallax and the photo swaps remain
        const tl = introDone ? null : gsap.timeline({ delay: t0 });
        if (tl) productIntro(tl, t0, { poster, top, words, box, noimg, callouts, no, meta });

        // a calm parallax for the product while the poster scrolls away
        if (holder) gsap.to(holder, { yPercent: -7, ease: 'none', scrollTrigger: { trigger: poster, start: 'top top', end: 'bottom top', scrub: 0.6 } });

        // another photo picked from the thumbnails slides in the same way
        document.addEventListener('wx:poster', (e) => {
            const b = live() && e.detail && e.detail.holder && $(':scope > .wx-cutbox', e.detail.holder);
            if (!b) return;
            const t = gsap.timeline();
            t.fromTo(b, { opacity: 0, x: -90, skewX: -10, filter: 'blur(8px)' },
                { opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)', duration: 0.9, ease: 'back.out(1.3)', clearProps: 'filter' }, 0);
            sweep(b, t, 0.35);
        });
    }

    function productIntro(tl, t0, { poster, top, words, box, noimg, callouts, no, meta }) {
        if (top) tl.fromTo(top, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 0);
        if (words.length) {
            tl.fromTo(words, { opacity: 0, x: -180, skewX: -18, filter: 'blur(16px)' },
                { opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)', duration: 1.3, ease: 'expo.out', stagger: 0.12, clearProps: 'filter' }, 0);
        }
        // the product drifts in like a car sliding to a stop: overshoot, then settle
        if (box) {
            tl.fromTo(box, { opacity: 0, x: -260, skewX: -16, filter: 'blur(14px)' },
                { opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)', duration: 1.25, ease: 'back.out(1.3)', clearProps: 'filter' }, 0.15);
            sweep(box, tl, 1.1);
        }
        if (noimg) tl.fromTo(noimg, { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.3);
        callouts.forEach((c, i) => {
            const line = $('.wx-callout__line', c);
            const at = 0.95 + i * 0.1;
            tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, at);
            if (line) {
                tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out', transformOrigin: c.classList.contains('wx-callout--l') ? '100% 50%' : '0% 50%' }, at);
            }
        });
        if (no) {
            const target = parseInt(no.textContent, 10) || 0;
            const o = { v: 0 };
            const paint = () => { no.textContent = String(Math.round(o.v)).padStart(4, '0'); };
            paint(); // counts up from 0000 from the first frame, never flashes the final number first
            tl.to(o, { v: target, duration: 1.2, ease: 'power3.out', onUpdate: paint }, 0.2);
        }
        const title = $('.wx-poster__title', poster);
        if (title) {
            lines(title, { opacity: 0, yPercent: 60, filter: 'blur(8px)' },
                { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'filter' }).play(t0 + 0.45);
        }
        if (meta.length) tl.fromTo(meta, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 }, 0.65);
    }

    /* ---------------------------------------------------------------
       Scroll entrances (once each, light)
       --------------------------------------------------------------- */
    function heads() {
        $$('.head.reveal').forEach((head) => {
            head.classList.add('is-in');
            const h2 = $('h2', head);
            const rest = $$('.t-lead, :scope > a, :scope > form', head);
            const title = h2 ? lines(h2, { opacity: 0, yPercent: 70, filter: 'blur(8px)' },
                { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.05, ease: 'expo.out', stagger: 0.08, clearProps: 'filter' }) : null;
            if (rest.length) gsap.set(rest, { opacity: 0, y: 20 });
            onEnter(head, (d) => {
                if (title) title.play(d);
                if (rest.length) gsap.to(rest, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: d + 0.15, clearProps: 'opacity,transform' });
            });
        });
    }

    function reveals() {
        const els = $$('.reveal:not(.head)');
        if (!els.length) return;
        ScrollTrigger.batch(els, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
                batch.forEach((el) => el.classList.add('is-in'));
                gsap.fromTo(batch, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.05, ease: 'expo.out', stagger: 0.1, delay: wait(), clearProps: 'opacity,transform' });
            }
        });
    }

    function rise(els, start, stagger) {
        if (!els.length) return [];
        gsap.set(els, { opacity: 0, y: 44 });
        return ScrollTrigger.batch(els, {
            start: start || 'top 90%',
            once: true,
            onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: stagger || 0.08, delay: wait(), clearProps: 'opacity,transform' })
        });
    }

    function tiles() {
        rise($$('.wx-tile'), 'top 90%', 0.09);
    }

    function grids() {
        const catalog = document.getElementById('catalog-grid');
        let first = [];
        $$('.wx-grid').forEach((grid) => {
            const triggers = rise($$('.wx-card', grid), 'top 92%', 0.07);
            if (grid === catalog) first = triggers;
        });
        // home page shelves: one row each; the cards off to the side rise with the visible ones
        $$('.wx-shelf__rail').forEach((rail) => rise($$('.wx-card', rail), 'top 92%', 0.06));
        // home page gallery: the cards of the row rise one after another
        $$('[data-gal-grid]').forEach((grid) => rise(Array.from(grid.children), 'top 92%', 0.08));
        // filters, search, "show all" and the shelf tabs swap the cards: bring the new ones in quickly
        document.addEventListener('wx:render', (e) => {
            if (!live()) return;
            first.forEach((st) => st.kill());
            first = [];
            const cards = $$('.wx-card', e.detail && e.detail.grid);
            if (cards.length) {
                gsap.fromTo(cards, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.035, clearProps: 'opacity,transform' });
            }
            // safe refresh: waits for a running (smooth) scroll instead of cutting it short
            requestAnimationFrame(() => ScrollTrigger.refresh(true));
        });
    }

    function lineup() {
        const sec = $('.wx-lineup');
        if (!sec) return;
        const word = $('.wx-lineup__word span', sec);
        if (word) gsap.fromTo(word, { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
        const items = $$('.wx-lineup__item', sec);
        if (!items.length) return;
        gsap.set(items, { opacity: 0, y: 90 });
        onEnter(sec, (d) => gsap.to(items, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: { each: 0.07, from: 'center' }, delay: d, clearProps: 'opacity,transform' }), 'top 70%');
    }

    function steps() {
        const list = $('.wx-steps');
        if (!list) return;
        const items = $$('.wx-step', list);
        rise(items, 'top 88%', 0.12);
        const light = (p) => items.forEach((it, i) => it.classList.toggle('is-lit', p > i / items.length + 0.03));
        const mm = gsap.matchMedia();
        mm.add('(min-width: 901px)', () => {
            gsap.fromTo(list, { '--fill': 0 }, {
                '--fill': 1,
                ease: 'none',
                scrollTrigger: { trigger: list, start: 'top 80%', end: 'bottom 75%', scrub: 0.5, onUpdate: (self) => light(self.progress), onRefresh: (self) => light(self.progress) }
            });
        });
        mm.add('(max-width: 900px)', () => {
            items.forEach((it) => ScrollTrigger.create({
                trigger: it, start: 'top 72%',
                onEnter: () => it.classList.add('is-lit'),
                onLeaveBack: () => it.classList.remove('is-lit')
            }));
            return () => items.forEach((it) => it.classList.remove('is-lit'));
        });
    }

    function showcase() {
        $$('.wx-show__media').forEach((m) => {
            gsap.fromTo(m, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        });
    }

    function cta() {
        $$('.wx-cta').forEach((sec) => {
            const stripes = $$('.wx-cta__stripe', sec);
            const prods = $$('.wx-cta__prod > .wx-cutbox', sec);
            const word = $('.wx-cta__word', sec);
            const title = $('.wx-cta__title', sec);
            const rest = $$('.wx-cta__text > .t-lead, .wx-perks li, .wx-cta__actions', sec);
            gsap.set(stripes, { xPercent: 70, skewX: -14, opacity: 0 });
            gsap.set(prods, { opacity: 0, y: 90 });
            gsap.set(rest, { opacity: 0, y: 24 });
            const t = title ? lines(title, { opacity: 0, x: -60, skewX: -10, filter: 'blur(10px)' },
                { opacity: 1, x: 0, skewX: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.09, clearProps: 'filter' }) : null;
            onEnter(sec, (d) => {
                gsap.to(stripes, { xPercent: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.1, delay: d });
                gsap.to(prods, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: d + 0.3, clearProps: 'opacity,transform' });
                if (t) t.play(d + 0.1);
                gsap.to(rest, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: d + 0.3, clearProps: 'opacity,transform' });
            }, 'top 75%');
            if (word) gsap.fromTo(word, { xPercent: 4 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
        });
    }

    function footer() {
        const mark = $('.wx-foot__mark svg');
        if (!mark) return;
        gsap.fromTo(mark, { yPercent: 55, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.wx-foot', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
    }

    // Large buttons lean a few pixels toward the cursor. The offset goes through the CSS
    // `translate` property (--mx/--my), so the button's own :active press scale still works.
    function magnetic() {
        if (!finePointer.matches) return;
        $$('.wx-btn--lg, .wx-nav__end .wx-btn').forEach((btn) => {
            const p = { x: 0, y: 0 };
            const paint = () => {
                btn.style.setProperty('--mx', `${p.x.toFixed(2)}px`);
                btn.style.setProperty('--my', `${p.y.toFixed(2)}px`);
            };
            const xTo = gsap.quickTo(p, 'x', { duration: 0.5, ease: 'power3', onUpdate: paint });
            const yTo = gsap.quickTo(p, 'y', { duration: 0.5, ease: 'power3', onUpdate: paint });
            btn.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse' || !live()) return;
                const r = btn.getBoundingClientRect();
                xTo(gsap.utils.clamp(-8, 8, (e.clientX - r.left - r.width / 2) * 0.16));
                yTo(gsap.utils.clamp(-6, 6, (e.clientY - r.top - r.height / 2) * 0.24));
            });
            btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
        });
    }

    /* ---------------------------------------------------------------
       Init
       --------------------------------------------------------------- */
    // The CSS failsafe shows the [data-intro] copy after 3 s. If it already has, it stays shown.
    function markLate() {
        introDone = $$('[data-intro]').some((el) => parseFloat(getComputedStyle(el).opacity) > 0.05);
        if (introDone) root.classList.add('wx-intro-done');
    }

    // Static site: CSS entrances and the IntersectionObserver reveal (wellax.js)
    function goStatic() {
        if (root.classList.contains('wx-static') || root.classList.contains('wx-motion')) return;
        markLate();
        root.classList.add('wx-static');
        root.classList.remove('wx-shifting');
        if (typeof window.initReveal === 'function') window.initReveal();
    }

    // GSAP from jsDelivr, pinned to one version and checked with SRI. Nothing on the page waits
    // for it: the shell, catalogue and product page are already rendered when it is requested.
    const LIBS = [
        ['https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js', 'sha384-3vCAhD+a3BOliP3QqjQINn6ZWiZxoqu0WFxX5ZQZgqekDZuSb1mJBrrLMmu94H8f'],
        ['https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js', 'sha384-H2WL1iy/jKQQ7MTHU2hskZKNHTYWWD/KgKE1vCNnaWY8An2ESTh23KN/fTp8XS3j'],
        ['https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js', 'sha384-e98MX/fxZrUXA/6T+aCptryLfHgR2FpEmWxDbbPloHT0Qg79dEXKdLJ/iwD2lzxs']
    ];
    const LIBS_WAIT = 2500; // ms; must stay under the 3 s CSS failsafe

    // If the libraries are not running within LIBS_WAIT (slow or hanging CDN) or one fails, the
    // static site takes over for good and a late arrival is ignored.
    window.loadWellaxMotion = function loadWellaxMotion() {
        if (reduceMotion.matches) { goStatic(); return; }
        if (window.gsap && window.ScrollTrigger) { window.initWellaxMotion(); return; }
        let settled = false;
        let pending = LIBS.length;
        const finish = (ok) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (ok) window.initWellaxMotion(); else goStatic();
        };
        const timer = setTimeout(() => finish(false), LIBS_WAIT);
        LIBS.forEach(([src, integrity], i) => {
            const s = document.createElement('script');
            s.src = src;
            s.integrity = integrity;
            s.crossOrigin = 'anonymous';
            s.async = false; // executed in list order: gsap before its plugins
            s.onload = () => { if (--pending === 0) finish(true); };
            // SplitText is optional (titles then enter as one block); the other two are not
            s.onerror = () => { if (i < 2) finish(false); else if (--pending === 0) finish(true); };
            document.head.appendChild(s);
        });
    };

    window.initWellaxMotion = function initWellaxMotion() {
        if (root.classList.contains('wx-static') || root.classList.contains('wx-motion')) return;
        if (!ready()) { goStatic(); return; }
        markLate();
        gsap.registerPlugin(ScrollTrigger);
        if (window.SplitText) gsap.registerPlugin(SplitText);
        root.classList.add('wx-motion');

        // The CSS cover gives up after ~2.6 s (slow network); arriving later, skip the entrance
        const covered = root.classList.contains('wx-shifting') && performance.now() < 2400;
        const shift = buildShift();
        let failed = false;

        // Everything is created inside one context: if any part throws, the whole layer is
        // reverted (inline styles, splits, triggers) and the static site takes over.
        const ctx = gsap.context(() => {
            const t0 = covered ? enterPage(shift) : 0.1;
            gate = performance.now() + t0 * 1000;
            const safe = (fn, arg) => {
                try { fn(arg); } catch (err) { failed = true; console.error('[wellax-motion]', fn.name, err); }
            };
            [hero, pageHead, product].forEach((fn) => safe(fn, t0));
            [heads, reveals, tiles, grids, lineup, steps, showcase, cta, footer, magnetic].forEach((fn) => safe(fn));
        });
        root.classList.remove('wx-shifting');

        if (failed) {
            ctx.revert();
            root.classList.remove('wx-motion');
            root.classList.add('wx-static');
            if (typeof window.initReveal === 'function') window.initReveal();
            return;
        }

        bindLinks(shift);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh(true));
    };
})();
