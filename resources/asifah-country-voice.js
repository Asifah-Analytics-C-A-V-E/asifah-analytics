/*
 * asifah-country-voice.js -- Asifah Analytics -- country rhetoric pages
 * ============================================================================
 * THE PLAIN-LANGUAGE READ AT THE TOP OF A COUNTRY PAGE (6 Dec 2026).
 *
 * Fetches this country's write-up from the ME backend
 * (/api/country-voice?country=...) and shows it at the top of the So What
 * card, in the pyramid order:
 *     1. headline (the governing thought) + two-sentence So What
 *     2. the unasked question
 *     3. "The fuller read" -- the supports and what to watch (one click down)
 * The tracker's own deterministic prose stays underneath, unchanged.
 *
 * Usage (one line before </body>):
 *     <script src="resources/asifah-country-voice.js" data-country="mali" defer></script>
 * It fills <div id="countryVoice"></div> if the page has one; otherwise it
 * inserts itself just above #execBody.
 *
 * ABSENCE-HONEST: no write-up (not yet written, backend down, script blocked)
 * -> the page renders exactly as it did before. Reading never calls Claude.
 *
 * COPYRIGHT (c) 2025-2026 Asifah Analytics. All rights reserved.
 */
(function () {
    'use strict';
    var ME_BACKEND = 'https://asifah-backend.onrender.com';
    var me = document.currentScript;
    var COUNTRY = (me && me.getAttribute('data-country')) || '';
    if (!/^[a-z_]{2,32}$/.test(COUNTRY)) return;

    var CSS = [
        '.cv-plain{margin:0 0 14px 0;padding:0 0 12px 0;border-bottom:1px solid var(--card-border);min-width:0}',
        '.cv-headline{font-family:"Times New Roman",Times,serif;font-size:1.25rem;line-height:1.35;font-weight:700;',
        'color:var(--text-primary);margin-bottom:8px;overflow-wrap:anywhere}',
        '.cv-sowhat{font-family:"Times New Roman",Times,serif;font-size:1rem;line-height:1.65;color:var(--text-primary);overflow-wrap:anywhere}',
        '.cv-q{margin-top:10px;padding:8px 12px;border-left:3px solid var(--cyber-cyan,#38bdf8);font-family:"Times New Roman",Times,serif;',
        'font-size:0.95rem;line-height:1.55;color:var(--text-primary);background:rgba(56,189,248,0.06);border-radius:0 6px 6px 0}',
        '.cv-q b{font-family:"Courier New",monospace;font-size:0.62rem;letter-spacing:1.5px;text-transform:uppercase;',
        'color:var(--cyber-cyan,#38bdf8);display:block;margin-bottom:3px}',
        '.cv-more{margin-top:10px}',
        '.cv-more>summary{cursor:pointer;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;',
        'color:var(--cyber-cyan,#38bdf8);padding:6px 0;list-style:none;user-select:none}',
        '.cv-more>summary::-webkit-details-marker{display:none}',
        '.cv-more>summary::before{content:"\\25B8  "}.cv-more[open]>summary::before{content:"\\25BE  "}',
        '.cv-read{font-family:"Times New Roman",Times,serif;font-size:0.95rem;line-height:1.7;color:var(--text-primary);margin:6px 0 8px 0}',
        '.cv-watch-title{font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--text-muted);margin-top:6px}',
        '.cv-watch{margin:4px 0 0 18px;padding:0}.cv-watch li{font-family:"Times New Roman",Times,serif;font-size:0.9rem;line-height:1.55;color:var(--text-primary)}',
        '.cv-label{margin-top:10px;font-size:11px;letter-spacing:0.5px;color:var(--text-muted);font-style:italic}',
        '@media (max-width:768px){.cv-headline{font-size:1.12rem}}'
    ].join('');

    function esc(t) {
        return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function when(iso) {
        var dt = new Date(iso);
        if (!iso || isNaN(dt)) return '';
        return ' · written ' + dt.toLocaleString('en-US',
            {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true});
    }

    function apply(rec) {
        var v = rec && rec.view;
        if (!v || !v.headline || document.getElementById('cvPlain')) return;
        var host = document.getElementById('countryVoice');
        var anchor = document.getElementById('execBody');
        if (!host && !anchor) return;

        var style = document.createElement('style');
        style.textContent = CSS;
        document.head.appendChild(style);

        var watch = (v.watch || []).filter(Boolean);
        var box = document.createElement('div');
        box.className = 'cv-plain';
        box.id = 'cvPlain';
        box.innerHTML =
            '<div class="cv-headline">' + esc(v.headline) + '</div>' +
            '<div class="cv-sowhat">' + esc(v.so_what) + '</div>' +
            (v.unasked_question ? '<div class="cv-q"><b>The unasked question</b>' + esc(v.unasked_question) + '</div>' : '') +
            '<details class="cv-more"><summary>The fuller read</summary>' +
                '<div class="cv-read">' + esc(v.read) + '</div>' +
                (watch.length ? '<div class="cv-watch-title">What to watch</div><ul class="cv-watch">' +
                    watch.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '') +
            '</details>' +
            '<div class="cv-label">' + esc(rec.label || 'Plain-language read, AI-drafted from Asifah signals') +
                esc(when(rec.generated_at)) + '. The tracker’s own read follows.</div>';
        if (host) { host.innerHTML = ''; host.appendChild(box); }
        else anchor.parentNode.insertBefore(box, anchor);
    }

    function go() {
        try {
            fetch(ME_BACKEND + '/api/country-voice?country=' + encodeURIComponent(COUNTRY), {cache: 'no-store'})
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (rec) { if (rec && rec.available) apply(rec); })
                .catch(function () { /* absence-honest: the page stays as it was */ });
        } catch (e) { /* never break the page */ }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
})();
