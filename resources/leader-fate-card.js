// leader-fate-card.js, v1.0.0 (Jan 2 2027)
// Nobody knows if Iran's supreme leader is alive: both versions, what each side gains, what could follow, what would settle it.
// One script for two pages: <div class="section-card" data-leader-fate="iran|lebanon" hidden></div>
// The text comes from leader_fate_story.py on the Middle East server. With no story there, the card stays hidden. Nothing is typed here.
(function () {
    const API = 'https://asifah-backend.onrender.com/api/rhetoric/iran/leader-fate';
    const P = 'margin:0 0 10px;line-height:1.6;';
    const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
    const words = text => document.createTextNode(text);
    function source(item) {
        const text = `“${item.title || ''}” (${item.outlet || ''})`;
        if (!/^https:\/\//.test(item.url || '')) return words(text);
        const a = el('a', text, 'color:inherit;text-decoration:underline;');
        a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        return a;
    }
    function para(label, ...rest) {
        const p = el('p', '', P);
        p.append(el('strong', label + ' '), ...rest);
        return p;
    }
    function fold(title, nodes) {
        const d = el('details', '', 'margin:0 0 10px;border-top:1px solid var(--card-border);padding-top:10px;');
        d.append(el('summary', title, 'cursor:pointer;font-weight:700;line-height:1.5;margin-bottom:8px;'), ...nodes);
        return d;
    }
    function title(text) { const t = el('div', text); t.className = 'section-title'; return t; }
    const lead = text => el('p', text, P + 'font-size:1.1rem;font-weight:700;');
    const note = text => el('p', text, 'margin:12px 0 0;line-height:1.5;font-size:0.85rem;opacity:0.85;');

    const dated = s => s.dated ? [note(s.dated)] : [];

    function iran(s) {
        const out = [title('Fate of the supreme leader'), lead(s.headline), el('p', s.answer, P)];
        if (s.shown) out.push(para('Newest sign of life:', source(s.shown), words('. Look for a clear date in it.')));
        (s.versions || []).forEach(v => {
            const p = para(v.who + '.');
            if (v.item) p.append(source(v.item), words('. '));
            if (v.more) p.append(words(v.more + ' '));
            p.append(el('em', 'What this side gains: '), words(v.gains));
            out.push(p);
        });
        const tops = s.tops || {}, list = rows => (rows || []).map(x => para(x.what + ':', words(x.text)));
        out.push(fold(tops.if_dead || 'If he is dead', list(s.if_dead)), fold(tops.if_alive || 'If he is alive', list(s.if_alive)));
        const ul = el('ul', '', 'margin:0 0 10px;padding-left:20px;line-height:1.6;');
        (s.settles || []).forEach(x => ul.append(el('li', x, 'margin-bottom:6px;')));
        out.push(fold(tops.settles || 'What would settle it', [ul]), ...dated(s), note(s.note));
        return out;
    }
    function lebanon(s) {
        const now = para('Now:', words(s.now + ' '));
        if (s.item) now.append(words('Newest report: '), source(s.item), words('.'));
        const out = [title('Iran’s leader and Hizballah'), lead(s.headline), el('p', s.text, P), now];
        if (s.also) out.push(para('Its own reason to fire:', words(s.also)));
        if (s.holds) out.push(para('Calls to stay out:', words(s.holds)));
        out.push(...dated(s), note(s.note));
        return out;
    }
    window.drawLeaderFate = function (story) {
        document.querySelectorAll('[data-leader-fate]').forEach(box => {
            const part = (story || {})[box.dataset.leaderFate];
            if (!part || !part.headline) { box.hidden = true; return; }
            box.replaceChildren(...(box.dataset.leaderFate === 'iran' ? iran : lebanon)(part));
            box.hidden = false;
        });
    };
    function load() {
        if (!document.querySelector('[data-leader-fate]')) return;
        fetch(API).then(r => r.ok ? r.json() : null).then(window.drawLeaderFate).catch(() => {});
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
