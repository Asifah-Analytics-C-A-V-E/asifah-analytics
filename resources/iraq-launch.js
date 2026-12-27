// iraq-launch.js, v1.0.0 (Dec 27 2026)
// An attack from Iraq on another country: what is reported, what it means, and what to watch.
// One script for the Iraq, Iran and Kuwait pages: <div data-iraq-launch="iraq|iran|kuwait" hidden></div>
// The text comes from iraq_launch.py on the Middle East server. With no such attack in the last
// seven days on two outlets, the card stays hidden. Nothing is typed here.
(function () {
    const API = 'https://asifah-backend.onrender.com/api/rhetoric/iraq/launch';
    const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
    function source(item) {
        const text = `“${item.title || ''}” (${item.outlet || ''})`;
        if (!/^https:\/\//.test(item.url || '')) return document.createTextNode(text);
        const a = el('a', text, 'color:inherit;text-decoration:underline;');
        a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        return a;
    }
    function para(label, text) {
        const p = el('p', '', 'margin:0 0 10px;line-height:1.6;');
        p.append(el('strong', label + ': '), document.createTextNode(text));
        return p;
    }
    function draw(box, story) {
        const part = story[box.dataset.iraqLaunch];
        if (!part || !part.headline) { box.hidden = true; return; }
        const out = [];
        out.push(el('div', '🚀 ATTACK FROM IRAQ: WHAT IT MEANS', ''));
        out[0].className = 'section-title';
        out.push(el('p', part.headline, 'margin:0 0 10px;line-height:1.6;font-weight:700;'));
        const rep = para('Reported', part.reported || '');
        if (story.item) rep.append(document.createTextNode(' Newest report: '), source(story.item), document.createTextNode('.'));
        out.push(rep);
        if ((part.means || []).length) {
            out.push(el('p', 'What it means (our analysis)', 'margin:14px 0 6px;font-weight:700;'));
            part.means.forEach(m => out.push(para(m.who, m.text)));
        }
        if ((part.watch || []).length) {
            out.push(el('p', 'What to watch', 'margin:14px 0 6px;font-weight:700;'));
            const ul = el('ul', '', 'margin:0 0 10px;padding-left:20px;line-height:1.6;');
            part.watch.forEach(w => ul.append(el('li', w)));
            out.push(ul);
        }
        if (part.level) out.push(el('p', part.level, 'margin:0;line-height:1.6;opacity:0.85;'));
        box.replaceChildren(...out);
        box.hidden = false;
    }
    window.drawIraqLaunch = story => document.querySelectorAll('[data-iraq-launch]').forEach(b => draw(b, story || {}));
    function load() {
        if (!document.querySelector('[data-iraq-launch]')) return;
        fetch(API).then(r => r.ok ? r.json() : null).then(window.drawIraqLaunch).catch(() => {});
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
