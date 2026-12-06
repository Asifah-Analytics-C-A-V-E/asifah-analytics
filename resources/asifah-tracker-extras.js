/*
 * asifah-tracker-extras.js -- Asifah Analytics -- retrofitted country rhetoric pages
 * ============================================================================
 * THE NEW-PLUMBING CARDS FOR OLDER PAGES (6 Dec 2026; v1.1 adds data-card-class, data-title-class, data-skip;
 * v1.2 (6 Dec 2026, WHA) reads the payload's ripple_labels -- 'The hemisphere' instead of 'The continent' -- and
 * shows the WHA evidence rules note in 'How this level was set').
 *
 * The coastal-frame pages (Côte d'Ivoire, Ghana, Mali, Burkina Faso) render
 * these natively. Older pages (Somalia, Sudan; Niger, CAR and the DRC next)
 * keep their own layouts and add one line to get them:
 *     <div id="trackerExtras"></div>            (where the cards should go)
 *     <script src="resources/asifah-tracker-extras.js"
 *             data-endpoint="https://asifah-africa-backend.onrender.com/api/rhetoric/somalia" defer></script>
 *
 * Three cards, each shown only when the tracker payload carries it:
 *     1. How this level was set  -- the L5 rule, and any vector held by the two-outlet rule
 *     2. Ripple chains           -- what each moving actor touches at four scales
 *     3. Voice of ...            -- state media / armed-group items, listed, never scored
 *
 * ABSENCE-HONEST: no payload, or a payload without these fields -> nothing is
 * added and the page stays exactly as it was.
 *
 * COPYRIGHT (c) 2025-2026 Asifah Analytics. All rights reserved.
 */
