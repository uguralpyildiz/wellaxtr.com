/* =====================================================================
   WELLAX · boş ambalaj üreticisi (wellax-pack.js)
   "Kendi markanı oluştur" sayfası ve anasayfa bandı için, stüdyoda
   çekilmiş gibi duran boş ambalajlar (satır içi SVG):
     aerosol  uzun aerosol kutu (500 ml)
     klima    kısa aerosol kutu (150 ml klima bombası)
     trigger  tetikli sprey şişe
     jerry5   5 L bidon
     jerry23  23 L bidon
   wxPack.svg(type, { brand, line, label, labelInk, cap, finish, blank, bare, part, placeholder, env, reflect, title })
     brand       etikette yazacak marka adı ('' → boş etiket ya da placeholder)
     line        ürün adı / seri (isteğe bağlı)
     label       etiket rengi; yoksa ya da blank:true ise etiketsiz, boş ambalaj
     bare        ambalaj kapağıyla hazır, etiketi henüz yok (kutular: baskısız alüminyum)
     part        tek katman: 'shadow' (zemin gölgesi), 'art' (gölgesiz ambalaj),
                 'cover' (etiket alanının etiketsiz hâli; etiket animasyonu için)
     cap         kapak / tetik rengi
     finish      'gloss' | 'matte' | 'metal'
     env         ortam: 'light' (açık stüdyo) | 'dark' (siyah: site artık koyu tema) | 'red' (eski kırmızı bant)
     reflect     zeminde yansıma (koyu ortamlar için)
     title       verilirse role="img" + aria-label; yoksa aria-hidden
   wxPack.labelBox(type): etiket alanının geometrisi, SVG kutusunun oranı olarak.
   Katmanlar aynı viewBox'ı taşır: üst üste konunca tek SVG ile aynı görüntü.
   Marka adı, kutusuna sığana kadar önce daralır (Archivo genişlik ekseni),
   sonra küçülür; asla taşmaz (wxPack.fit sayfada ölçer).
   Her SVG kendi kimlik önekini taşır. Dış kütüphane yok.
   ===================================================================== */
