/* =====================================================================
   WELLAX: destek, hakkımızda ve iletişim sayfaları
   - Canlı çalışma durumu (Europe/Istanbul, pazartesi–cuma 09:00–18:00):
     "Şu an açığız · 18:00’e kadar" / "Şu an kapalıyız · Yarın 09:00’da açılıyoruz"
   - İletişim formu: konu plakaları, ?konu= ön seçimi, alan ipuçları, açık hata
     mesajları; geçerli formda sitenin bildirim kutusu (toast) gösterilir
   - Hakkımızda: katalogdaki ürün ailesi sayısı
   Test: ?now=2026-12-15T10:30 (İstanbul saatiyle) durumu o ana göre çizer.
   wellax.js'ten sonra yüklenir; sayfa kabuğu kurulduktan sonra çalışır.
   ===================================================================== */
(function () {
    'use strict';

    const TZ = 'Europe/Istanbul';
    const OPEN_MIN = 9 * 60;
    const CLOSE_MIN = 18 * 60;
    const WORKDAYS = [1, 2, 3, 4, 5]; // 1 = pazartesi … 7 = pazar
    const DAY_NAMES = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
    const WEEKDAY_INDEX = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
    const TOAST_TEXT = 'Formunuz başarıyla gönderildi. En kısa sürede iletişime geçeceğiz.';

    const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
    const params = new URLSearchParams(window.location.search);

    // replay a one-shot CSS entrance (it only runs when motion is allowed)
    function flash(el) {
        if (!el) return;
        el.classList.remove('is-new');
        void el.offsetWidth;
        el.classList.add('is-new');
    }

    /* ---------------------------------------------------------------
       Live open / closed status
       --------------------------------------------------------------- */
    let clock = null;

    function istanbulNow() {
        const forced = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(params.get('now') || '');
        if (forced) {
            const wd = new Date(Date.UTC(+forced[1], +forced[2] - 1, +forced[3])).getUTCDay();
            return { day: wd === 0 ? 7 : wd, min: +forced[4] * 60 + +forced[5] };
        }
        if (!clock) {
            clock = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
        }
        const parts = {};
        clock.formatToParts(new Date()).forEach((p) => { parts[p.type] = p.value; });
        const day = WEEKDAY_INDEX[parts.weekday];
        const hour = parseInt(parts.hour, 10) % 24;
        const min = parseInt(parts.minute, 10);
        if (!day || Number.isNaN(hour) || Number.isNaN(min)) throw new Error('unreadable time');
        return { day, min: hour * 60 + min };
    }

    function workStatus(now) {
        const workday = WORKDAYS.indexOf(now.day) !== -1;
        if (workday && now.min >= OPEN_MIN && now.min < CLOSE_MIN) {
            return { open: true, state: 'Şu an açığız', detail: '18:00’e kadar' };
        }
        if (workday && now.min < OPEN_MIN) {
            return { open: false, state: 'Şu an kapalıyız', detail: 'Bugün 09:00’da açılıyoruz' };
        }
        let next = now.day;
        let steps = 0;
        do {
            next = (next % 7) + 1;
            steps += 1;
        } while (WORKDAYS.indexOf(next) === -1);
        return { open: false, state: 'Şu an kapalıyız', detail: `${steps === 1 ? 'Yarın' : DAY_NAMES[next]} 09:00’da açılıyoruz` };
    }

    function paintStatus() {
        let now;
        try { now = istanbulNow(); } catch (err) { return; } // the static text stays
        const s = workStatus(now);
        $$('[data-wx-status]').forEach((el) => {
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
        // again just after the next full minute, then every minute, and whenever the tab returns
        setTimeout(() => {
            paintStatus();
            setInterval(paintStatus, 60000);
        }, 60500 - (Date.now() % 60000));
        document.addEventListener('visibilitychange', () => { if (!document.hidden) paintStatus(); });
    }

    /* ---------------------------------------------------------------
       Contact form
       --------------------------------------------------------------- */
    const KONU_ALIAS = {
        bayilik: 'bayilik', bayi: 'bayilik',
        siparis: 'siparis', 'sipariş': 'siparis', toplu: 'siparis', teklif: 'siparis', toptan: 'siparis',
        urun: 'urun', 'ürün': 'urun', bilgi: 'urun',
        fason: 'fason', dolum: 'fason', aerosol: 'fason',
        marka: 'marka', 'markani-olustur': 'marka', 'kendi-markan': 'marka', 'private-label': 'marka'
    };

    function digitsOf(value) {
        return String(value || '').replace(/\D/g, '');
    }

    const RULES = {
        name: (v) => (v.trim().length >= 2 ? '' : 'Lütfen adınızı ya da firma adınızı yazın.'),
        phone: (v) => {
            const raw = v.trim();
            const d = digitsOf(raw);
            if (!d) return 'Lütfen telefon numaranızı yazın.';
            const tr = (d.length === 10 && /^[2-5]/.test(d)) || (d.length === 11 && d.charAt(0) === '0') || (d.length === 12 && d.indexOf('90') === 0);
            const intl = raw.charAt(0) === '+' && d.length >= 10 && d.length <= 15;
            return tr || intl ? '' : 'Telefon numarası eksik ya da hatalı görünüyor (örnek biçim: 05xx xxx xx xx).';
        },
        email: (v) => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'E-posta adresi hatalı görünüyor (örnek biçim: ad@firma.com).'),
        message: (v) => {
            const t = v.trim();
            if (!t) return 'Lütfen talebinizi kısaca yazın.';
            return t.length >= 10 ? '' : 'Mesajınız çok kısa; talebinizi birkaç kelimeyle açıklayın.';
        }
    };

    // show or clear one message; the error is only part of the description while it is shown
    function setError(target, errEl, message) {
        if (!target || !errEl) return;
        const ids = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errEl.id);
        if (message) {
            errEl.textContent = message;
            errEl.hidden = false;
            ids.unshift(errEl.id);
            if (target.tagName !== 'FIELDSET') target.setAttribute('aria-invalid', 'true');
        } else {
            errEl.textContent = '';
            errEl.hidden = true;
            target.removeAttribute('aria-invalid');
        }
        if (ids.length) target.setAttribute('aria-describedby', ids.join(' '));
        else target.removeAttribute('aria-describedby');
    }

    function initContactForm() {
        const form = document.querySelector('[data-pg-form]');
        if (!form) return;
        form.noValidate = true;

        const topics = form.querySelector('[data-pg-topics]');
        const radios = $$('input[name="topic"]', form);
        const hint = form.querySelector('[data-pg-hint]');
        const message = form.elements.message;
        const note = form.querySelector('[data-pg-brandnote]');
        const summary = form.querySelector('[data-pg-summary]');
        const defaultHint = hint ? hint.textContent : '';
        const defaultPlaceholder = message ? message.getAttribute('placeholder') || '' : '';
        let attempted = false;

        const err = (name) => form.querySelector(`#err-${name}`);
        const checkedTopic = () => radios.find((r) => r.checked) || null;
        // the "could not send" line goes away once every message is resolved
        const refreshSummary = () => {
            if (summary && summary.textContent && !form.querySelector('.wx-pg-err:not([hidden])')) summary.textContent = '';
        };

        function checkTopic(show) {
            const ok = !!checkedTopic();
            if (show || ok) {
                setError(topics, err('topic'), ok ? '' : 'Lütfen bir konu seçin.');
                topics.classList.toggle('is-invalid', !ok);
            }
            return ok;
        }

        function checkField(name, show) {
            const el = form.elements[name];
            if (!el || !RULES[name]) return true;
            const msg = RULES[name](el.value);
            if (show || !msg) setError(el, err(name), msg);
            return !msg;
        }

        function syncTopic(animate) {
            const r = checkedTopic();
            const key = r ? r.getAttribute('data-konu') : '';
            if (hint) hint.textContent = (r && r.getAttribute('data-hint')) || defaultHint;
            if (message) message.setAttribute('placeholder', (r && r.getAttribute('data-placeholder')) || defaultPlaceholder);
            if (note) {
                const show = key === 'marka' || key === 'fason';
                const was = !note.hidden;
                note.hidden = !show;
                $$('[data-note-for]', note).forEach((p) => { p.hidden = p.getAttribute('data-note-for') !== key; });
                if (show && animate && !was) flash(note);
            }
        }

        // ?konu=bayilik (footer, home page), ?konu=marka, ?konu=fason …
        const wanted = KONU_ALIAS[(params.get('konu') || '').toLocaleLowerCase('tr')];
        if (wanted) {
            const r = radios.find((x) => x.getAttribute('data-konu') === wanted);
            if (r) r.checked = true;
        }
        syncTopic(false);

        form.addEventListener('change', (e) => {
            if (e.target.name === 'topic') {
                syncTopic(true);
                checkTopic(false);
                refreshSummary();
            }
        });
        // an error clears as soon as the value is right; a new one waits for the field to be left
        form.addEventListener('input', (e) => {
            const name = e.target.name;
            if (!RULES[name]) return;
            if (e.target.getAttribute('aria-invalid') === 'true') {
                checkField(name, false);
                refreshSummary();
            }
        });
        form.addEventListener('focusout', (e) => {
            const name = e.target.name;
            if (!RULES[name]) return;
            if (attempted || e.target.value.trim()) checkField(name, true);
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            attempted = true;
            const bad = [];
            if (!checkTopic(true)) bad.push(radios[0]);
            ['name', 'phone', 'email', 'message'].forEach((name) => {
                if (!checkField(name, true)) bad.push(form.elements[name]);
            });
            if (bad.length) {
                if (summary) {
                    summary.textContent = '';
                    const text = `Gönderilemedi: ${bad.length} alanı kontrol edin.`;
                    requestAnimationFrame(() => { summary.textContent = text; });
                }
                bad[0].focus();
                return;
            }
            if (summary) summary.textContent = '';
            form.reset();
            attempted = false;
            setError(topics, err('topic'), '');
            topics.classList.remove('is-invalid');
            ['name', 'phone', 'email', 'message'].forEach((name) => setError(form.elements[name], err(name), ''));
            syncTopic(false);
            if (typeof window.showToast === 'function') window.showToast(TOAST_TEXT);
        });
    }

    /* ---------------------------------------------------------------
       Catalogue numbers on the about page (read from wellax.js)
       --------------------------------------------------------------- */
    function initCounts() {
        $$('[data-pg-families]').forEach((el) => {
            if (typeof CATEGORY_INFO !== 'undefined') el.textContent = String(Object.keys(CATEGORY_INFO).length);
        });
    }

    function init() {
        initStatus();
        initContactForm();
        initCounts();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
