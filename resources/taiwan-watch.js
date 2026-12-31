/* taiwan-watch.js v1.0.0 -- 31 December 2026
   The "Taiwan watch" card: three lines, seven signs of an attack, and what open news cannot show.
   The Asia backend sends `taiwan_watch` with the Taiwan and the China rhetoric data (taiwan_watch.py).

   The card stays away when the backend sends nothing, or when the reading is older than 48 hours.
   It changes no level.

   Use: <script src="resources/taiwan-watch.js"></script>
        AsifahTaiwanWatch.render(data, 'soWhatCard');                     // the full card, after this element
        AsifahTaiwanWatch.render(data, 'soWhatCard', { short: true });    // the lines only, with a link to the signs */
(function () {
    'use strict';
    var MAX_AGE = 48 * 3600 * 1000, CSS =
        '.tw-card{background:var(--container-bg);border:1px solid var(--card-border);border-left:4px solid var(--accent);border-radius:12px;padding:20px 22px;margin-bottom:18px;color:var(--text-primary);box-shadow:var(--card-glow)}' +
        ".tw-eyebrow{font-size:.7rem;letter-spacing:2px;text-transform:uppercase;color:var(--text-secondary);font-family:'Courier New',monospace}" +
        ".tw-card h3{font-size:1.15rem;font-weight:800;line-height:1.35;margin:4px 0 10px;font-family:'Times New Roman',serif}" +
        ".tw-card h4{font-size:.95rem;font-weight:800;margin:18px 0 4px;font-family:'Times New Roman',serif}" +
        '.tw-card p{font-size:.9rem;line-height:1.55;margin:0 0 8px}' +
        '.tw-row{padding:12px 0;border-top:1px solid var(--card-border)}' +
        '.tw-row p:last-child,.tw-row ul:last-child{margin-bottom:0}' +
        '.tw-top{display:flex;gap:8px 12px;align-items:baseline;justify-content:space-between;flex-wrap:wrap;margin-bottom:4px}' +
        '.tw-top strong{font-size:.95rem;flex:1 1 220px}' +
        '.tw-pill{font-size:.75rem;font-weight:700;padding:2px 10px;border-radius:999px;border:1px solid var(--card-border);white-space:nowrap;color:var(--text-primary);background:var(--article-bg)}' +
        '.tw-pill.hot{background:#b91c1c;border-color:#b91c1c;color:#fff}.tw-pill.warm{background:#fbbf24;border-color:#d97706;color:#1c1300}.tw-pill.good{background:#15803d;border-color:#15803d;color:#fff}' +
        '.tw-card ul{margin:0 0 8px;padding-left:18px}.tw-card li{font-size:.85rem;line-height:1.5;margin-bottom:3px}' +
        '.tw-card a{color:inherit;text-decoration:underline;overflow-wrap:anywhere}' +
        '.tw-soft{color:var(--text-secondary)}.tw-card .tw-soft{font-size:.82rem}';
    var LINE = { lit: 'hot', part: 'warm', good: 'good' };
    var SIGN = { seen: ['hot', 'Seen'], one: ['warm', 'One outlet'], drill: ['warm', 'Drill'], none: ['', 'Not seen'], unread: ['', 'No reading'] };
    var timer = null;

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined && text !== null) e.textContent = text;
        return e;
    }

    function hide() {
        clearTimeout(timer);
        var old = document.getElementById('taiwanWatch');
        if (old) old.remove();
    }

    function headlines(rows) {
        var list = el('ul');
        (rows || []).slice(0, 3).forEach(function (h) {
            if (!h || !h.title) return;
            var li = el('li'), link = /^https?:\/\//i.test(h.url || '');
            var t = el(link ? 'a' : 'span', '', h.title);
            if (link) { t.href = h.url; t.target = '_blank'; t.rel = 'noopener noreferrer'; }
            li.appendChild(t);
            if (h.outlet) li.appendChild(document.createTextNode(' (' + h.outlet + ')'));
            list.appendChild(li);
        });
        return list.children.length ? list : null;
    }

    function top(name, tone, label) {
        var t = el('div', 'tw-top');
        t.appendChild(el('strong', '', name));
        t.appendChild(el('span', 'tw-pill' + (tone ? ' ' + tone : ''), label));
        return t;
    }

    function add(box, node) { if (node) box.appendChild(node); }

    function line(x) {
        var row = el('div', 'tw-row');
        row.appendChild(top(x.name, LINE[x.state], x.label));
        row.appendChild(el('p', '', x.say));
        add(row, headlines(x.headlines));
        if (x.region || x.world) row.appendChild(el('p', 'tw-soft', 'What it would mean: ' + [x.region, x.world].filter(Boolean).join(' ')));
        return row;
    }

    function sign(x) {
        var row = el('div', 'tw-row'), s = SIGN[x.state] || SIGN.unread;
        row.appendChild(top(x.label, s[0], s[1]));
        var lead = x.lead && x.lead !== 'Not known' ? 'Warning time: ' + x.lead.charAt(0).toLowerCase() + x.lead.slice(1) + '. ' : '';
        // "Not reported this week." says no more than the pill
        var say = x.say === 'Not reported this week.' ? '' : x.say || '';
        if (lead || say) row.appendChild(el('p', 'tw-soft', lead + say));
        add(row, headlines(x.headlines));
        return row;
    }

    function render(data, afterId, opts) {
        hide();
        var w = data && data.taiwan_watch, place = document.getElementById(afterId);
        if (!w || !place || !Array.isArray(w.lines) || !w.lines.length) return false;
        var left = Date.parse(w.as_of) + MAX_AGE - Date.now();
        if (!(left > 0)) return false;                       // also when the date does not read
        if (!document.getElementById('taiwanWatchCss')) {
            var st = el('style', '', CSS);
            st.id = 'taiwanWatchCss';
            document.head.appendChild(st);
        }
        var card = el('section', 'tw-card'), signs = Array.isArray(w.signs) ? w.signs : [];
        card.id = 'taiwanWatch';
        card.setAttribute('aria-label', 'Taiwan watch');
        card.appendChild(el('div', 'tw-eyebrow', 'Taiwan watch: is China preparing to attack?'));
        card.appendChild(el('h3', '', w.top));
        if (opts && opts.short) {
            w.lines.forEach(function (x) { card.appendChild(line(x)); });
            var p = el('p'), a = el('a', '', 'See the list of attack signs on the Taiwan page');
            a.href = 'rhetoric-taiwan.html#taiwanWatch';
            p.appendChild(a);
            card.appendChild(p);
        } else {
            if (w.warning) card.appendChild(el('p', '', w.warning));
            w.lines.forEach(function (x) { card.appendChild(line(x)); });
            if (signs.length) {
                card.appendChild(el('h4', '', 'Signs that an attack is near'));
                var order = { seen: 0, one: 1, drill: 1 };
                signs.map(function (x, i) { return [x.state in order ? order[x.state] : 2, i, x]; })
                    .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; })
                    .forEach(function (r) { card.appendChild(sign(r[2])); });
            }
            if (Array.isArray(w.cannot_see) && w.cannot_see.length) {
                card.appendChild(el('h4', '', 'What open news cannot show'));
                var ul = el('ul');
                w.cannot_see.forEach(function (t) { ul.appendChild(el('li', '', t)); });
                card.appendChild(ul);
            }
        }
        var when = new Date(w.as_of).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
        card.appendChild(el('p', 'tw-soft', [w.note, w.sources, 'Last read: ' + when + '.'].filter(Boolean).join(' ')));
        place.parentNode.insertBefore(card, place.nextSibling);
        if (location.hash === '#taiwanWatch' && !render.scrolled) { render.scrolled = true; card.scrollIntoView(); }
        timer = setTimeout(hide, Math.min(left, 2147483647));
        return true;
    }

    window.AsifahTaiwanWatch = { render: render, hide: hide };
})();
