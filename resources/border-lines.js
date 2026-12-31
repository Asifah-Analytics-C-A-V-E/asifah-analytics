// border-lines.js, v1.0.0 (Dec 31 2026)
// The five lines for the borders of Sudan, South Sudan, Ethiopia and Egypt, one box per page:
//   <div data-border-lines="sudan|egypt|ethiopia|south_sudan|all" hidden></div>
//   data-view="short": level, reason and newest report only (stability pages and the Africa page).
// The text and the levels come from border_lines.py on the Africa server. Until its first scan ends, or if
// it does not answer, the box stays hidden. No country's own level uses these lines.
(function () {
    const API = 'https://asifah-africa-backend.onrender.com/api/border-lines';
    const COLOR = { 1: '#1d4ed8', 2: '#92400e', 3: '#c2410c', 4: '#b91c1c', 5: '#6d28d9' };
    const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
    const day = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
    function source(item) {
        const text = `“${item.title || ''}”${item.outlet ? ` (${item.outlet})` : ''}`;
        if (!/^https:\/\//.test(item.url || '')) return document.createTextNode(text);
        const a = el('a', text, 'color:inherit;text-decoration:underline;overflow-wrap:anywhere;');
        a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        return a;
    }
    function row(line, short) {
        const box = el('div', '', 'padding:12px 0;border-top:1px solid var(--card-border,#64748b);');
        const head = el('div', '', 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px;');
        head.append(el('span', 'L' + line.level, `background:${COLOR[line.level] || '#475569'};color:#fff;font-weight:800;font-size:0.8rem;padding:2px 9px;border-radius:4px;`), el('strong', line.name, 'font-size:1rem;'));
        box.append(head, el('p', line.says || '', 'margin:0;line-height:1.55;'));
        const item = line.item || {};
        if (item.title) {
            const p = el('p', '', 'margin:6px 0 0;line-height:1.5;font-size:0.9rem;opacity:0.9;');
            const when = day(line.last), n = line.outlets || 0;
            p.append(document.createTextNode(line.kind === 'quiet' ? 'Last attack: ' : 'Report: '), source(item), document.createTextNode(`${when ? '. Newest: ' + when : ''}${n > 1 ? ', ' + n + ' outlets' : ''}.`));
            box.append(p);
        }
        if (short) return box;
        const m = line.means || {};
        const parts = [['Here', m.locally], ['The region', m.region], ['Africa', m.continent], ['The world', m.world]].filter(x => x[1]);
        if (parts.length) {
            const d = el('details', '', 'margin-top:8px;line-height:1.55;font-size:0.9rem;');
            d.append(el('summary', line.level >= 3 ? 'What this could set off (our analysis)' : 'What a fight here would set off (our analysis)', 'cursor:pointer;font-weight:700;'));
            parts.forEach(([k, v]) => { const p = el('p', '', 'margin:6px 0 0;'); p.append(el('strong', k + ': '), document.createTextNode(v)); d.append(p); });
            if (line.watch) d.append(el('p', line.watch, 'margin:6px 0 0;'));
            box.append(d);
        }
        return box;
    }
    function draw(box, data) {
        const who = box.dataset.borderLines, short = box.dataset.view === 'short';
        const mine = ((data && data.lines) || []).filter(l => who === 'all' || (l.countries || []).includes(who)).sort((a, b) => b.level - a.level);
        if (!mine.length) { box.hidden = true; return; }
        const hot = mine.filter(l => l.level >= 2), calm = mine.filter(l => l.level < 2);
        const top = mine[0].level;
        const has = kinds => mine.some(l => l.level === top && kinds.includes(l.kind));
        const lead = top >= 5 ? 'Two national armies are fighting on a border.' : top === 4 ? 'An attack across a border did harm this week.' :
            top === 3 && has(['attack', 'claim']) ? 'There was an attack across a border this week.' : top === 3 && has(['words']) ? 'There are threats across a border this week.' :
            top === 3 ? 'No new attack is reported, but the last one is less than 30 days old.' : top === 2 ? 'There are disputes on these borders, and no attack.' : 'These borders are quiet now.';
        const out = [el('div', '🛂 ' + (who === 'all' ? 'BORDERS AROUND SUDAN' : 'BORDER WATCH'), 'font-weight:800;letter-spacing:1.5px;font-size:0.95rem;margin-bottom:6px;'), el('p', lead, 'margin:0 0 10px;line-height:1.55;font-weight:700;')];
        (short ? hot : mine).forEach(l => out.push(row(l, short)));
        if (short && calm.length) out.push(el('p', `Quiet now: ${calm.map(l => l.name).join('; ')}.`, 'margin:0;padding:10px 0;border-top:1px solid var(--card-border,#64748b);font-size:0.9rem;opacity:0.85;'));
        if (!short && data.question) out.push(el('p', data.question, 'margin:0;padding:12px 0 0;border-top:1px solid var(--card-border,#64748b);font-style:italic;line-height:1.55;'));
        if (data.rule) out.push(el('p', data.rule + (data.checked && day(data.checked) ? ` Checked ${day(data.checked)}.` : ''), 'margin:10px 0 0;font-size:0.8rem;line-height:1.5;opacity:0.75;'));
        box.style.cssText += ';background:var(--container-bg,transparent);border:1px solid var(--card-border,#64748b);border-radius:12px;padding:18px 20px;margin:0 0 20px;color:var(--text-primary,inherit);font-size:0.95rem;text-align:left;';
        box.replaceChildren(...out);
        box.hidden = false;
    }
    window.drawBorderLines = data => document.querySelectorAll('[data-border-lines]').forEach(b => draw(b, data || {}));
    function load() {
        if (!document.querySelector('[data-border-lines]')) return;
        fetch(API).then(r => r.ok ? r.json() : null).then(window.drawBorderLines).catch(() => {});
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