(function (global) {
    'use strict';

    const SALT = Math.random().toString(36).slice(2, 6);
    let seq = 0;
    const uid = () => `wxp${SALT}${(++seq).toString(36)}`;
    const r2 = (n) => Math.round(n * 100) / 100;
    const FONT = "Archivo, 'Arial Black', 'Helvetica Neue', Arial, sans-serif";

    /* ---------------------------------------------------------------
       Colour helpers
       --------------------------------------------------------------- */
    function rgb(hex) {
        let h = String(hex || '').replace('#', '').trim();
        if (h.length === 3) h = h.split('').map((c) => c + c).join('');
        const n = parseInt(h, 16);
        if (Number.isNaN(n) || h.length !== 6) return [0, 0, 0];
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function hex(c) {
        return '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    }
    function mix(a, b, t) {
        const x = rgb(a);
        const y = rgb(b);
        return hex(x.map((v, i) => v + (y[i] - v) * t));
    }
    function lum(c) {
        const v = rgb(c).map((u) => {
            const s = u / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    }
    function contrast(a, b) {
        const x = lum(a);
        const y = lum(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    }
    // readable ink on a coloured label: white or near-black, whichever contrasts more
    function inkOn(bg) {
        return contrast(bg, '#FFFFFF') >= contrast(bg, '#141416') ? '#FFFFFF' : '#141416';
    }
    // Upper case for print. Turkish rules by default (Bilgin → BİLGİN), English rules for names that
    // clearly read English (Shine → SHINE). Whatever is typed in capitals already stays as typed.
    function caps(text) {
        const t = String(text || '');
        if (/[ıİşŞğĞçÇöÖüÜ]/.test(t)) return t.toLocaleUpperCase('tr');
        if (/[qwx]|sh|ch|th|ck|ph|ee|oo|ea|ou/i.test(t)) return t.toLocaleUpperCase('en');
        return t.toLocaleUpperCase('tr');
    }
    function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    /* ---------------------------------------------------------------
       Light: one soft box front-left, a fill from the right. Cylinders
       are shaded with a horizontal band of black/white alpha over their
       own colour, so every label colour is lit the same way.
       --------------------------------------------------------------- */
    const SHADE = {
        gloss: [[0, '#000', 0.52], [0.035, '#000', 0.3], [0.085, '#fff', 0.04], [0.14, '#fff', 0.34], [0.175, '#fff', 0.52], [0.205, '#fff', 0.16], [0.3, '#000', 0], [0.46, '#000', 0.08], [0.6, '#000', 0.03], [0.69, '#fff', 0.13], [0.75, '#fff', 0.04], [0.86, '#000', 0.16], [0.95, '#000', 0.4], [1, '#000', 0.6]],
        matte: [[0, '#000', 0.46], [0.06, '#000', 0.24], [0.15, '#fff', 0.1], [0.27, '#fff', 0.07], [0.42, '#000', 0], [0.62, '#000', 0.05], [0.8, '#000', 0.14], [0.93, '#000', 0.32], [1, '#000', 0.5]],
        metal: [[0, '#000', 0.58], [0.04, '#000', 0.3], [0.1, '#fff', 0.28], [0.15, '#fff', 0.62], [0.19, '#fff', 0.22], [0.27, '#000', 0.18], [0.36, '#000', 0.34], [0.46, '#000', 0.05], [0.56, '#fff', 0.2], [0.64, '#fff', 0.38], [0.7, '#fff', 0.08], [0.8, '#000', 0.22], [0.9, '#000', 0.42], [1, '#000', 0.64]]
    };
    // diffuse plastic (bottles, closures)
    const PLASTIC = [[0, '#000', 0.26], [0.05, '#000', 0.1], [0.14, '#fff', 0.3], [0.24, '#fff', 0.14], [0.42, '#000', 0], [0.7, '#000', 0.04], [0.88, '#000', 0.13], [0.97, '#000', 0.26], [1, '#000', 0.34]];
    // flat-fronted box (jerrycan face): only the rounded edges turn away from the light
    const BOX = [[0, '#000', 0.3], [0.025, '#000', 0.14], [0.06, '#fff', 0.22], [0.13, '#fff', 0.1], [0.3, '#fff', 0.03], [0.6, '#000', 0], [0.88, '#000', 0.03], [0.955, '#000', 0.12], [0.985, '#000', 0.26], [1, '#000', 0.34]];
    // bare aluminium mirrors the room around it
    const METAL = {
        light: [[0, '#5d6168'], [0.05, '#959aa1'], [0.11, '#e4e7ea'], [0.155, '#ffffff'], [0.2, '#d3d7dc'], [0.3, '#a2a7ae'], [0.38, '#878c93'], [0.47, '#b5bac0'], [0.57, '#e0e3e6'], [0.64, '#f2f4f6'], [0.72, '#c1c5cb'], [0.83, '#979ca3'], [0.92, '#787d84'], [1, '#575b62']],
        dark: [[0, '#16181b'], [0.05, '#43474e'], [0.11, '#c6cbd1'], [0.155, '#f5f7f9'], [0.2, '#a7acb3'], [0.3, '#5c6168'], [0.38, '#383c42'], [0.47, '#6f747b'], [0.57, '#b7bcc2'], [0.64, '#d8dce0'], [0.72, '#8a8f96'], [0.83, '#4d5157'], [0.92, '#2a2d32'], [0.97, '#5d6168'], [1, '#18191c']],
        red: [[0, '#3c0604'], [0.05, '#86514c'], [0.11, '#ead7d4'], [0.155, '#fff5f3'], [0.2, '#d6c0bd'], [0.3, '#a07f7b'], [0.38, '#6f3a35'], [0.47, '#aa918e'], [0.57, '#ddcfcd'], [0.64, '#f2e8e6'], [0.72, '#c0a9a6'], [0.83, '#8c5651'], [0.92, '#5c1611'], [0.97, '#9a3c35'], [1, '#360402']]
    };
    const RIM = { dark: '#ffffff', red: '#ff8a7e' };

    function stops(list) {
        return list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('');
    }
    const hGrad = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stops(list)}</linearGradient>`;
    const vGrad = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(list)}</linearGradient>`;
    const blur = (id, sd) => `<filter id="${id}" x="-60%" y="-300%" width="220%" height="700%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
    // shading band for a finish, plus a faint rim light on dark or red surroundings
    function shadeStops(finish, env) {
        const base = (SHADE[finish] || SHADE.gloss).slice();
        if (RIM[env]) base.splice(base.length - 1, 0, [0.975, RIM[env], 0.16]);
        return base;
    }

    // half-ellipse profile: 1 in the middle, 0 at both ends (u from -1 to 1)
    const ell = (u) => Math.sqrt(Math.max(0, 1 - u * u));
    const roundRect = (x, y, w, h, r) => `M${r2(x + r)} ${r2(y)} H${r2(x + w - r)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + w)} ${r2(y + r)}`
        + ` V${r2(y + h - r)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + w - r)} ${r2(y + h)} H${r2(x + r)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(x)} ${r2(y + h - r)}`
        + ` V${r2(y + r)} A${r2(r)} ${r2(r)} 0 0 1 ${r2(x + r)} ${r2(y)} Z`;

    // Front rim of a horizontal circle seen from slightly above: half an ellipse; sag > 0 bows down
    function rim(x0, x1, y, sag, back) {
        const rx = Math.abs(x1 - x0) / 2;
        const ry = Math.abs(sag);
        const end = back ? x0 : x1;
        if (ry < 0.02) return `L${r2(end)} ${r2(y)}`;
        let sweep = sag > 0 ? 0 : 1;
        if (back) sweep = 1 - sweep;
        return `A${r2(rx)} ${r2(ry)} 0 0 ${sweep} ${r2(end)} ${r2(y)}`;
    }

    /* ---------------------------------------------------------------
       Label type. Archivo 900 with its width axis: a short name stays
       wide (125%), a long one narrows step by step until it fills its
       box, then it shrinks. Widths in em at 125%, measured in Chrome.
       --------------------------------------------------------------- */
    const STRETCH = [125, 112.5, 100, 87.5, 75, 62.5];
    const ST_K = { 125: 1, 112.5: 0.915, 100: 0.83, 87.5: 0.74, 75: 0.65, 62.5: 0.56 };
    const CHAR_W = { ' ': 0.27, I: 0.4, İ: 0.4, J: 0.72, L: 0.78, E: 0.86, F: 0.84, M: 1.18, W: 1.23, '.': 0.34, ',': 0.34, '-': 0.5, "'": 0.28, '&': 0.98, '1': 0.6 };
    function estWidth(text) {
        let w = 0;
        for (const ch of text) {
            if (CHAR_W[ch] != null) w += CHAR_W[ch];
            else if (/[0-9]/.test(ch)) w += 0.81;
            else if (/[a-zçğıöşü]/.test(ch)) w += 0.68;
            else w += 0.93;
        }
        return w;
    }
    function splitTwo(text) {
        const words = text.split(/\s+/).filter(Boolean);
        if (words.length < 2) return null;
        let best = null;
        for (let i = 1; i < words.length; i++) {
            const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
            const m = Math.max(estWidth(lines[0]), estWidth(lines[1]));
            if (!best || m < best.m) best = { m, lines };
        }
        return best.lines;
    }
    const LH = 0.94; // line height of the brand, in em
    const CAP = 0.72; // cap height of Archivo, in em
    const blockH = (n, size) => ((n - 1) * LH + CAP) * size;

    // For one line and for two: the widest setting that still reaches `fill` of the largest size
    // (else the narrowest). Then the bigger of the two wins; a second line and narrow type cost a little.
    function layoutBrand(text, box) {
        const goal = box.fill * box.max;
        const arrangements = [[text]];
        const two = text.length > 6 ? splitTwo(text) : null;
        if (two) arrangements.push(two);
        let best = null;
        arrangements.forEach((lines) => {
            let pick = null;
            for (const st of STRETCH) {
                const wide = Math.max(...lines.map(estWidth)) * ST_K[st];
                const size = Math.min(box.max, box.w / wide, box.h / blockH(lines.length, 1));
                pick = { lines, st, size };
                if (size >= goal) break;
            }
            pick.score = pick.size * Math.pow(pick.st / 100, 0.3) * (lines.length > 1 ? 0.95 : 1);
            if (!best || pick.score > best.score) best = pick;
        });
        return best;
    }

    function fitAttrs(box, sts, fill) {
        return `class="wxp-fit" data-cx="${r2(box.cx)}" data-cy="${r2(box.cy)}" data-w="${r2(box.w)}" data-h="${r2(box.h)}" data-max="${r2(box.max)}" data-fill="${fill}" data-sts="${sts}"`;
    }
    function linesSVG(lines, size, cx, cy, extraStyle) {
        let y = cy - blockH(lines.length, size) / 2 + CAP * size;
        return lines.map((l) => {
            const out = `<text x="${r2(cx)}" y="${r2(y)}" font-size="${r2(size)}" text-anchor="middle"${extraStyle ? ` style="${extraStyle}"` : ''}>${esc(l)}</text>`;
            y += LH * size;
            return out;
        }).join('');
    }
    // the brand: one or two lines, optionally turned to run up the can
    function brandBlock(text, box, fill, faint) {
        const lay = layoutBrand(text, box);
        const g = `<g ${fitAttrs(box, STRETCH.join(','), box.fill)} fill="${fill}"${faint ? ' fill-opacity=".36"' : ''}`
            + ` style="font-family:${FONT};font-weight:900;font-stretch:${lay.st}%">${linesSVG(lay.lines, lay.size, box.cx, box.cy)}</g>`;
        return box.rotate ? `<g transform="rotate(${box.rotate} ${r2(box.cx)} ${r2(box.cy)})">${g}</g>` : g;
    }
    // small print: product line and volume (fixed width, shrinks only)
    function smallText(text, cx, y, size, maxW, fill, opacity, spacing, upper) {
        const t = upper ? caps(text) : String(text);
        const est = (estWidth(t) * 0.83 + t.length * (spacing || 0)) * size;
        const s = est > maxW ? (size * maxW) / est : size;
        const box = { cx, cy: y - (CAP * s) / 2, w: maxW, h: size * 3, max: size };
        return `<g ${fitAttrs(box, '100', 0)} fill="${fill}"${opacity != null ? ` fill-opacity="${opacity}"` : ''}`
            + ` style="font-family:${FONT};font-weight:700;font-stretch:100%">`
            + `<text x="${r2(cx)}" y="${r2(y)}" font-size="${r2(s)}" text-anchor="middle" style="letter-spacing:${spacing || 0}em">${esc(t)}</text></g>`;
    }

    // Printed artwork of a label: colour, brand, product line, a base band with the volume.
    // L: { x, y, w, h, brand: box, line: {x?, y, size, w}, base: {y, gap, pin}, vol: {y, size, text}, sag(y) }
    function labelArt(o, L) {
        const lab = o.label;
        const ink = o.labelInk || inkOn(lab);
        const capC = o.cap || ink;
        const accent = contrast(lab, capC) >= 1.7 ? capC : (contrast(lab, ink) >= 3 ? ink : mix(lab, '#000000', 0.45));
        const accentInk = inkOn(accent);
        const x0 = L.x - 1;
        const x1 = L.x + L.w + 1;
        let s = `<rect x="${r2(x0)}" y="${r2(L.y - 1)}" width="${r2(L.w + 2)}" height="${r2(L.h + 2)}" fill="${lab}"/>`;
        if (L.base) {
            // the band's top edge follows the round of the container
            const by = L.base.y;
            const sg = L.sag ? L.sag(by) : 0;
            s += `<path d="M${r2(x0)} ${r2(by)} ${rim(x0, x1, by, sg)} L${r2(x1)} ${r2(L.y + L.h + 2)} L${r2(x0)} ${r2(L.y + L.h + 2)} Z" fill="${accent}"/>`;
            const py = by - L.base.gap;
            s += `<path d="M${r2(x0)} ${r2(py)} ${rim(x0, x1, py, L.sag ? L.sag(py) : 0)}" fill="none" stroke="${accent}" stroke-width="${r2(L.base.pin)}"/>`;
        }
        const brand = String(o.brand || '').trim();
        const shown = brand || String(o.placeholder || '').trim();
        if (shown) s += brandBlock(caps(shown), L.brand, ink, !brand);
        const line = String(o.line || '').trim();
        const inBand = L.line && L.line.band;
        if (line && L.line) s += smallText(line, L.brand.lx || L.brand.cx, L.line.y, L.line.size, L.line.w, inBand ? accentInk : ink, 0.88, 0.14, true);
        if (L.vol) {
            const vol = o.volume || L.vol.text;
            const vy = line || !L.vol.alone ? L.vol.y : L.vol.alone;
            if (vol) s += smallText(vol, L.brand.lx || L.brand.cx, vy, L.vol.size, L.w * 0.6, L.base ? accentInk : ink, 0.92, 0.04, false);
        }
        return s;
    }

    // Contact shadow + a long soft shadow thrown back-right by the key light (the SVG lets it spill out)
    function groundShadow(P, cx, gy, halfW, depth, env) {
        const a1 = env === 'dark' ? 0.9 : env === 'red' ? 0.6 : 0.5;
        const a2 = env === 'dark' ? 0.45 : env === 'red' ? 0.3 : 0.2;
        return `<ellipse cx="${r2(cx + halfW * 0.06)}" cy="${r2(gy + depth * 0.15)}" rx="${r2(halfW * 1.04)}" ry="${r2(depth + halfW * 0.04)}" fill="#000" opacity="${a1}" filter="url(#${P}-bs)"/>`
            + `<ellipse cx="${r2(cx + halfW * 0.5)}" cy="${r2(gy - depth * 0.2)}" rx="${r2(halfW * 1.3)}" ry="${r2(depth * 1.6 + halfW * 0.08)}" fill="#000" opacity="${a2}" filter="url(#${P}-bl)"/>`;
    }

    /* ---------------------------------------------------------------
       Aerosol cans (tall 500 ml and short 150 ml): one drawing, two sizes
       --------------------------------------------------------------- */
    const CAN = {
        aerosol: {
            W: 66, capTop: 10, seam: 58, printBottom: 238, ground: 248, eye: 40, k: 48, capR: 4.6, volume: '500 ml', top: 9,
            // the brand runs up the tall can; product line and volume sit in the base band
            brand: { cx: 33, cy: 132, w: 122, h: 44, max: 40, fill: 0.62, rotate: -90 },
            line: { y: 214.5, size: 3.6, w: 44, band: true },
            base: { y: 202, gap: 3.6, pin: 0.7 },
            vol: { y: 226.5, size: 4.3, alone: 222 }
        },
        klima: {
            W: 53, capTop: 6, seam: 52, printBottom: 146, ground: 154, eye: 30, k: 40, capR: 4, volume: '150 ml', top: 4,
            brand: { cx: 26.5, cy: 81, cyAlone: 85, w: 36, h: 30, max: 14, fill: 0.5 },
            line: { y: 101, size: 3.2, w: 36 },
            base: { y: 119, gap: 3, pin: 0.6 },
            vol: { y: 134.5, size: 3.8, alone: 134.5 }
        }
    };

    function drawCan(type, o, P) {
        const g = CAN[type];
        const W = g.W;
        const cx = W / 2;
        const sag = (y) => (y - g.eye) / g.k;
        const env = o.env || 'light';
        const finish = o.finish || 'gloss';
        const gy = g.ground;
        const gs = sag(gy);
        const blank = !!o.blank || !o.label;
        const vb = [-1, g.top, W + 2, gy + gs + 1 - g.top];

        let defs = blur(`${P}-bs`, r2(W * 0.02)) + blur(`${P}-bl`, r2(W * 0.07))
            + hGrad(`${P}-metal`, METAL[env] || METAL.light)
            + vGrad(`${P}-v`, [[0, '#fff', 0.08], [0.45, '#fff', 0], [0.8, '#000', 0.06], [1, '#000', 0.2]])
            + vGrad(`${P}-seam`, [[0, '#000', 0.34], [1, '#000', 0]])
            + vGrad(`${P}-hi`, [[0, '#fff', 0], [0.12, '#fff', 0.85], [0.88, '#fff', 0.85], [1, '#fff', 0]]);
        let art = '';

        if (blank) {
            /* bare aluminium can as it comes off the line: dome, valve cup, stem */
            const nr = W * 0.2;
            const yS = g.seam + W * 0.06;
            const yN = g.seam - W * 0.25;
            const dh = yS - yN;
            const dome = `M0 ${r2(yS)} C0 ${r2(yS - dh * 0.62)} ${r2(cx - nr - W * 0.2)} ${r2(yN + dh * 0.04)} ${r2(cx - nr)} ${r2(yN)}`
                + ` L${r2(cx + nr)} ${r2(yN)} C${r2(cx + nr + W * 0.2)} ${r2(yN + dh * 0.04)} ${W} ${r2(yS - dh * 0.62)} ${W} ${r2(yS)} Z`;
            const body = `M0 ${r2(yS - 0.4)} L0 ${gy} ${rim(0, W, gy, gs)} L${W} ${r2(yS - 0.4)} Z`;
            // the dome reflects in rings: bright crown, dark band where it turns into the wall
            const ry = dh * 1.2;
            defs += `<clipPath id="${P}-cb"><path d="${body}"/><path d="${dome}"/></clipPath>`
                + `<radialGradient id="${P}-dr" gradientUnits="userSpaceOnUse" cx="${r2(cx)}" cy="${r2(yN)}" fx="${r2(cx - W * 0.12)}" fy="${r2(yN)}" r="${r2(W * 0.56)}"`
                + ` gradientTransform="translate(${r2(cx)} ${r2(yN)}) scale(1 ${r2(ry / (W * 0.56))}) translate(${r2(-cx)} ${r2(-yN)})">`
                + `<stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".42" stop-color="#fff" stop-opacity=".18"/><stop offset=".72" stop-color="#000" stop-opacity=".05"/>`
                + `<stop offset=".9" stop-color="#000" stop-opacity="${env === 'light' ? 0.3 : 0.5}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
            art += `<path d="${body}" fill="url(#${P}-metal)"/><path d="${dome}" fill="url(#${P}-metal)"/>`
                + `<g clip-path="url(#${P}-cb)">`
                + `<rect x="0" y="${r2(yN - 2)}" width="${W}" height="${r2(dh * 2.2)}" fill="url(#${P}-dr)"/>`
                + `<rect x="0" y="0" width="${W}" height="${r2(gy + gs)}" fill="url(#${P}-v)"/>`
                + `<path d="M0 ${r2(gy - 6)} ${rim(0, W, gy - 6, sag(gy - 6))}" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".6"/>`
                + `<path d="M0 ${r2(gy - 5.3)} ${rim(0, W, gy - 5.3, sag(gy - 5.3))}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".45"/>`
                + `</g>`;
            // valve: rolled curl, raised cup, stem
            const cw = nr + W * 0.025;
            const ch = W * 0.075;
            const cy0 = yN - ch * 0.72;
            const cupR = nr * 0.62;
            const cupH = W * 0.055;
            const cupY = cy0 - cupH + 0.6;
            const stW = W * 0.034;
            const stH = W * 0.075;
            art += `<rect x="${r2(cx - cupR)}" y="${r2(cupY)}" width="${r2(cupR * 2)}" height="${r2(cupH + 1)}" rx="${r2(cupH * 0.45)}" fill="url(#${P}-metal)"/>`
                + `<rect x="${r2(cx - cupR + 0.4)}" y="${r2(cupY + 0.3)}" width="${r2(cupR * 2 - 0.8)}" height="${r2(cupH * 0.38)}" rx="${r2(cupH * 0.19)}" fill="#fff" opacity=".55"/>`
                + `<rect x="${r2(cx - stW / 2)}" y="${r2(cupY - stH + 0.6)}" width="${r2(stW)}" height="${r2(stH)}" rx="${r2(stW * 0.3)}" fill="#3a3c41"/>`
                + `<rect x="${r2(cx - stW * 0.3)}" y="${r2(cupY - stH + 1)}" width="${r2(stW * 0.22)}" height="${r2(stH - 1)}" fill="#fff" opacity=".4"/>`
                + `<rect x="${r2(cx - cw)}" y="${r2(cy0)}" width="${r2(cw * 2)}" height="${r2(ch)}" rx="${r2(ch / 2)}" fill="url(#${P}-metal)"/>`
                + `<rect x="${r2(cx - cw + 0.5)}" y="${r2(cy0 + 0.35)}" width="${r2(cw * 2 - 1)}" height="${r2(ch * 0.34)}" rx="${r2(ch * 0.17)}" fill="#fff" opacity=".62"/>`
                + `<rect x="${r2(cx - cw)}" y="${r2(cy0)}" width="${r2(cw * 2)}" height="${r2(ch)}" rx="${r2(ch / 2)}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".4"/>`;
            if (RIM[env]) art += `<rect x="${r2(W - 1)}" y="${r2(yS + 4)}" width=".55" height="${r2(gy - yS - 10)}" fill="${RIM[env]}" opacity=".24"/>`;
        } else {
            /* printed can with an overcap; bare: the same can before its label goes on */
            const pb = g.printBottom;
            const print = `M0 ${g.seam - 2} L0 ${pb} ${rim(0, W, pb, sag(pb))} L${W} ${g.seam - 2} Z`;
            const foot = `M0 ${pb} ${rim(0, W, pb, sag(pb))} L${W} ${gy} ${rim(0, W, gy, gs, true)} Z`;
            defs += `<clipPath id="${P}-cp"><path d="${print}"/></clipPath>` + hGrad(`${P}-sh`, shadeStops(finish, env));
            if (o.bare) {
                art += `<path d="${print}" fill="url(#${P}-metal)"/><g clip-path="url(#${P}-cp)">`;
            } else {
                const hasLine = !!String(o.line || '').trim();
                const L = {
                    x: 0, y: g.seam - 2, w: W, h: pb - g.seam + 2 + sag(pb), sag,
                    brand: Object.assign({}, g.brand, { cy: hasLine || !g.brand.cyAlone ? g.brand.cy : g.brand.cyAlone }),
                    line: g.line, base: g.base, vol: { y: g.vol.y, size: g.vol.size, alone: g.vol.alone, text: g.volume }
                };
                art += `<g clip-path="url(#${P}-cp)">${labelArt(o, L)}`
                    + `<rect x="0" y="${g.seam - 2}" width="${W}" height="${pb - g.seam + 8}" fill="url(#${P}-sh)"/>`
                    + (finish === 'gloss' ? `<rect x="${r2(W * 0.145)}" y="${g.seam + 4}" width="${r2(W * 0.035)}" height="${pb - g.seam - 10}" fill="url(#${P}-hi)" opacity=".36"/>` : '');
            }
            art += `<rect x="0" y="${g.seam - 2}" width="${W}" height="${pb - g.seam + 8}" fill="url(#${P}-v)"/>`
                + `<rect x="0" y="${g.seam - 0.5}" width="${W}" height="${r2(W * 0.07)}" fill="url(#${P}-seam)"/>`
                + `</g>`;
            // unprinted aluminium foot with its curl
            art += `<path d="${foot}" fill="url(#${P}-metal)"/>`
                + `<path d="M0 ${r2(pb + 0.35)} ${rim(0, W, pb + 0.35, sag(pb + 0.35))}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".6"/>`
                + `<path d="M0.6 ${r2(gy - 3.2)} ${rim(0.6, W - 0.6, gy - 3.2, sag(gy - 3.2))}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".55"/>`
                + `<path d="M0 ${r2(gy - 1.6)} ${rim(0, W, gy - 1.6, sag(gy - 1.6))}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".5"/>`;
            // overcap: glossy plastic, a hair narrower than the can
            const cl = 0.45;
            const cr = W - 0.45;
            const ct = g.capTop;
            const rr = g.capR;
            const cs = g.seam + 0.5;
            const capPath = `M${cl} ${r2(cs)} L${cl} ${r2(ct + rr)} Q${cl} ${ct} ${r2(cl + rr)} ${ct} ${rim(cl + rr, cr - rr, ct, sag(ct))} Q${cr} ${ct} ${cr} ${r2(ct + rr)} L${cr} ${r2(cs)} ${rim(cl, cr, cs, sag(cs), true)} Z`;
            const capC = o.cap || '#141416';
            defs += `<clipPath id="${P}-cc"><path d="${capPath}"/></clipPath>` + hGrad(`${P}-cs`, shadeStops('gloss', env));
            const sk = cs - (g.seam - ct) * 0.09;
            art += `<path d="${capPath}" fill="${capC}"/>`
                + `<g clip-path="url(#${P}-cc)">`
                + `<rect x="0" y="${ct - 2}" width="${W}" height="${g.seam - ct + 4}" fill="url(#${P}-cs)"/>`
                + `<rect x="${r2(W * 0.15)}" y="${ct + 2}" width="${r2(W * 0.03)}" height="${r2(g.seam - ct - 4)}" fill="url(#${P}-hi)" opacity=".7"/>`
                + `<rect x="${r2(W * 0.66)}" y="${ct + 3}" width="${r2(W * 0.06)}" height="${r2(g.seam - ct - 6)}" fill="url(#${P}-hi)" opacity=".16"/>`
                + `<rect x="0" y="${ct - 2}" width="${W}" height="${g.seam - ct + 4}" fill="url(#${P}-v)"/>`
                + `<path d="M${cl} ${r2(sk)} ${rim(cl, cr, sk, sag(sk))}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".55"/>`
                + `<path d="M${cl} ${r2(sk + 0.6)} ${rim(cl, cr, sk + 0.6, sag(sk + 0.6))}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".45"/>`
                + `</g>`
                + `<path d="M${r2(cl + rr * 0.7)} ${r2(ct + 0.75)} ${rim(cl + rr * 0.7, cr - rr * 0.7, ct + 0.75, sag(ct))}" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width=".7" stroke-linecap="round"/>`;
            if (RIM[env]) art += `<rect x="${r2(W - 1.1)}" y="${ct + 4}" width=".6" height="${r2(gy - ct - 8)}" fill="${RIM[env]}" opacity=".22"/>`;
        }
        // where the label sits: under the overcap's lower rim, down to the curved edge of the print.
        // clip: the same place a hair larger, so the bare cover never lets an edge of the print show
        const pb = g.printBottom;
        const capB = g.seam + 0.5;
        const lab = {
            round: true, x0: 0, x1: W, y0: capB, y1: pb + sag(pb),
            top: (x) => capB + sag(capB) * ell((x - cx) / cx),
            bottom: (x) => pb + sag(pb) * ell((x - cx) / cx),
            clip: `M-1 ${g.seam - 2} L-1 ${r2(pb + 0.9)} ${rim(-1, W + 1, pb + 0.9, sag(pb + 0.9))} L${W + 1} ${g.seam - 2} Z`
        };
        return { vb, defs, art, lab, shadow: groundShadow(P, cx, gy, W / 2, gs, env), ground: gy + gs * 0.7 };
    }

    /* ---------------------------------------------------------------
       Trigger spray bottle (white PE bottle, trigger head facing left)
       --------------------------------------------------------------- */
    function drawTrigger(o, P) {
        const env = o.env || 'light';
        const gy = 262;
        const bottle = o.bottle || '#F1F2F3';
        const capC = o.cap || '#18181B';
        const blank = !!o.blank || !!o.bare || !o.label;
        const vb = [7, 9, 96, gy + 2.5 - 9];
        const body = 'M20 118 L20 251 Q20 260.6 29 261.2 A31 1.4 0 0 0 91 261.2 Q100 260.6 100 251 L100 118 C100 103 87 93 75.5 90.4 L75.5 84 L44.5 84 L44.5 90.4 C33 93 20 103 20 118 Z';
        let defs = blur(`${P}-bs`, 1.5) + blur(`${P}-bl`, 5)
            + `<clipPath id="${P}-cb"><path d="${body}"/></clipPath>`
            + hGrad(`${P}-pl`, PLASTIC)
            + `<linearGradient id="${P}-nk" gradientUnits="userSpaceOnUse" x1="44.5" y1="0" x2="75.5" y2="0">${stops(PLASTIC)}</linearGradient>`
            + hGrad(`${P}-hs`, shadeStops('gloss', env))
            + vGrad(`${P}-v`, [[0, '#fff', 0.1], [0.35, '#fff', 0], [0.85, '#000', 0.05], [1, '#000', 0.16]])
            + vGrad(`${P}-top`, [[0, '#fff', 0.5], [1, '#fff', 0]])
            + vGrad(`${P}-hi`, [[0, '#fff', 0], [0.15, '#fff', 0.85], [0.85, '#fff', 0.85], [1, '#fff', 0]]);
        let art = `<path d="${body}" fill="${bottle}"/><g clip-path="url(#${P}-cb)">`;
        if (!blank) {
            const hasLine = !!String(o.line || '').trim();
            const L = {
                x: 27, y: 134, w: 66, h: 98,
                brand: { cx: 60, cy: hasLine ? 166 : 171, w: 56, h: 36, max: 17, fill: 0.55 },
                line: { y: 192, size: 4, w: 52 },
                base: { y: 219, gap: 3.2, pin: 0.7 }, vol: null
            };
            defs += `<clipPath id="${P}-lc"><rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" rx="3"/></clipPath>`;
            art += `<g clip-path="url(#${P}-lc)">${labelArt(o, L)}</g>`
                + `<rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" rx="3" fill="none" stroke="#000" stroke-opacity=".1" stroke-width=".5"/>`;
        }
        art += `<rect x="20" y="84" width="80" height="181" fill="url(#${P}-pl)"/>`
            + `<rect x="44.5" y="83" width="31" height="9" fill="url(#${P}-nk)"/>`
            + `<rect x="${r2(20 + 80 * 0.13)}" y="112" width="3.2" height="140" fill="url(#${P}-hi)" opacity=".55"/>`
            + `<rect x="20" y="84" width="80" height="181" fill="url(#${P}-v)"/>`
            // the shoulder catches the overhead light
            + `<path d="M20 118 C20 103 33 93 44.5 90.4 L75.5 90.4 C87 93 100 103 100 118 L100 124 L20 124 Z" fill="url(#${P}-top)" opacity=".7"/>`
            + `<path d="M21 250 Q60 254 99 250" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="1"/>`
            + `</g>`;
        // screw collar with ribs that bunch up toward its edges
        let ribs = '';
        for (let i = 1; i < 18; i++) {
            const a = Math.PI * (i / 18);
            const x = 60 - Math.cos(a) * 17;
            ribs += `<rect x="${r2(x - 0.35)}" y="64.6" width=".7" height="17.6" fill="#000" opacity="${r2(0.1 + 0.2 * Math.abs(Math.cos(a)))}"/>`;
        }
        const head = 'M45 64.5 L45 44 C45 38.2 42.4 35.6 37 35.4 L24.5 34.8 C21.2 34.7 19.4 32.8 19.4 29.6 L19.4 20.4 C19.4 16.4 22 14.2 26 13.8 L60 11 C70.6 10.2 77.6 15.4 77.6 24.6 C77.6 33 75.4 40 75.4 46 L75.4 64.5 Z';
        const trig = 'M39 36 C34 43.4 31.4 52.4 32 63.6 C32.3 69.6 30.6 73.4 27.2 73 C24.2 72.6 23 69.6 23.4 64.5 C24.3 51.5 27.4 42 31.8 35.2 Z';
        defs += `<clipPath id="${P}-ch"><path d="${head}"/></clipPath><clipPath id="${P}-ct"><path d="${trig}"/></clipPath>`
            + `<linearGradient id="${P}-hx" gradientUnits="userSpaceOnUse" x1="19.4" y1="0" x2="77.6" y2="0">${stops(shadeStops('gloss', env))}</linearGradient>`
            + `<linearGradient id="${P}-tx" gradientUnits="userSpaceOnUse" x1="23" y1="0" x2="39" y2="0">${stops(PLASTIC)}</linearGradient>`
            + `<linearGradient id="${P}-cl" gradientUnits="userSpaceOnUse" x1="43" y1="0" x2="77" y2="0">${stops(shadeStops('gloss', env))}</linearGradient>`;
        art += `<rect x="43" y="63" width="34" height="21.5" rx="2.2" fill="${capC}"/>`
            + `<rect x="43" y="63" width="34" height="21.5" rx="2.2" fill="url(#${P}-cl)"/>${ribs}`
            + `<rect x="43.4" y="63.4" width="33.2" height="1.3" rx=".65" fill="#fff" opacity=".26"/>`
            + `<rect x="43" y="82.6" width="34" height="1.9" rx=".9" fill="#000" opacity=".22"/>`
            // the trigger hangs in front of the head's column
            + `<path d="${trig}" fill="${mix(capC, '#000000', 0.1)}"/>`
            + `<g clip-path="url(#${P}-ct)"><rect x="23" y="34" width="16" height="40" fill="url(#${P}-tx)"/>`
            + `<path d="M24.9 46.5 q2 1.2 4.2 .4 M24.2 54.5 q2.2 1.2 4.4 .4 M23.9 62.5 q2.2 1.1 4.4 .3" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".6"/></g>`
            // head / shroud
            + `<path d="${head}" fill="${capC}"/>`
            + `<g clip-path="url(#${P}-ch)">`
            + `<rect x="19" y="9" width="60" height="57" fill="url(#${P}-hx)"/>`
            + `<path d="M19 22 C19 16.4 22 14.2 26 13.8 L60 11 C70.6 10.2 77.6 15.4 77.6 24.6 L77.6 20 L19 20 Z" fill="#fff" opacity=".14"/>`
            + `<path d="M21.6 16 C26 14.2 46 12.6 62 11.8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>`
            + `<path d="M45 47.5 L76 47.5" stroke="#000" stroke-opacity=".16" stroke-width=".6"/><path d="M45 48.3 L76 48.3" stroke="#fff" stroke-opacity=".12" stroke-width=".5"/>`
            + `</g>`
            // nozzle
            + `<path d="M12 18.4 L20.4 18.4 L20.4 31 L12 31 Q9.4 31 9.4 28.4 L9.4 21 Q9.4 18.4 12 18.4 Z" fill="${mix(capC, '#000000', 0.18)}"/>`
            + `<path d="M12 18.4 L20.4 18.4 L20.4 21.2 L9.6 21.2 Q9.9 18.4 12 18.4 Z" fill="#fff" opacity=".18"/>`
            + `<ellipse cx="10.5" cy="24.7" rx=".9" ry="1.3" fill="#000" opacity=".55"/>`
            + `<path d="M15.2 19 L15.2 30.4 M17.2 19 L17.2 30.4" stroke="#000" stroke-opacity=".22" stroke-width=".5"/>`;
        if (RIM[env]) art += `<rect x="99" y="122" width=".6" height="128" fill="${RIM[env]}" opacity=".2"/>`;
        const lab = { round: true, x0: 27, x1: 93, y0: 134, y1: 232, r: 3, clip: roundRect(26.1, 133.1, 67.8, 99.8, 3.9) };
        return { vb, defs, art, lab, shadow: groundShadow(P, 60, gy, 40, 2.4, env), ground: gy + 1 };
    }

    /* ---------------------------------------------------------------
       Jerrycan (natural HDPE): front face, a sliver of the top, the
       carry handle and a knurled screw cap on the right
       --------------------------------------------------------------- */
    const JERRY = {
        jerry5: { W: 190, H: 300, volume: '5 L' },
        jerry23: { W: 280, H: 392, volume: '23 L' }
    };
    function drawJerry(type, o, P) {
        const j = JERRY[type];
        const W = j.W;
        const H = j.H;
        const env = o.env || 'light';
        const capC = o.cap || '#F2F2F0';
        const base = o.bottle || '#ECECE8';
        const blank = !!o.blank || !!o.bare || !o.label;
        const fT = H * 0.3;           // front face top
        const tB = fT - H * 0.062;    // back edge of the top face
        const rT = W * 0.085;
        const rB = W * 0.05;
        const hx0 = W * 0.27;
        const hx1 = W * 0.64;
        const hTop = fT - H * 0.205;
        const vb = [0, r2(hTop - 1.5), W, r2(H + 1.5 - (hTop - 1.5))];
        const front = `M2 ${r2(fT + rT)} Q2 ${r2(fT)} ${r2(2 + rT)} ${r2(fT)} L${r2(W - 2 - rT)} ${r2(fT)} Q${r2(W - 2)} ${r2(fT)} ${r2(W - 2)} ${r2(fT + rT)} L${r2(W - 2)} ${r2(H - rB)} Q${r2(W - 2)} ${r2(H)} ${r2(W - 2 - rB)} ${r2(H)} L${r2(2 + rB)} ${r2(H)} Q2 ${r2(H)} 2 ${r2(H - rB)} Z`;
        const top = `M${r2(W * 0.08)} ${r2(tB)} L${r2(W * 0.92)} ${r2(tB)} Q${r2(W * 0.965)} ${r2(tB)} ${r2(W * 0.975)} ${r2(tB + (fT - tB) * 0.55)} L${r2(W - 3)} ${r2(fT + rT * 0.6)} L3 ${r2(fT + rT * 0.6)} L${r2(W * 0.025)} ${r2(tB + (fT - tB) * 0.55)} Q${r2(W * 0.035)} ${r2(tB)} ${r2(W * 0.08)} ${r2(tB)} Z`;
        // handle: an arch with an opening, standing on the back half of the top face
        const hBase = tB + (fT - tB) * 0.45;
        const bar = H * 0.045;
        const hr = W * 0.06;
        const ix0 = hx0 + bar * 1.1;
        const ix1 = hx1 - bar * 1.1;
        const handle = `M${r2(hx0)} ${r2(hBase)} L${r2(hx0)} ${r2(hTop + hr)} Q${r2(hx0)} ${r2(hTop)} ${r2(hx0 + hr)} ${r2(hTop)} L${r2(hx1 - hr)} ${r2(hTop)} Q${r2(hx1)} ${r2(hTop)} ${r2(hx1)} ${r2(hTop + hr)} L${r2(hx1)} ${r2(hBase)} Z`
            + ` M${r2(ix0)} ${r2(hBase)} L${r2(ix0)} ${r2(hTop + bar + hr * 0.5)} Q${r2(ix0)} ${r2(hTop + bar)} ${r2(ix0 + hr * 0.5)} ${r2(hTop + bar)} L${r2(ix1 - hr * 0.5)} ${r2(hTop + bar)} Q${r2(ix1)} ${r2(hTop + bar)} ${r2(ix1)} ${r2(hTop + bar + hr * 0.5)} L${r2(ix1)} ${r2(hBase)} Z`;
        // spout and cap (top right)
        const scx = W * 0.805;
        const cR = W * 0.098;
        const cTop = fT - H * 0.16;
        const cH = H * 0.082;
        const nR = cR * 0.72;
        let defs = blur(`${P}-bs`, r2(W * 0.01)) + blur(`${P}-bl`, r2(W * 0.032))
            + `<clipPath id="${P}-cf"><path d="${front}"/></clipPath>`
            + `<clipPath id="${P}-ck"><rect x="${r2(scx - cR)}" y="${r2(cTop)}" width="${r2(cR * 2)}" height="${r2(cH)}"/></clipPath>`
            + hGrad(`${P}-box`, BOX)
            + hGrad(`${P}-pl`, PLASTIC)
            + hGrad(`${P}-cs`, shadeStops('gloss', env))
            + vGrad(`${P}-fv`, [[0, '#fff', 0.42], [0.06, '#fff', 0.12], [0.3, '#fff', 0], [0.86, '#000', 0.04], [1, '#000', 0.16]])
            + vGrad(`${P}-tv`, [[0, '#000', 0.08], [0.6, '#fff', 0.3], [1, '#fff', 0.55]])
            + vGrad(`${P}-hv`, [[0, '#fff', 0.55], [0.35, '#fff', 0.1], [1, '#000', 0.12]]);
        let art = `<path d="${top}" fill="${base}"/><path d="${top}" fill="url(#${P}-tv)"/>`;
        art += `<path d="${handle}" fill="${mix(base, '#000000', 0.03)}" fill-rule="evenodd"/>`
            + `<path d="${handle}" fill="url(#${P}-hv)" fill-rule="evenodd"/>`
            + `<path d="M${r2(hx0 + 1)} ${r2(hTop + hr)} Q${r2(hx0 + 1)} ${r2(hTop + 1)} ${r2(hx0 + hr)} ${r2(hTop + 1)} L${r2(hx1 - hr)} ${r2(hTop + 1)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="${r2(W * 0.006)}" stroke-linecap="round"/>`
            + `<rect x="${r2(ix0)}" y="${r2(hTop + bar)}" width="${r2(ix1 - ix0)}" height="${r2(bar * 0.5)}" fill="#000" opacity=".06"/>`;
        art += `<rect x="${r2(scx - nR)}" y="${r2(cTop + cH - 1)}" width="${r2(nR * 2)}" height="${r2(tB + (fT - tB) * 0.5 - cTop - cH + 2)}" fill="${base}"/>`
            + `<rect x="${r2(scx - nR)}" y="${r2(cTop + cH - 1)}" width="${r2(nR * 2)}" height="${r2(tB + (fT - tB) * 0.5 - cTop - cH + 2)}" fill="url(#${P}-pl)"/>`
            + `<rect x="${r2(scx - cR * 0.9)}" y="${r2(cTop + cH - 0.5)}" width="${r2(cR * 1.8)}" height="${r2(H * 0.012)}" rx="1" fill="${mix(capC, '#000000', 0.08)}"/>`;
        let knurl = '';
        const n = 22;
        for (let i = 1; i < n; i++) {
            const a = Math.PI * (i / n);
            const x = scx - Math.cos(a) * cR;
            knurl += `<rect x="${r2(x - 0.45)}" y="${r2(cTop + 1)}" width=".9" height="${r2(cH - 2)}" fill="#000" opacity="${r2(0.08 + 0.14 * Math.abs(Math.cos(a)))}"/>`;
        }
        art += `<rect x="${r2(scx - cR)}" y="${r2(cTop)}" width="${r2(cR * 2)}" height="${r2(cH)}" rx="2" fill="${capC}"/>`
            + `<g clip-path="url(#${P}-ck)"><rect x="${r2(scx - cR)}" y="${r2(cTop)}" width="${r2(cR * 2)}" height="${r2(cH)}" fill="url(#${P}-cs)"/>${knurl}</g>`
            + `<ellipse cx="${r2(scx)}" cy="${r2(cTop + 0.4)}" rx="${r2(cR - 0.6)}" ry="${r2(cR * 0.2)}" fill="${mix(capC, '#ffffff', 0.18)}"/>`
            + `<ellipse cx="${r2(scx)}" cy="${r2(cTop + 0.4)}" rx="${r2(cR - 0.6)}" ry="${r2(cR * 0.2)}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".5"/>`;
        art += `<path d="${front}" fill="${base}"/><g clip-path="url(#${P}-cf)">`;
        // moulded label panel
        const px0 = W * 0.145;
        const px1 = W * 0.855;
        const py0 = fT + H * 0.1;
        const py1 = H - H * 0.13;
        art += `<rect x="${r2(px0)}" y="${r2(py0)}" width="${r2(px1 - px0)}" height="${r2(py1 - py0)}" rx="${r2(W * 0.03)}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="${r2(W * 0.007)}"/>`
            + `<rect x="${r2(px0 + 1)}" y="${r2(py0 + 1.2)}" width="${r2(px1 - px0 - 2)}" height="${r2(py1 - py0 - 2)}" rx="${r2(W * 0.03)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r2(W * 0.005)}"/>`;
        const lx = W * 0.19;
        const ly = fT + H * 0.135;
        const lw = W * 0.62;
        const lh = H - H * 0.165 - ly;
        if (!blank) {
            const hasLine = !!String(o.line || '').trim();
            const L = {
                x: lx, y: ly, w: lw, h: lh,
                brand: { cx: W / 2, cy: ly + lh * (hasLine ? 0.33 : 0.38), w: lw * 0.84, h: lh * 0.38, max: W * 0.14, fill: 0.55 },
                line: { y: ly + lh * 0.6, size: W * 0.029, w: lw * 0.8 },
                base: { y: ly + lh * 0.76, gap: H * 0.012, pin: W * 0.004 },
                vol: { y: ly + lh * 0.9, size: W * 0.036, text: j.volume }
            };
            defs += `<clipPath id="${P}-lc"><rect x="${r2(lx)}" y="${r2(ly)}" width="${r2(lw)}" height="${r2(lh)}" rx="${r2(W * 0.012)}"/></clipPath>`;
            art += `<g clip-path="url(#${P}-lc)">${labelArt(o, L)}`
                + `<rect x="${r2(lx)}" y="${r2(ly)}" width="${r2(lw)}" height="${r2(lh * 0.5)}" fill="url(#${P}-fv)" opacity=".5"/></g>`
                + `<rect x="${r2(lx)}" y="${r2(ly)}" width="${r2(lw)}" height="${r2(lh)}" rx="${r2(W * 0.012)}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".6"/>`;
        }
        // grip ribs at both sides and a base rib
        [W * 0.055, W * 0.085, W * 0.915, W * 0.945].forEach((x, i) => {
            const d = (i < 2 ? 1 : -1) * W * 0.006;
            art += `<path d="M${r2(x)} ${r2(fT + H * 0.06)} L${r2(x)} ${r2(H - H * 0.07)}" stroke="#000" stroke-opacity=".1" stroke-width="${r2(W * 0.009)}" stroke-linecap="round"/>`
                + `<path d="M${r2(x + d)} ${r2(fT + H * 0.06)} L${r2(x + d)} ${r2(H - H * 0.07)}" stroke="#fff" stroke-opacity=".55" stroke-width="${r2(W * 0.004)}" stroke-linecap="round"/>`;
        });
        art += `<path d="M${r2(W * 0.04)} ${r2(H * 0.955)} L${r2(W * 0.96)} ${r2(H * 0.955)}" stroke="#000" stroke-opacity=".08" stroke-width="${r2(W * 0.008)}"/>`
            + `<path d="M${r2(W * 0.04)} ${r2(H * 0.96)} L${r2(W * 0.96)} ${r2(H * 0.96)}" stroke="#fff" stroke-opacity=".45" stroke-width="${r2(W * 0.004)}"/>`
            + `<rect x="0" y="${r2(fT)}" width="${W}" height="${r2(H - fT)}" fill="url(#${P}-box)"/>`
            + `<rect x="0" y="${r2(fT)}" width="${W}" height="${r2(H - fT)}" fill="url(#${P}-fv)"/>`
            + `</g>`;
        if (RIM[env]) art += `<rect x="${r2(W - 3)}" y="${r2(fT + rT)}" width=".8" height="${r2(H - fT - rT - rB)}" fill="${RIM[env]}" opacity=".18"/>`;
        const lr = W * 0.012;
        const lab = { round: false, x0: lx, x1: lx + lw, y0: ly, y1: ly + lh, r: lr, clip: roundRect(lx - 0.9, ly - 0.9, lw + 1.8, lh + 1.8, lr + 0.9) };
        return { vb, defs, art, lab, shadow: groundShadow(P, W / 2, H, W / 2, H * 0.012 + 1, env), ground: H };
    }

    /* ---------------------------------------------------------------
       Public API
       --------------------------------------------------------------- */
    const TYPES = {
        aerosol: { name: 'Uzun aerosol kutu', volume: '500 ml', alt: '500 ml aerosol kutu' },
        klima: { name: 'Kısa aerosol kutu', volume: '150 ml', alt: '150 ml klima bombası kutusu' },
        trigger: { name: 'Tetikli sprey şişe', volume: '', alt: 'tetikli sprey şişe' },
        jerry5: { name: '5 L bidon', volume: '5 L', alt: '5 L bidon' },
        jerry23: { name: '23 L bidon', volume: '23 L', alt: '23 L bidon' }
    };

    function draw(type, o, P) {
        if (type === 'trigger') return drawTrigger(o, P);
        if (type === 'jerry5' || type === 'jerry23') return drawJerry(type, o, P);
        return drawCan(type, o, P);
    }

    // colours go straight into SVG attributes: only #rgb / #rrggbb get through
    const isColor = (v) => typeof v === 'string' && /^#(?:[0-9a-f]{3}){1,2}$/i.test(v);

    const PARTS = { shadow: true, art: true, cover: true };

    function svg(type, opts) {
        const o = Object.assign({}, opts || {});
        if (o.label && !isColor(o.label)) o.label = '#F4F4F2';
        ['cap', 'labelInk', 'bottle'].forEach((k) => { if (o[k] && !isColor(o[k])) delete o[k]; });
        if (!SHADE[o.finish]) o.finish = 'gloss';
        if (o.env !== 'dark' && o.env !== 'red') o.env = 'light';
        const part = PARTS[o.part] ? o.part : '';
        // the cover is the container as it stands before the label: bare, with its closures on
        if (part === 'cover') o.bare = true;
        const t = TYPES[type] ? type : 'aerosol';
        const P = uid();
        const d = draw(t, o, P);
        const [x, y, w, h] = d.vb;
        let reflect = '';
        if (o.reflect && !part) {
            const gy = d.ground;
            const depth = h * 0.42;
            d.defs += `<linearGradient id="${P}-rg" gradientUnits="userSpaceOnUse" x1="0" y1="${r2(gy)}" x2="0" y2="${r2(gy + depth)}"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
                + `<mask id="${P}-rm" maskUnits="userSpaceOnUse" x="${r2(x - w)}" y="${r2(gy)}" width="${r2(w * 3)}" height="${r2(depth)}"><rect x="${r2(x - w)}" y="${r2(gy)}" width="${r2(w * 3)}" height="${r2(depth)}" fill="url(#${P}-rg)"/></mask>`;
            reflect = `<g mask="url(#${P}-rm)"><use href="#${P}-art" transform="matrix(1 0 0 -1 0 ${r2(2 * gy)})"/></g>`;
        }
        let body = `${reflect}${d.shadow}<g id="${P}-art">${d.art}</g>`;
        if (part === 'shadow') body = d.shadow;
        else if (part === 'art') body = `<g id="${P}-art">${d.art}</g>`;
        else if (part === 'cover') {
            d.defs += `<clipPath id="${P}-lab"><path d="${d.lab.clip}"/></clipPath>`;
            body = `<g clip-path="url(#${P}-lab)">${d.art}</g>`;
        }
        const a11y = o.title && !part ? `role="img" aria-label="${esc(o.title)}"` : 'aria-hidden="true"';
        return `<svg class="wxp wxp--${t}${o.blank || !o.label ? ' is-blank' : ''}${part ? ` wxp--${part}` : ''}" viewBox="${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}" width="${r2(w)}" height="${r2(h)}"`
            + ` style="--vw:${r2(w)};--vh:${r2(h)};overflow:visible" preserveAspectRatio="xMidYMax meet" ${a11y} focusable="false" data-wxp-type="${t}">`
            + `<defs>${d.defs}</defs>${body}</svg>`;
    }

    // The label's place on a container, as fractions of its SVG box (0..1 from the left and from the top):
    // l/r/t/b its bounds, l0/r0 the bounds of the slightly larger cover, poly its outline (exact),
    // round: true when the label sits on a round body (cans, bottle), false on the flat jerrycan face.
    const BOXES = {};
    function labelBox(type) {
        const t = TYPES[type] ? type : 'aerosol';
        if (BOXES[t]) return BOXES[t];
        const d = draw(t, { label: '#E10600', env: 'light', finish: 'gloss' }, 'wxpq');
        const L = d.lab;
        const [vx, vy, vw, vh] = d.vb;
        const pts = [];
        if (L.top) {
            const n = 18;
            for (let k = 0; k <= n; k++) { const px = L.x0 + ((L.x1 - L.x0) * k) / n; pts.push([px, L.top(px)]); }
            for (let k = n; k >= 0; k--) { const px = L.x0 + ((L.x1 - L.x0) * k) / n; pts.push([px, L.bottom(px)]); }
        } else {
            // rounded rectangle, every corner as a short arc
            const r = L.r || 0;
            const corner = (cx0, cy0, a0) => { for (let k = 0; k <= 4; k++) { const a = a0 + (Math.PI / 2) * (k / 4); pts.push([cx0 + r * Math.cos(a), cy0 + r * Math.sin(a)]); } };
            corner(L.x1 - r, L.y0 + r, -Math.PI / 2);
            corner(L.x1 - r, L.y1 - r, 0);
            corner(L.x0 + r, L.y1 - r, Math.PI / 2);
            corner(L.x0 + r, L.y0 + r, Math.PI);
        }
        const fx = (v) => Math.round(((v - vx) / vw) * 1e4) / 1e4;
        const fy = (v) => Math.round(((v - vy) / vh) * 1e4) / 1e4;
        const grow = L.top ? 1 : 0.9;
        BOXES[t] = {
            round: !!L.round,
            l: fx(L.x0), r: fx(L.x1), t: fy(L.y0), b: fy(L.y1),
            l0: fx(L.x0 - grow), r0: fx(L.x1 + grow),
            floor: fy(d.ground),
            aspect: vw / vh,
            poly: pts.map(([px, py]) => [fx(px), fy(py)])
        };
        return BOXES[t];
    }

    // Measured fit: the widest width setting that fills the box, then the size that never runs past it
    function fitGroup(g) {
        const texts = Array.from(g.querySelectorAll('text'));
        if (!texts.length) return;
        const d = g.dataset;
        const max = +d.max;
        const W = +d.w;
        const H = +d.h;
        const fill = +d.fill || 0;
        const sts = String(d.sts || '100').split(',').map(Number);
        const n = texts.length;
        const room = H / blockH(n, 1);
        texts.forEach((t) => t.setAttribute('font-size', max));
        let pick = null;
        try {
            for (const st of sts) {
                if (sts.length > 1) g.style.fontStretch = `${st}%`;
                let wide = 0;
                texts.forEach((t) => { wide = Math.max(wide, t.getComputedTextLength()); });
                if (!wide) return; // not rendered (hidden): keep the estimate
                pick = { st, size: Math.min(max, (max * W) / wide, room) * 0.985 };
                if (pick.size >= fill * max) break;
            }
        } catch (err) { return; }
        if (sts.length > 1) g.style.fontStretch = `${pick.st}%`;
        let y = +d.cy - blockH(n, pick.size) / 2 + CAP * pick.size;
        texts.forEach((t) => {
            t.setAttribute('font-size', r2(pick.size));
            t.setAttribute('y', r2(y));
            y += LH * pick.size;
        });
    }
    function fit(root) {
        (root || document).querySelectorAll('.wxp-fit').forEach(fitGroup);
    }

    function render(el, type, opts) {
        if (!el) return null;
        el.innerHTML = svg(type, opts);
        fit(el);
        return el.firstElementChild;
    }

    function alt(type, brand) {
        const t = TYPES[type] || TYPES.aerosol;
        const b = String(brand || '').trim();
        return b ? `${b} etiketli ${t.alt} önizlemesi` : `Etiketsiz ${t.alt} önizlemesi`;
    }

    // re-measure once the web font has arrived (a first fit may have used a fallback font)
    if (typeof document !== 'undefined' && document.fonts) {
        const again = () => fit(document);
        if (document.fonts.ready) document.fonts.ready.then(again);
        if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', again);
    }

    /* ---------------------------------------------------------------
       Homepage band (.wx-mk): the name typed into "Markanızın adı" is
       printed on the blank containers at once; the form opens the
       label studio with that name (markani-olustur.html?marka=…#studyo).
       Without JS the GET form still lands there.
       --------------------------------------------------------------- */
    const BAND_SET = [
        ['jerry5', { cap: '#F4F4F2' }],
        ['aerosol', { cap: '#F4F4F2', finish: 'metal' }],
        ['klima', { cap: '#F4F4F2' }]
    ];
    function initBand(root) {
        const stage = root.querySelector('[data-wx-mk-stage]');
        const form = root.querySelector('[data-wx-mk-form]');
        const input = form && form.querySelector('input[name="marka"]');
        if (!stage || !form || !input || stage.hasAttribute('data-wx-mk-ready')) return;
        stage.setAttribute('data-wx-mk-ready', '');
        let raf = 0;
        let shown = null;
        const draw = () => {
            raf = 0;
            const brand = input.value.trim();
            if (brand === shown) return;
            shown = brand;
            stage.innerHTML = BAND_SET.map(([t, o]) => `<span class="wx-mk__item wx-mk__item--${t}">`
                + svg(t, Object.assign({ env: 'dark' }, brand ? { brand, label: '#141416' } : { blank: true }, o)) + '</span>').join('');
            fit(stage);
            stage.setAttribute('aria-label', brand ? `${brand} etiketli ambalaj önizlemesi` : 'Etiketsiz ambalaj önizlemesi');
        };
        input.addEventListener('input', () => { if (!raf) raf = requestAnimationFrame(draw); });
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = input.value.trim().slice(0, 24);
            const base = (form.getAttribute('action') || 'markani-olustur.html').split('#')[0].split('?')[0];
            // a link click, so the page-change transition of wellax-motion.js plays as for any other link
            const a = document.createElement('a');
            a.href = `${base}${name ? `?marka=${encodeURIComponent(name)}` : ''}#studyo`;
            a.hidden = true;
            document.body.appendChild(a);
            a.click();
            a.remove();
        });
        draw();
    }
    function initBands() {
        document.querySelectorAll('.wx-mk').forEach(initBand);
    }
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBands);
        else initBands();
    }

    global.wxPack = { svg, render, fit, alt, labelBox, ink: inkOn, contrast, caps, types: TYPES, initBands };
})(window);
