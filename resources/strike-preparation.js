/* strike-preparation.js v1.0.0 -- 28 December 2026
   The "strike preparation" banner, for any rhetoric page whose tracker sends `strike_preparation`
   (strike_signs.py). It has the look of the coercion banners on the Iran page.

   It shows only when the tracker sends it: two or more kinds of sign, each confirmed in the same week.
   It hides itself when the tracker sends nothing, and when `until` has passed, also on a page that
   stays open. It changes no level.

   Use: <script src="resources/strike-preparation.js"></script>
        AsifahStrikePreparation.render(data, 'theatreBanner');   // goes in after the element with this id */
(function () {
    'use strict';
    var CSS = '.sp-card{border-radius:12px;padding:22px;margin-bottom:18px;border:2px solid rgba(245,158,11,.55);background:linear-gradient(135deg,rgba(245,158,11,.10) 0%,rgba(220,38,38,.05) 100%);color:var(--text-primary)}' +
        '.sp-head{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px}' +
        '.sp-titles{flex:1;min-width:200px}' +
        ".sp-eyebrow{font-size:.65rem;letter-spacing:2px;text-transform:uppercase;color:var(--text-secondary);font-family:'Courier New',monospace}" +
        ".sp-title{font-size:1.1rem;font-weight:800;margin-top:2px;font-family:'Times New Roman',serif}" +
        '.sp-stat{text-align:center;padding:6px 12px;border-radius:6px;background:rgba(245,158,11,.10);border:1px solid rgba(245,158,11,.30)}' +
        ".sp-stat span{display:block;font-size:.6rem;letter-spacing:1.5px;text-transform:uppercase;color:var(--text-secondary);font-family:'Courier New',monospace}" +
        '.sp-stat b{font-size:1.2rem}' +
        ".sp-text{font-size:.95rem;line-height:1.6;padding:12px 16px;margin:0 0 12px;background:rgba(245,158,11,.08);border-left:3px solid #f59e0b;border-radius:0 6px 6px 0;font-family:'Times New Roman',serif}" +
        '.sp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:12px}' +
        '.sp-sign{padding:10px 12px;border-radius:8px;background:var(--article-bg);border:1px solid rgba(245,158,11,.30);font-size:.82rem;line-height:1.5}' +
        '.sp-sign strong{display:block;margin-bottom:3px}.sp-sign a{color:inherit;text-decoration:underline;overflow-wrap:anywhere}' +
        '.sp-sign .sp-src{display:block;margin-top:6px;color:var(--text-secondary)}' +
        '.sp-note{font-size:.78rem;line-height:1.5;color:var(--text-secondary);margin:0}';
    var timer = null;

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }

    function hide() {
        clearTimeout(timer);
        var old = document.getElementById('strikePreparation');
        if (old) old.remove();
    }

    function sign(s) {
        var box = el('div', 'sp-sign'), h = s.headline || {};
        box.appendChild(el('strong', '', s.label));
        box.appendChild(document.createTextNode(s.say || ''));
        if (h.title) {
            var src = el('span', 'sp-src'), link = /^https?:\/\//i.test(h.url || '') ? el('a', '', h.title) : el('span', '', h.title);
            if (link.tagName === 'A') { link.href = h.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
            src.appendChild(link);
            if (h.outlet) src.appendChild(document.createTextNode(' (' + h.outlet + ')'));
            box.appendChild(src);
        }
        return box;
    }

    function render(data, afterId) {
        hide();
        var b = data && data.strike_preparation, place = document.getElementById(afterId);
        if (!b || !b.on || !place) return false;
        var left = Date.parse(b.until) - Date.now();
        if (!(left > 0)) return false;                       // also when the date does not read
        if (!document.getElementById('strikePreparationCss')) {
            var st = el('style', '', CSS);
            st.id = 'strikePreparationCss';
            document.head.appendChild(st);
        }
        var card = el('section', 'sp-card'), head = el('div', 'sp-head'), titles = el('div', 'sp-titles'), stat = el('div', 'sp-stat'), grid = el('div', 'sp-grid');
        card.id = 'strikePreparation';
        card.setAttribute('aria-label', b.title);
        titles.appendChild(el('div', 'sp-eyebrow', 'Strike preparation'));
        titles.appendChild(el('div', 'sp-title', b.title));
        stat.appendChild(el('span', '', 'Signs'));
        stat.appendChild(el('b', '', String(b.count)));
        head.appendChild(titles);
        head.appendChild(stat);
        (b.signs || []).forEach(function (s) { grid.appendChild(sign(s)); });
        card.appendChild(head);
        card.appendChild(el('p', 'sp-text', b.text));
        card.appendChild(grid);
        card.appendChild(el('p', 'sp-note', b.note));
        place.parentNode.insertBefore(card, place.nextSibling);
        timer = setTimeout(hide, Math.min(left, 2147483647));
        return true;
    }

    window.AsifahStrikePreparation = { render: render, hide: hide };
})();
