/* ============================================================================
 * SCORE TREND TAG (Dec 26 2026)
 * One source for the small tag beside a rhetoric level. It replaces
 * "falling vs 13-scan average", which a reader could take as the level falling.
 *
 * What it measures: each scan has a 0-100 score, built from the strength of the
 * actors' signals. The tag compares this scan's score with the average of the
 * scans before it. The level comes from separate rules, so the two can move in
 * different directions. For that reason the tag has one neutral color.
 *
 * Input:  data.delta from a Middle East tracker
 *         { direction: 'rising'|'falling'|'stable'|'insufficient_data', vs_period }
 * Load this file WITHOUT defer, before the page's own script.
 * ========================================================================== */
(function () {
    'use strict';

    var WORDS = { rising: 'above', falling: 'below', stable: 'near' };
    var TITLE = 'Signal strength adds up the warning signals in one scan. It is not the level. The level has its own rules.';

    function text(delta) {
        if (!delta || !WORDS[delta.direction]) return '';
        return 'Signal strength: ' + WORDS[delta.direction] + ' the ' + (delta.vs_period || 'recent average');
    }

    /* Returns a <span>, or null when there is nothing to show. */
    function tag(delta, id) {
        var t = text(delta);
        if (!t) return null;
        var el = document.createElement('span');
        if (id) el.id = id;
        el.className = 'score-trend';
        el.title = TITLE;
        el.textContent = t;
        return el;
    }

    var css = document.createElement('style');
    css.textContent =
        '.score-trend{display:inline-block;max-width:100%;padding:3px 10px;border-radius:12px;' +
        'font-size:12px;font-weight:600;line-height:1.4;letter-spacing:normal;text-transform:none;' +
        'vertical-align:middle;margin-left:10px;color:#cbd5e1;' +
        'background:rgba(107,114,128,0.15);border:1px solid rgba(107,114,128,0.4);}' +
        '[data-theme="light"] .score-trend{color:#334155;}' +
        '.tracker-middle .score-trend{margin-left:0;font-size:11px;}' +
        '@media (max-width:600px){.score-trend{margin-left:0;}}';
    document.head.appendChild(css);

    window.asifahScoreTrend = {
        text: text,
        tag: tag,
        html: function (delta) { var el = tag(delta); return el ? el.outerHTML : ''; }
    };
})();
