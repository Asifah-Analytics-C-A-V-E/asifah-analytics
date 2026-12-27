// us-iran-state.js, v1.0.0 (Dec 27 2026)
// Does a US-Iran ceasefire hold? One live answer for every page.
//   <span data-us-iran="headline">fallback text</span>   the answer in one sentence
//   <span data-us-iran="text">fallback text</span>       the facts, with the newest report
//   <span data-us-iran="source"></span>                  a link to the newest report
// The answer comes from us_iran_state.py on the Middle East server, which reads it from the news.
// The text inside each tag is a dated fallback. It stays when the server does not answer.
(function () {
    const API = 'https://asifah-backend.onrender.com/api/rhetoric/iran/us-state';
    function draw(state) {
        if (!state || !state.headline || state.state === 'unread') return;
        document.querySelectorAll('[data-us-iran]').forEach(box => {
            const part = box.dataset.usIran;
            if (part !== 'source') { if (state[part]) box.textContent = state[part]; return; }
            const item = state.newest || {};
            if (!/^https:\/\//.test(item.url || '')) return;
            const a = document.createElement('a');
            a.textContent = 'Newest report: ' + (item.outlet || 'source');
            a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
            a.style.cssText = 'color:inherit;text-decoration:underline;';
            box.replaceChildren(a);
        });
    }
    window.drawUsIranState = draw;
    function load() {
        if (!document.querySelector('[data-us-iran]')) return;
        fetch(API).then(r => r.ok ? r.json() : null).then(draw).catch(() => {});
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
