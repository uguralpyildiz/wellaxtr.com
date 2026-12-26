/* =====================================================================
   WELLAX · Fason üretim başvurusu (markani-olustur.html, wellax-brand.js)
   Beş adım; adım adım doğrulama, taslak (localStorage), özet, gönderince
   WhatsApp metni. Sunucu yok: başvuru bu sayfada özetlenir.
   Ambalaj kartlarındaki etiketsiz ambalaj çizimleri wellax-pack.js (wxPack).
   Sayfadaki fotoğraf ve video slider'ı site.js (initSlider) çalıştırır.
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
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    // share of the card each blank container fills: true proportions, nudged so the small can stays readable
    const THUMB_K = { aerosol: 0.94, klima: 0.64, trigger: 0.98, jerry5: 0.88, jerry23: 1 };

    let touched = false; // nothing is stored before the visitor changes something

    const esc = (v) => (typeof window.escapeHTML === 'function' ? window.escapeHTML(v)
        : String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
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

    function initForm() {
        const form = byId('own-form');
        if (!form) return;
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
            return [
                { step: 1, title: 'Ürün', rows: [['Ürün grupları', titles('urun').join(', ')]] },
                { step: 2, title: 'Ambalaj ve adet', rows: [['Ambalaj', titles('ambalaj')[0] || ''], ['Başlangıç adedi', titles('adet')[0] || ''], ['Etiket tasarımı', titles('tasarim')[0] || '']] },
                { step: 3, title: 'Marka', rows: [
                    ['Marka adı', val('f-marka')],
                    ['Marka durumu', titles('durum')[0] || ''],
                    ['Satış kanalları', titles('kanal').join(', ')],
                    ['Başlangıç', sel.value ? sel.options[sel.selectedIndex].text : '']
                ] },
                { step: 4, title: 'İletişim', rows: [['Ad soyad', val('f-ad')], ['Firma', val('f-firma')], ['Telefon', val('f-tel')], ['E-posta', val('f-eposta')], ['Şehir', val('f-sehir')], ['Not', val('f-not')]] }
            ];
        }
        function summaryHTML(editable) {
            return blocks().map((b) => `<div class="wx-own-sum__block"><h3>${esc(b.title)}</h3>`
                + (editable ? `<button type="button" class="wx-own-textbtn" data-edit="${b.step}">Düzenle<span class="sr-only">: ${esc(b.title)}</span></button>` : '')
                + `<dl>${b.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd${v ? '' : ' class="is-empty"'}>${v ? esc(v) : 'Belirtilmedi'}</dd>`).join('')}</dl></div>`).join('');
        }
        function waText() {
            const lines = ['Merhaba Wellax, fason üretim başvurum:'];
            blocks().forEach((b) => {
                const rows = b.rows.filter((r) => r[1]);
                if (!rows.length) return;
                lines.push('', `*${b.title}*`);
                rows.forEach(([k, v]) => lines.push(`${k}: ${v}`));
            });
            return lines.join('\n');
        }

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
                    localStorage.setItem(DRAFT_KEY, JSON.stringify({ v: 1, t: Date.now(), step, values: collect() }));
                } catch (err) { /* private mode or full storage: the form still works */ }
            }, 250);
        }
        function clearDraft() {
            clearTimeout(saveTimer);
            touched = false;
            try { localStorage.removeItem(DRAFT_KEY); } catch (err) { /* nothing stored */ }
        }
        // drafts saved with the old label studio carry extra keys; only the answers are read
        function restore() {
            let d = null;
            try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (err) { d = null; }
            if (!d || d.v !== 1 || !d.values || typeof d.values !== 'object') return 0;
            if (Date.now() - (Number(d.t) || 0) > DRAFT_DAYS * 864e5) { clearDraft(); return 0; }
            fill(d.values);
            // the "continue where you left off" note only when the form has answers
            const answered = Object.keys(d.values).some((k) => {
                const v = d.values[k];
                return Array.isArray(v) ? v.length > 0 : !!String(v || '').trim();
            });
            if (!answered) return 0;
            draftBox.hidden = false;
            return Math.min(Math.max(1, Number(d.step) || 1), N);
        }
        function resetForm() {
            form.reset();
            editing = false;
            clearErrors();
        }

        /* --- events --- */
        form.addEventListener('change', (e) => {
            const t = e.target;
            // "Emin değilim" stands alone
            if (t.name === 'urun' && t.checked) {
                const alone = t.hasAttribute('data-exclusive');
                $$('input[name="urun"]', form).forEach((o) => { if (o !== t && (alone || o.hasAttribute('data-exclusive'))) o.checked = false; });
            }
            touched = true;
            recheck(t);
            save();
        });
        form.addEventListener('input', (e) => {
            touched = true;
            recheck(e.target);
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
        byId('own-draft-clear').addEventListener('click', () => {
            clearDraft();
            resetForm();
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

        // blank containers on the packaging cards
        if (window.wxPack) {
            $$('.wx-own-opt__art[data-pack]', form).forEach((el) => {
                const t = el.getAttribute('data-pack');
                el.style.setProperty('--k', THUMB_K[t]);
                wxPack.render(el, t, { blank: true, env: 'light' });
            });
        }

        // start: a stored draft continues where it stopped
        const restored = restore();
        if (restored) {
            touched = true;
            const gap = firstIncomplete(restored - 1);
            show(gap || restored);
        } else {
            show(1);
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initForm);
    else initForm();
})();