(function () {
    'use strict';
    var me = document.currentScript;
    var EP = me && me.getAttribute('data-endpoint');
    var CARD = (me && me.getAttribute('data-card-class')) || 'section-card';
    var TITLE = (me && me.getAttribute('data-title-class')) || 'section-title';
    var SKIP = ((me && me.getAttribute('data-skip')) || '').split(',');
    if (!EP || !/^https:\/\/asifah-[a-z-]+\.onrender\.com\/api\/rhetoric\/[a-z_]+$/.test(EP)) return;

    var CSS = [
        '.tx-note{font-family:"Times New Roman",Times,serif;font-size:0.9rem;line-height:1.6;color:var(--text-primary);margin:6px 0}',
        '.tx-pill{display:inline-block;font-size:10px;letter-spacing:1px;text-transform:uppercase;border:1px solid var(--card-border,#1e3a5f);',
        'border-radius:12px;padding:2px 9px;margin:0 6px 6px 0;color:var(--text-muted,#94a3b8)}',
        '.tx-pill.hot{color:#f97316;border-color:#f9731688}',
        '.tx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:8px 0}',
        '.tx-cell{border:1px solid var(--card-border,#1e3a5f);border-radius:8px;padding:8px 10px;font-size:0.82rem;line-height:1.5;color:var(--text-primary)}',
        '.tx-cell b{display:block;font-family:"Courier New",monospace;font-size:0.62rem;letter-spacing:1.5px;text-transform:uppercase;color:var(--cyber-cyan,#38bdf8);margin-bottom:3px}',
        '.tx-q{font-size:0.82rem;color:var(--text-secondary,#93c5fd);margin-top:4px}',
        '.tx-item{font-size:0.85rem;margin:4px 0}.tx-item a{color:var(--text-primary)}',
        '.tx-src{font-size:0.72rem;color:var(--text-muted,#94a3b8)}'
    ].join('');

    function esc(t) {
        return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function safeUrl(u) { u = String(u || ''); return /^https?:\/\//i.test(u) ? u : '#'; }
    function card(title, inner) {
        return '<section class="' + CARD + '"><div class="' + TITLE + '"><span>' + esc(title) + '</span></div>' + inner + '</section>';
    }

    function render(d) {
        var host = document.getElementById('trackerExtras');
        if (!host || !d) return;
        var out = '';

        var g = d.l5_gate, disc = d.discipline || {};
        if (g && SKIP.indexOf('level') < 0) {
            var held = Object.keys(disc).filter(function (k) { return disc[k] && disc[k].held_by_two_outlet_rule; });
            var h = '<div class="tx-note">' + esc(g.reason || '') + '</div>';
            if (held.length) {
                h += '<div class="tx-note"><strong>Held by the two-outlet rule this scan:</strong> ' + held.map(function (k) {
                    var v = disc[k];
                    return '<span class="tx-pill hot">' + esc(k.replace(/_/g, ' ')) + ' L' + esc(v.raw_max) + ' → L' + esc(v.level) + '</span>';
                }).join('') + '<br><span class="tx-src">A single outlet reported something at a higher rung; it counts once a second outlet confirms it.</span></div>';
            }
            var er = d.evidence_rules;
            if (er && er.note) {
                h += '<div class="tx-src">' + esc(er.note) + (er.historical_held ? ' This scan: ' + esc(er.historical_held)
                   + ' trigger(s) set aside because the story named a past year.' : '') + '</div>';
            }
            if (d.recency && d.recency.dropped_stale != null) {
                h += '<div class="tx-src">Recency gate: ' + esc(d.recency.kept) + ' kept, ' + esc(d.recency.dropped_stale)
                   + ' older stories dropped before scoring.</div>';
            }
            out += card('How this level was set', h);
        }

        var rl = d.ripples_lit || [];
        var LBL = d.ripple_labels || {};
        if (d.ripple_map && SKIP.indexOf('ripples') < 0) {
            var r = '';
            if (!rl.length) r = '<div class="tx-note">No actor is above its usual level this scan, so no ripple chain is lit. '
                             + 'The chains are dated reference notes (as of ' + esc(d.ripples_as_of || '') + ') and never set a level.</div>';
            rl.forEach(function (x) {
                r += '<div class="tx-note"><strong>' + esc(x.name || x.actor) + '</strong></div><div class="tx-grid">'
                   + [['country', LBL.country || 'The country'], ['region', LBL.region || 'The region'],
                      ['continent', LBL.continent || 'The continent'], ['globe', LBL.globe || 'The world']]
                       .map(function (s) { return x[s[0]] ? '<div class="tx-cell"><b>' + s[1] + '</b>' + esc(x[s[0]]) + '</div>' : ''; }).join('')
                   + '</div>' + ((x.questions || []).length ? '<div class="tx-q"><strong>Questions to ask next:</strong> '
                   + x.questions.map(esc).join(' · ') + '</div>' : '');
            });
            out += card('Ripple chains', r);
        }

        var vo = d.voice_of_lane;
        if (vo && SKIP.indexOf('voice') < 0) {
            var items = vo.items || [];
            var v = items.length ? items.map(function (x) {
                return '<div class="tx-item"><a href="' + esc(safeUrl(x.url)) + '" target="_blank" rel="noopener">' + esc(x.title)
                     + '</a> <span class="tx-src">(' + esc(x.source) + ' · ' + esc(x.voice_label || x.voice || '') + ')</span></div>';
            }).join('') : '<div class="tx-note">No items this window. Silence is a reading, too — watched, not calm.</div>';
            v += '<div class="tx-src" style="margin-top:6px;">' + esc(vo.note || '') + '</div>';
            out += card(vo.label || 'Voice of', v);
        }

        if (!out) return;
        var st = document.createElement('style');
        st.textContent = CSS;
        document.head.appendChild(st);
        host.innerHTML = out;
    }

    function go() {
        try {
            fetch(EP, {cache: 'no-store'})
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(render)
                .catch(function () { /* absence-honest */ });
        } catch (e) { /* never break the page */ }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
})();
