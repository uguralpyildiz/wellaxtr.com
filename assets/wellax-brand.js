/* =====================================================================
   WELLAX · Etiket stüdyosu ve fason üretim başvurusu (wellax-brand.js)
   - Hero: etiketsiz ambalaj ailesi zemine oturur, sonra her birine sırayla
     etiketi sarılır ve taze baskının üzerinden bir ışık geçer (bir kez)
   - Etiket stüdyosu: marka, ürün adı, renkler, yüzey, ambalaj → canlı önizleme;
     "Bu tasarımla başvur" ya da "Kendi tasarımınla başvur"
   - Fason süreç: altı adım, her an biri açık (ok tuşları, Home/End)
   - Başvuru: beş adım; adım adım doğrulama, taslak (localStorage), özet,
     gönderince WhatsApp metni. Sunucu yok: başvuru bu sayfada özetlenir.
   Çizim wellax-pack.js (wxPack); bildirim wellax.js showToast().
   ===================================================================== */
(function () {
    'use strict';

    const $ = (sel, ctx) => (ctx || document).querySelector(sel);
    const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
    const byId = (id) => document.getElementById(id);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const smooth = () => (reduce.matches ? 'auto' : 'smooth');

    const DRAFT_KEY = 'wx-markani-taslak';
    const DRAFT_DAYS = 30;
    const WA_NUMBER = '905324536023';
    const PLACEHOLDER = 'Markanız';
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // share of the stage each container fills: true proportions, nudged so the small can stays readable
    const STAGE_K = { aerosol: 0.86, klima: 0.6, trigger: 0.9, jerry5: 0.84, jerry23: 0.96 };
    const THUMB_K = { aerosol: 0.94, klima: 0.64, trigger: 0.98, jerry5: 0.88, jerry23: 1 };
    const TYPE_NAMES = { aerosol: ['Uzun aerosol kutu', '500 ml'], klima: ['Kısa aerosol kutu', '150 ml'], trigger: ['Tetikli sprey şişe', ''], jerry5: ['Bidon', '5 L'], jerry23: ['Bidon', '23 L'] };
    const CANS = { aerosol: true, klima: true };
    const FAMILY = ['jerry5', 'aerosol', 'trigger', 'klima'];
    const TYPE_TO_PACK = { aerosol: 'uzun', klima: 'kisa', trigger: 'tetikli', jerry5: 'bidon', jerry23: 'bidon' };
    const TYPE_TO_GROUP = { aerosol: 'sprey', klima: 'klima', jerry5: 'sivi', jerry23: 'sivi' };
    const STUDIO_DEFAULT = { brand: '', line: '', label: '#F4F4F2', labelName: 'Beyaz', cap: '#141416', capName: 'Siyah', finish: 'gloss', finishName: 'Parlak', type: 'aerosol' };

    const studio = Object.assign({}, STUDIO_DEFAULT);
    let applied = null;   // the studio design carried into the application
    let ownDesign = false; // "Kendi tasarımınla başvur": the label design is theirs ("Hazır tasarımım var" set by it)
    let autoFilled = [];  // answers "Bu tasarımla başvur" ticked for the visitor, with the one each replaced: { el, prev }
    let touched = false;  // nothing is stored before the visitor changes something
    let S = null;         // studio API
    let F = null;         // form API

    const esc = (v) => (typeof window.escapeHTML === 'function' ? window.escapeHTML(v)
        : String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
    const lower = (s) => String(s || '').toLocaleLowerCase('tr');
    const typeLabel = (t) => { const n = TYPE_NAMES[t] || TYPE_NAMES.aerosol; return n[1] ? `${n[0]}, ${n[1]}` : n[0]; };
    const lookOf = (d) => ({ brand: d.brand, line: d.line, label: d.label, cap: d.cap, finish: d.finish, placeholder: PLACEHOLDER });
    function designText(d) {
        const n = TYPE_NAMES[d.type] || TYPE_NAMES.aerosol;
        const parts = [`${d.labelName} etiket`, `${lower(d.capName)} kapak`];
        if (CANS[d.type]) parts.push(`${lower(d.finishName)} yüzey`);
        let text = `${parts.join(', ')}; ${lower(n[0])}${n[1] ? ` (${n[1]})` : ''}`;
        if (d.line) text += `; ürün adı: ${d.line}`;
        return text;
    }
    // only known keys and safe values come back from storage
    function cleanStudio(src) {
        const out = {};
        if (!src || typeof src !== 'object') return out;
        const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
        const hex = (v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null);
        if ('brand' in src) out.brand = str(src.brand, 24);
        if ('line' in src) out.line = str(src.line, 28);
        if (hex(src.label)) { out.label = src.label; out.labelName = str(src.labelName, 20) || STUDIO_DEFAULT.labelName; }
        if (hex(src.cap)) { out.cap = src.cap; out.capName = str(src.capName, 20) || STUDIO_DEFAULT.capName; }
        if (['gloss', 'matte', 'metal'].includes(src.finish)) { out.finish = src.finish; out.finishName = str(src.finishName, 20) || 'Parlak'; }
        if (TYPE_NAMES[src.type]) out.type = src.type;
        return out;
    }
    function normPhone(value) {
        let d = String(value || '').replace(/\D/g, '');
        if (d.startsWith('0090')) d = d.slice(4);
        else if (d.length === 12 && d.startsWith('90')) d = d.slice(2);
        else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
        return /^[2-5]\d{9}$/.test(d) ? d : '';
    }
    const fmtPhone = (d) => `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;
    function replay(el) {
        if (!el || reduce.matches) return;
        el.classList.remove('is-entering');
        void el.offsetWidth;
        el.classList.add('is-entering');
    }

    /* ---------------------------------------------------------------
       1 · Hero shelf: one moment, played once.
       The bare family settles on the floor (its contact shadow firms up
       as it lands), then the labels go on one after another: each one is
       wrapped on from the left edge round the body (slow at the edges,
       fast across the front, as on a turning can) and a soft light runs
       over the fresh print. About 2.3 s; only transform and opacity move.
       Layers per container: floor shadow, the finished container (the
       static picture) and, only while it plays, the bare label area
       (cover) that the wrap uncovers, the label's edge and the gloss.
       At the end the extra layers are removed: what stays is exactly the
       static family that reduced motion shows at once.
       --------------------------------------------------------------- */
    const SHELF_LOOK = { brand: PLACEHOLDER, label: '#F4F4F2', cap: '#141416', env: 'light' };
    const forced = window.matchMedia('(forced-colors: active)');
    const pc = (v) => `${Math.round(v * 1e5) / 1e3}%`;
    const later = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

    function shelfSlot(t, withFx) {
        const layer = (part) => wxPack.svg(t, Object.assign({ part }, SHELF_LOOK));
        let fx = '';
        if (withFx) {
            const b = wxPack.labelBox(t);
            fx = '<span class="wx-own-slot__fx">'
                + `<span class="wx-own-slot__win"><span class="wx-own-slot__cover">${layer('cover')}</span></span>`
                + `<span class="wx-own-slot__sheen" style="clip-path:polygon(${b.poly.map((p) => `${pc(p[0])} ${pc(p[1])}`).join(',')})">`
                + '<i class="wx-own-slot__edge"></i><i class="wx-own-slot__gloss"></i></span></span>';
        }
        return `<div class="wx-own-slot wx-own-slot--${t}">`
            + `<span class="wx-own-slot__shadow">${layer('shadow')}</span>`
            + `<span class="wx-own-slot__body"><span class="wx-own-slot__art">${layer('art')}</span>${fx}</span></div>`;
    }

    function playShelf(shelf) {
        const anims = [];
        const settles = [];
        const run = (el, frames, timing) => {
            if (!el) return null;
            const a = el.animate(frames, Object.assign({ fill: 'both' }, timing));
            anims.push(a);
            return a;
        };
        const slots = $$('.wx-own-slot', shelf);
        // all layout reads first (px per SVG unit), then only writes
        const units = slots.map((slot) => {
            const art = $('.wx-own-slot__art .wxp', slot);
            const vb = art && art.viewBox && art.viewBox.baseVal;
            return vb && vb.height ? art.getBoundingClientRect().height / vb.height : 1;
        });
        slots.forEach((slot, i) => {
            const b = wxPack.labelBox(FAMILY[i]);
            const u = units[i];
            const edge = $('.wx-own-slot__edge', slot);
            const gloss = $('.wx-own-slot__gloss', slot);
            // geometry in fractions of the container's box: the edge light rides on the label's
            // leading edge (a thin lit lip behind it, a soft shadow ahead of it on the bare body)
            const lw = b.r - b.l;
            const lip = lw * 0.03;
            const ew = lip + lw * 0.12;
            const gw = lw * (b.round ? 0.56 : 0.66);
            edge.style.cssText = `left:${pc(-lip)};width:${pc(ew)};top:${pc(b.t)};height:${pc(b.b - b.t)}`;
            edge.style.setProperty('--lip', pc(lip / ew));
            gloss.style.cssText = `left:0;width:${pc(gw)};top:${pc(b.t)};height:${pc(b.b - b.t)}`;
            if (!b.round) gloss.style.setProperty('--ga', '106deg');

            // 1. settle: a short drop onto the floor; the contact shadow tightens and darkens as it lands
            const at = i * 70;
            const settle = { delay: at, duration: 900, easing: 'cubic-bezier(.2, .8, .2, 1)' };
            settles.push(
                run($('.wx-own-slot__body', slot), [{ transform: `translateY(${(-14 * u).toFixed(2)}px)` }, { transform: 'translateY(0)' }], settle),
                run($('.wx-own-slot__body', slot), [{ opacity: 0 }, { opacity: 1 }], { delay: at, duration: 420, easing: 'cubic-bezier(.25, .6, .3, 1)' }),
                run($('.wx-own-slot__shadow', slot), [{ opacity: 0, transform: 'scale(1.32, 1.6)' }, { opacity: 1, transform: 'scale(1)' }], settle)
            );

            // 2. the wrap: a window slides off the bare cover from the left edge to the right one
            //    (the cover moves back by as much, so it stays put); edge light on the same timing
            const wrap = { delay: 480 + i * 190, duration: b.round ? 720 : 640, easing: b.round ? 'cubic-bezier(.45, 0, .55, 1)' : 'cubic-bezier(.3, .1, .3, 1)' };
            run($('.wx-own-slot__win', slot), [{ transform: `translateX(${pc(b.l0)})` }, { transform: `translateX(${pc(b.r0)})` }], wrap);
            run($('.wx-own-slot__cover', slot), [{ transform: `translateX(${pc(-b.l0)})` }, { transform: `translateX(${pc(-b.r0)})` }], wrap);
            run(edge, [
                { transform: `translateX(${pc(b.l0 / ew)})`, opacity: 0 },
                { opacity: 1, offset: 0.14 },
                { opacity: 0.85, offset: 0.8 },
                { transform: `translateX(${pc(b.r0 / ew)})`, opacity: 0 }
            ], wrap);

            // 3. gloss: a soft light crosses the fresh print once
            run(gloss, [
                { transform: `translateX(${pc((b.l0 - gw) / gw)})`, opacity: 0 },
                { opacity: 1, offset: 0.2 },
                { opacity: 1, offset: 0.68 },
                { transform: `translateX(${pc(b.r0 / gw)})`, opacity: 0 }
            ], { delay: wrap.delay + wrap.duration * 0.58, duration: 860, easing: 'cubic-bezier(.42, 0, .5, 1)' });
        });

        // the animations hold their first frame through their delays now, so the shelf no longer needs
        // hiding; and each container lets go of its settle as soon as it stands (its last frame is
        // its resting state), so by the end only the label layers are moving
        shelf.classList.remove('is-armed');
        settles.forEach((a) => { if (a) a.finished.then(() => a.cancel(), () => {}); });

        let ended = false;
        const end = () => {
            if (ended) return;
            ended = true;
            reduce.removeEventListener('change', onReduce);
            // one task: the extra layers go and the animations let go; the picture does not change
            $$('.wx-own-slot__fx', shelf).forEach((el) => el.remove());
            anims.forEach((a) => a.cancel());
        };
        const onReduce = () => { if (reduce.matches) end(); };
        reduce.addEventListener('change', onReduce);
        Promise.all(anims.map((a) => a.finished)).then(end, end);
    }

    function initShelf() {
        const shelf = byId('own-shelf');
        if (!shelf || !window.wxPack) return;
        const motion = !reduce.matches && !forced.matches && typeof shelf.animate === 'function' && typeof wxPack.labelBox === 'function';
        shelf.innerHTML = FAMILY.map((t) => shelfSlot(t, motion)).join('');
        wxPack.fit(shelf);
        if (!motion) return;
        shelf.classList.add('is-armed');
        // the finished family at once: something failed, or reduced motion was switched on meanwhile
        let skipped = false;
        const unarm = () => {
            skipped = true;
            reduce.removeEventListener('change', onEarly);
            shelf.classList.remove('is-armed');
            $$('.wx-own-slot__fx', shelf).forEach((el) => el.remove());
        };
        const onEarly = () => { if (reduce.matches) unarm(); };
        reduce.addEventListener('change', onEarly);
        const root = document.documentElement;
        // the label must not re-fit under the eye: wait for the web font (at most 1.5 s)
        const fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, later(1500)]) : Promise.resolve();
        // arriving through a page change, the black cover of wellax-motion.js goes first: the CSS cover
        // (html.wx-shifting) until the motion layer starts, then its panel (.wx-shift) sweeps off to the
        // right, over the shelf last. Only the html class and that panel's own style are watched.
        const cover = new Promise((resolve) => {
            let mo = null;
            const finish = () => { if (mo) mo.disconnect(); mo = null; resolve(); };
            const watch = () => {
                if (mo) mo.disconnect();
                mo = new MutationObserver(watch);
                if (root.classList.contains('wx-shifting')) { mo.observe(root, { attributes: true, attributeFilter: ['class'] }); return; }
                const shift = document.querySelector('.wx-shift');
                if (shift && getComputedStyle(shift).visibility !== 'hidden') { mo.observe(shift, { attributes: true, attributeFilter: ['style'] }); return; }
                finish();
            };
            setTimeout(finish, 3200);
            watch();
        });
        // on screen, in a visible tab
        const seen = new Promise((resolve) => {
            const shown = () => new Promise((ok) => {
                if (!document.hidden) { ok(); return; }
                const vis = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', vis); ok(); } };
                document.addEventListener('visibilitychange', vis);
            });
            if (!('IntersectionObserver' in window)) { shown().then(resolve); return; }
            const io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) { io.disconnect(); shown().then(resolve); }
            }, { threshold: 0.35 });
            io.observe(shelf);
        });
        Promise.all([fonts, cover, seen]).then(() => requestAnimationFrame(() => {
            if (skipped) return;
            reduce.removeEventListener('change', onEarly);
            try {
                playShelf(shelf);
            } catch (err) {
                unarm();
            }
        }));
    }

    /* ---------------------------------------------------------------
       2 · Label studio
       --------------------------------------------------------------- */
    function initStudio() {
        const form = byId('studyo');
        if (!form || !window.wxPack) return null;
        const brandIn = byId('st-brand');
        const lineIn = byId('st-line');
        const stage = byId('st-stage');
        const art = byId('st-art');
        const cap = byId('st-cap');
        const live = byId('st-live');
        const finishSet = byId('st-finish');
        const finishNote = byId('st-finish-note');
        const picks = $$('.wx-own-pick__art', form);
        let raf = 0;
        let sayTimer = 0;

        const checkedIn = (name) => form.querySelector(`input[name="${name}"]:checked`);
        function read() {
            studio.brand = brandIn.value.trim();
            studio.line = lineIn.value.trim();
            const l = checkedIn('st-label');
            const c = checkedIn('st-capc');
            const f = checkedIn('st-finish');
            const t = checkedIn('st-type');
            if (l) { studio.label = l.value; studio.labelName = l.dataset.name; }
            if (c) { studio.cap = c.value; studio.capName = c.dataset.name; }
            if (f) { studio.finish = f.value; studio.finishName = f.dataset.name; }
            if (t) studio.type = t.value;
        }
        function write() {
            brandIn.value = studio.brand;
            lineIn.value = studio.line;
            const tick = (name, value) => {
                const el = $$(`input[name="${name}"]`, form).find((i) => i.value.toLowerCase() === String(value).toLowerCase());
                if (el) el.checked = true;
            };
            tick('st-label', studio.label);
            tick('st-capc', studio.cap);
            tick('st-finish', studio.finish);
            tick('st-type', studio.type);
            read();
        }
        function draw() {
            raf = 0;
            const look = Object.assign({ env: 'light' }, lookOf(studio));
            art.style.setProperty('--k', STAGE_K[studio.type]);
            wxPack.render(art, studio.type, look);
            stage.setAttribute('aria-label', wxPack.alt(studio.type, studio.brand));
            cap.textContent = typeLabel(studio.type);
            picks.forEach((p) => {
                const t = p.getAttribute('data-type');
                p.style.setProperty('--k', THUMB_K[t]);
                wxPack.render(p, t, look);
            });
            byId('st-label-now').textContent = studio.labelName;
            byId('st-cap-now').textContent = studio.capName;
            syncFinish();
            if (F) F.studioChanged();
        }
        // the surface choice is for aerosol cans only (set at once, not on the next frame)
        function syncFinish() {
            const can = !!CANS[studio.type];
            finishSet.disabled = !can;
            finishNote.hidden = can;
        }
        const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
        function changed(e) {
            touched = true;
            read();
            syncFinish();
            queue();
            if (F) F.save();
            if (e && (e.target === brandIn || e.target === lineIn)) {
                clearTimeout(sayTimer);
                sayTimer = setTimeout(() => { live.textContent = `${wxPack.alt(studio.type, studio.brand)}.`; }, 1100);
            }
        }
        form.addEventListener('input', changed);
        form.addEventListener('change', changed);
        form.addEventListener('submit', (e) => e.preventDefault());
        byId('st-apply').addEventListener('click', () => {
            read();
            if (F) F.applyDesign();
        });
        // a label of their own: the studio look stays out of the application
        byId('st-own').addEventListener('click', () => {
            read();
            if (F) F.applyOwn();
        });
        function reset() {
            Object.assign(studio, STUDIO_DEFAULT);
            write();
            queue();
        }
        read();
        return { read, write, draw, queue, reset };
    }

    /* ---------------------------------------------------------------
       3 · Process rail: one step open at a time
       --------------------------------------------------------------- */
    function initRail() {
        const rail = byId('own-rail');
        if (!rail) return;
        const btns = $$('.wx-own-rail__btn', rail);
        const items = btns.map((b) => b.closest('.wx-own-rail__item'));
        const panels = btns.map((b) => byId(b.getAttribute('aria-controls')));
        function open(i, animate) {
            btns.forEach((b, j) => {
                const on = j === i;
                b.setAttribute('aria-expanded', String(on));
                panels[j].hidden = !on;
                items[j].classList.toggle('is-current', on);
                items[j].classList.toggle('is-done', j < i);
            });
            rail.style.setProperty('--i', String(i));
            if (animate) replay(panels[i]);
        }
        btns.forEach((b, i) => {
            b.addEventListener('click', () => {
                // on phones the panels sit between the steps: keep the pressed step where it was
                const before = b.getBoundingClientRect().top;
                open(i, true);
                const shift = b.getBoundingClientRect().top - before;
                if (Math.abs(shift) > 1) window.scrollBy({ top: shift, left: 0, behavior: 'instant' });
            });
            b.addEventListener('keydown', (e) => {
                const last = btns.length - 1;
                let n = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = i === last ? 0 : i + 1;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = i === 0 ? last : i - 1;
                else if (e.key === 'Home') n = 0;
                else if (e.key === 'End') n = last;
                if (n === null) return;
                e.preventDefault();
                btns[n].focus();
            });
        });
        open(0, false);
        rail.classList.add('is-ready');
    }

    /* ---------------------------------------------------------------
       4 · Application form
       --------------------------------------------------------------- */
    function initForm() {
        const form = byId('own-form');
        if (!form) return null;
        const card = byId('own-card');
        const done = byId('own-done');
        const steps = $$('.wx-own-step', form);
        const N = steps.length;
        const NAMES = $$('#own-steps .wx-own-steps__name').map((el) => el.textContent.trim());
        const stepItems = $$('#own-steps li');
        const next = byId('own-next');
        const back = byId('own-back');
        const live = byId('own-live');
        const draftBox = byId('own-draft');
        const brandField = byId('f-marka');
        let step = 1;
        let editing = false;
        let saveTimer = 0;
        let sayTimer = 0;

        const icon = (name, cls) => (typeof window.icon === 'function' ? window.icon(name, cls) : '');
        const checked = (name) => $$(`input[name="${name}"]:checked`, form);
        const optTitle = (input) => {
            const t = input.closest('label') && input.closest('label').querySelector('.wx-own-opt__t');
            return t ? t.textContent.trim() : input.value;
        };
        const val = (id) => byId(id).value.trim();
        function say(msg) {
            clearTimeout(sayTimer);
            live.textContent = '';
            sayTimer = setTimeout(() => { live.textContent = msg; }, 80);
        }

        /* --- validation: every rule knows its fields, its message and where focus goes --- */
        function showErr(id, msg) {
            const p = byId(id);
            if (!p) return;
            p.textContent = msg || '';
            p.hidden = !msg;
        }
        function groupRule(name, groupId, msg) {
            return {
                errId: `${groupId}-err`,
                fields: () => $$(`input[name="${name}"]`, form),
                check: () => (checked(name).length ? '' : msg),
                show(m) { byId(groupId).classList.toggle('is-invalid', !!m); showErr(this.errId, m); },
                focus: () => (checked(name)[0] || $(`input[name="${name}"]`, form)).focus()
            };
        }
        function fieldRule(input, test) {
            return {
                errId: `${input.id}-err`,
                fields: () => [input],
                check: () => (input.type === 'checkbox' ? test(input.checked) : test(input.value.trim())),
                show(m) {
                    if (m) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
                    showErr(this.errId, m);
                },
                focus: () => input.focus()
            };
        }
        const RULES = {
            1: [groupRule('urun', 'g-urun', 'En az bir ürün grubu seçin.')],
            2: [
                groupRule('ambalaj', 'g-ambalaj', 'Bir ambalaj seçin ya da “Henüz karar vermedim” seçeneğini işaretleyin.'),
                groupRule('adet', 'g-adet', 'Bir başlangıç adedi seçin.'),
                groupRule('tasarim', 'g-tasarim', 'Etiket tasarımı için bir seçenek işaretleyin.')
            ],
            3: [groupRule('durum', 'g-durum', 'Marka durumunu seçin.')],
            4: [
                fieldRule(byId('f-ad'), (v) => (v.length >= 2 ? '' : 'Adınızı ve soyadınızı yazın.')),
                fieldRule(byId('f-tel'), (v) => {
                    if (!v) return 'Telefon numaranızı yazın.';
                    return normPhone(v) ? '' : 'Telefon numarasını 0532 123 45 67 biçiminde yazın.';
                }),
                fieldRule(byId('f-eposta'), (v) => (!v || EMAIL.test(v) ? '' : 'E-posta adresini ad@firma.com biçiminde yazın.')),
                fieldRule(byId('f-kvkk'), (on) => (on ? '' : 'Başvuruyu gönderebilmek için bu onayı verin.'))
            ]
        };
        const ALL_RULES = Object.keys(RULES).reduce((list, k) => list.concat(RULES[k]), []);
        // first failing rule of a step (null when the step is complete); display: show/clear the messages
        function validate(n, display) {
            let first = null;
            (RULES[n] || []).forEach((r) => {
                const m = r.check();
                if (display) r.show(m);
                if (m && !first) first = r;
            });
            return first;
        }
        function firstIncomplete(upTo) {
            for (let s = 1; s <= upTo; s++) if (validate(s, false)) return s;
            return 0;
        }
        function clearErrors() { ALL_RULES.forEach((r) => r.show('')); }
        // a message disappears as soon as its field is fixed
        function recheck(target) {
            ALL_RULES.forEach((r) => {
                if (!r.fields().includes(target)) return;
                const p = byId(r.errId);
                if (p && !p.hidden) r.show(r.check());
            });
        }

        /* --- steps --- */
        function nextLabel() {
            if (step === N) return `Başvuruyu gönder ${icon('send', 'wx-ico--move')}`;
            if (editing) return 'Özete dön';
            if (step === N - 1) return 'Özete geç';
            return `Devam et ${icon('arrow-right', 'wx-ico--move')}`;
        }
        function show(n, opts) {
            const o = opts || {};
            step = Math.min(Math.max(1, n), N);
            steps.forEach((s) => { s.hidden = Number(s.getAttribute('data-step')) !== step; });
            stepItems.forEach((li, i) => {
                li.classList.toggle('is-done', i + 1 < step);
                li.classList.toggle('is-current', i + 1 === step);
                if (i + 1 === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
            });
            byId('own-count').textContent = `Adım ${step}/${N}`;
            byId('own-count-name').textContent = NAMES[step - 1] || '';
            back.hidden = step === 1;
            next.innerHTML = nextLabel();
            if (step === 3 && !brandField.value.trim() && studio.brand) { brandField.value = studio.brand; renderDesign(); }
            if (step === N) byId('own-sum').innerHTML = summaryHTML(true);
            const current = steps[step - 1];
            if (o.animate) replay(current);
            if (o.focus) {
                const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
                if (card.getBoundingClientRect().top < nav) card.scrollIntoView({ block: 'start', behavior: smooth() });
                $('.wx-own-step__h', current).focus({ preventScroll: true });
                say(`Adım ${step}/${N}: ${NAMES[step - 1] || ''}`);
            }
            save();
        }

        /* --- summary and the WhatsApp text --- */
        function blocks() {
            const titles = (name) => checked(name).map(optTitle);
            const sel = byId('f-zaman');
            const brandRows = [
                ['Marka adı', val('f-marka')],
                ['Marka durumu', titles('durum')[0] || ''],
                ['Satış kanalları', titles('kanal').join(', ')],
                ['Başlangıç', sel.value ? sel.options[sel.selectedIndex].text : '']
            ];
            if (applied) brandRows.push(['Etiket stüdyosu', designText(applied)]);
            return [
                { step: 1, title: 'Ürün', rows: [['Ürün grupları', titles('urun').join(', ')]] },
                { step: 2, title: 'Ambalaj ve adet', rows: [['Ambalaj', titles('ambalaj')[0] || ''], ['Başlangıç adedi', titles('adet')[0] || ''], ['Etiket tasarımı', titles('tasarim')[0] || '']] },
                { step: 3, title: 'Marka', rows: brandRows },
                { step: 4, title: 'İletişim', rows: [['Ad soyad', val('f-ad')], ['Firma', val('f-firma')], ['Telefon', val('f-tel')], ['E-posta', val('f-eposta')], ['Şehir', val('f-sehir')], ['Not', val('f-not')]] }
            ];
        }
        function summaryHTML(editable) {
            return blocks().map((b) => `<div class="wx-own-sum__block"><h4>${esc(b.title)}</h4>`
                + (editable ? `<button type="button" class="wx-own-textbtn" data-edit="${b.step}">Düzenle<span class="sr-only">: ${esc(b.title)}</span></button>` : '')
                + `<dl>${b.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd${v ? '' : ' class="is-empty"'}>${v ? esc(v) : 'Belirtilmedi'}</dd>`).join('')}</dl></div>`).join('');
        }
        function waText() {
            const lines = ['Merhaba Wellax, etiket stüdyosundan fason üretim başvurum:'];
            blocks().forEach((b) => {
                const rows = b.rows.filter((r) => r[1]);
                if (!rows.length) return;
                lines.push('', `*${b.title}*`);
                rows.forEach(([k, v]) => lines.push(`${k}: ${v}`));
            });
            return lines.join('\n');
        }

        /* --- the studio design inside the form, and the small can beside it --- */
        function renderDesign() {
            const box = byId('own-design');
            const brand = brandField.value.trim();
            if (applied && window.wxPack) {
                box.hidden = false;
                byId('own-design-text').textContent = designText(applied);
                wxPack.render(byId('own-design-art'), applied.type, Object.assign({ env: 'light' }, lookOf(applied), { brand: brand || applied.brand }));
            } else {
                box.hidden = true;
            }
            // beside the form: the family wearing the current design; with a label of their own,
            // the containers stand bare, ready for it
            const mini = byId('own-mini');
            if (mini && window.wxPack) {
                const d = applied || studio;
                const look = ownDesign && !applied
                    ? { env: 'light', label: '#F4F4F2', bare: true, cap: '#141416' }
                    : Object.assign({ env: 'light' }, lookOf(d), { brand: brand || d.brand });
                mini.innerHTML = FAMILY.map((t) => `<span class="wx-own-mini__item wx-own-mini__item--${t}">${wxPack.svg(t, look)}</span>`).join('');
                wxPack.fit(mini);
            }
        }
        let designRaf = 0;
        const queueDesign = () => { if (!designRaf) designRaf = requestAnimationFrame(() => { designRaf = 0; renderDesign(); }); };

        /* --- draft --- */
        function collect() {
            const out = {};
            $$('input[name], select[name], textarea[name]', form).forEach((f) => {
                if (f.name === 'kvkk') return; // consent is given anew each time
                if (f.type === 'checkbox') { out[f.name] = out[f.name] || []; if (f.checked) out[f.name].push(f.value); }
                else if (f.type === 'radio') { if (f.checked) out[f.name] = f.value; }
                else out[f.name] = f.value;
            });
            return out;
        }
        function fill(values) {
            $$('input[name], select[name], textarea[name]', form).forEach((f) => {
                if (f.name === 'kvkk' || !Object.prototype.hasOwnProperty.call(values, f.name)) return;
                const v = values[f.name];
                if (f.type === 'checkbox') f.checked = Array.isArray(v) && v.includes(f.value);
                else if (f.type === 'radio') f.checked = v === f.value;
                else if (f.tagName === 'SELECT') f.value = $$('option', f).some((op) => op.value === v) ? v : '';
                else f.value = String(v == null ? '' : v).slice(0, f.maxLength > 0 ? f.maxLength : 800);
            });
        }
        function save() {
            if (!touched) return;
            clearTimeout(saveTimer);
            saveTimer = setTimeout(() => {
                try {
                    localStorage.setItem(DRAFT_KEY, JSON.stringify({
                        v: 1, t: Date.now(), step, values: collect(), studio, applied, own: ownDesign,
                        auto: autoFilled.map((a) => [a.el.name, a.el.value, a.prev ? a.prev.value : ''])
                    }));
                } catch (err) { /* private mode or full storage: the form still works */ }
            }, 250);
        }
        function clearDraft() {
            clearTimeout(saveTimer);
            touched = false;
            try { localStorage.removeItem(DRAFT_KEY); } catch (err) { /* nothing stored */ }
        }
        function restore() {
            let d = null;
            try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (err) { d = null; }
            if (!d || d.v !== 1 || !d.values || typeof d.values !== 'object') return 0;
            if (Date.now() - (Number(d.t) || 0) > DRAFT_DAYS * 864e5) { clearDraft(); return 0; }
            fill(d.values);
            Object.assign(studio, cleanStudio(d.studio));
            applied = d.applied ? Object.assign({}, STUDIO_DEFAULT, cleanStudio(d.applied)) : null;
            // "a label of their own" only while the answer it set still stands
            ownDesign = d.own === true && !applied && d.values.tasarim === 'hazir';
            const input = (name, value) => $$(`input[name="${name}"]`, form).find((i) => i.value === value) || null;
            autoFilled = (Array.isArray(d.auto) ? d.auto : []).map((p) => {
                if (!Array.isArray(p) || (p[0] !== 'ambalaj' && p[0] !== 'urun')) return null;
                const el = input(p[0], p[1]);
                return el && el.checked ? { el, prev: p[2] ? input(p[0], p[2]) : null } : null;
            }).filter(Boolean);
            // the "continue where you left off" note only when the form itself has answers
            const answered = Object.keys(d.values).some((k) => {
                const v = d.values[k];
                return Array.isArray(v) ? v.length > 0 : !!String(v || '').trim();
            });
            draftBox.hidden = !(answered || applied);
            return Math.min(Math.max(1, Number(d.step) || 1), N);
        }
        function resetForm() {
            form.reset();
            applied = null;
            ownDesign = false;
            autoFilled = [];
            editing = false;
            clearErrors();
            renderDesign();
        }

        /* --- events --- */
        form.addEventListener('change', (e) => {
            const t = e.target;
            // "Emin değilim" stands alone
            if (t.name === 'urun' && t.checked) {
                const alone = t.hasAttribute('data-exclusive');
                $$('input[name="urun"]', form).forEach((o) => { if (o !== t && (alone || o.hasAttribute('data-exclusive'))) o.checked = false; });
            }
            // answered by hand: no longer the answer a studio button gave
            if (t.name === 'tasarim' && ownDesign) { ownDesign = false; renderDesign(); }
            autoFilled = autoFilled.filter((a) => a.el.name !== t.name);
            touched = true;
            recheck(t);
            save();
        });
        form.addEventListener('input', (e) => {
            touched = true;
            recheck(e.target);
            if (e.target === brandField) queueDesign();
            save();
        });
        byId('f-tel').addEventListener('blur', (e) => {
            const d = normPhone(e.target.value);
            if (d) e.target.value = fmtPhone(d);
        });
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (step < N) {
                const bad = validate(step, true);
                if (bad) { bad.focus(); say(bad.check()); return; }
                if (editing) {
                    const gap = firstIncomplete(N - 1);
                    if (gap) { show(gap, { focus: true, animate: true }); validate(gap, true); return; }
                    editing = false;
                    show(N, { focus: true, animate: true });
                    return;
                }
                show(step + 1, { focus: true, animate: true });
                return;
            }
            send();
        });
        back.addEventListener('click', () => show(step - 1, { focus: true, animate: true }));
        byId('own-sum').addEventListener('click', (e) => {
            const b = e.target.closest('[data-edit]');
            if (!b) return;
            editing = true;
            show(Number(b.getAttribute('data-edit')), { focus: true, animate: true });
        });
        byId('own-design-remove').addEventListener('click', () => {
            applied = null;
            renderDesign();
            save();
            brandField.focus();
            say('Etiket stüdyosu tasarımı başvurudan çıkarıldı.');
        });
        byId('own-draft-clear').addEventListener('click', () => {
            clearDraft();
            resetForm();
            if (S) S.reset();
            draftBox.hidden = true;
            show(1, { focus: true });
            touched = false;
            say('Taslak silindi. Başvuru baştan başlıyor.');
        });
        byId('own-new').addEventListener('click', () => {
            resetForm();
            done.hidden = true;
            form.hidden = false;
            draftBox.hidden = true;
            show(1, { focus: true, animate: true });
        });

        function send() {
            const gap = firstIncomplete(N - 1);
            if (gap) {
                editing = true;
                show(gap, { focus: true, animate: true });
                const bad = validate(gap, true);
                if (bad) say(bad.check());
                return;
            }
            byId('own-wa').href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waText())}`;
            byId('own-done-sum').innerHTML = summaryHTML(false);
            form.hidden = true;
            done.hidden = false;
            replay(done);
            if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start', behavior: smooth() });
            byId('own-done-h').focus({ preventScroll: true });
            clearDraft();
        }

        // both studio buttons: a sent application starts over; the brand name comes along
        function fromStudio() {
            if (!done.hidden) { resetForm(); done.hidden = true; form.hidden = false; show(1); }
            if (studio.brand) brandField.value = studio.brand;
        }
        // ...and both end the same way: the form, focus on the step heading, a short note
        function toForm(note) {
            touched = true;
            renderDesign();
            if (step === N) byId('own-sum').innerHTML = summaryHTML(true);
            save();
            byId('basvuru').scrollIntoView({ block: 'start', behavior: smooth() });
            $('.wx-own-step__h', steps[step - 1]).focus({ preventScroll: true });
            if (typeof window.showToast === 'function') window.showToast(note);
            else say(note);
        }

        // the studio's "Bu tasarımla başvur": colours and container go into the application
        function applyDesign() {
            fromStudio();
            // an earlier "Kendi tasarımınla başvur" answered the label question; this design replaces it
            if (ownDesign) {
                const own = checked('tasarim')[0];
                if (own && own.value === 'hazir') own.checked = false;
                ownDesign = false;
            }
            applied = Object.assign({}, studio);
            // the packaging and product group follow the studio container; remembered as ticked
            // for the visitor (with the answer each replaced), so "Kendi tasarımınla başvur" can undo it
            const tick = (el) => {
                if (!el) return;
                if (!el.checked) {
                    const before = autoFilled.find((a) => a.el.name === el.name);
                    const prev = before ? before.prev : (el.type === 'radio' && checked(el.name)[0]) || null;
                    autoFilled = autoFilled.filter((a) => a.el.name !== el.name).concat({ el, prev });
                    el.checked = true;
                }
                recheck(el);
            };
            tick($(`input[name="ambalaj"][value="${TYPE_TO_PACK[studio.type]}"]`, form));
            const products = $$('input[name="urun"]', form);
            const group = TYPE_TO_GROUP[studio.type];
            if (group && !products.some((i) => i.checked)) tick(products.find((i) => i.value === group));
            toForm('Tasarımınız başvuru formuna eklendi.');
        }

        // the studio's "Kendi tasarımınla başvur": their own label, so neither the studio colours
        // nor its container go into the application; the label question is answered "Hazır tasarımım var"
        function applyOwn() {
            fromStudio();
            applied = null;
            ownDesign = true;
            autoFilled.forEach((a) => {
                a.el.checked = false;
                if (a.prev) a.prev.checked = true;
            });
            autoFilled = [];
            const ready = $('input[name="tasarim"][value="hazir"]', form);
            if (ready) { ready.checked = true; recheck(ready); }
            toForm('Hazır etiket tasarımınızla başvuruyorsunuz.');
        }

        // blank containers on the packaging cards
        if (window.wxPack) {
            $$('.wx-own-opt__art[data-pack]', form).forEach((el) => {
                const t = el.getAttribute('data-pack');
                el.style.setProperty('--k', THUMB_K[t]);
                wxPack.render(el, t, { blank: true, env: 'light' });
            });
        }

        // start: a stored draft, then ?marka= from the homepage band
        const restored = restore();
        if (S) S.write();
        const fromLink = new URLSearchParams(window.location.search).get('marka');
        if (fromLink && fromLink.trim() && S) {
            studio.brand = fromLink.trim().slice(0, 24);
            byId('st-brand').value = studio.brand;
            S.read();
        }
        if (restored) {
            touched = true;
            const gap = firstIncomplete(restored - 1);
            show(gap || restored);
        } else {
            show(1);
        }
        renderDesign();

        return {
            save,
            applyDesign,
            applyOwn,
            studioChanged: queueDesign
        };
    }

    function init() {
        initShelf();
        S = initStudio();
        initRail();
        F = initForm();
        if (S) S.draw();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
