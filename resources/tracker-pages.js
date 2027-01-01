/* Asifah Analytics -- TRACKER PAGES  v1.1.0  (Jan 1 2027)
 * The shared words for Commodities, Military and Market Watch. Colors are in tracker-pages.css.
 *
 * One scale for how loud the reporting is: Quiet, Raised, Heavy, Very heavy. The servers keep
 * their own names (normal, elevated, high, surge), and the tooltip shows the original name.
 * A strait keeps its own words, because Open or Disrupted describes the ships and not the news. */
(function () {
  'use strict';
  var WORD = ['Not read', 'Quiet', 'Raised', 'Heavy', 'Very heavy'];
  var STEP = { normal: 1, monitor: 1, quiet: 1, calm: 1, elevated: 2, uneasy: 2, high: 3, stressed: 3, surge: 4, critical: 4, acute: 4 };
  var STRAIT = { open: [1, 'Open'], monitored: [2, 'Watched'], contested: [3, 'Contested'], disrupted: [4, 'Disrupted'], active: [3, 'Active'] };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function key(v) { return String(v == null ? '' : v).toLowerCase().trim(); }
  function step(v) { v = key(v); return STRAIT[v] ? STRAIT[v][0] : (STEP[v] || 0); }
  function word(v) {
    v = key(v);
    if (STRAIT[v]) return STRAIT[v][1];
    if (STEP[v]) return WORD[STEP[v]];
    return v ? v.charAt(0).toUpperCase() + v.slice(1).replace(/_/g, ' ') : WORD[0];
  }
  function blocks(n) {
    var h = '<span class="tp-bl" aria-hidden="true">';
    for (var i = 1; i <= 4; i++) h += '<i' + (i <= n ? ' class="on"' : '') + '></i>';
    return h + '</span>';
  }
  // tag('surge') -> four blocks and "Very heavy". label replaces the word; note goes after it.
  function tag(v, label, note) {
    var n = step(v);
    return '<span class="tp-lv tp-s' + n + '" title="' + esc('Server level: ' + (key(v) || 'none')) + '">' + blocks(n) +
      '<span>' + esc(label || word(v)) + (note ? ' ' + esc(note) : '') + '</span></span>';
  }
  function color(n) { return n ? 'var(--tp-q' + n + ')' : 'var(--tp-empty)'; }
  function dir(x) { return x > 0 ? 'tp-up' : x < 0 ? 'tp-down' : ''; }
  // One move, drawn from a center line: right and blue is up, left and orange is down. max = the value at the edge.
  function move(x, max, text) {
    if (x == null || !isFinite(x)) return '<span class="tp-mv"><span class="tp-mv-n tp-none">no data</span></span>';
    var w = Math.max(x ? 1.5 : 0, Math.min(50, Math.abs(x) / (max || 1) * 50));
    return '<span class="tp-mv"><span class="tp-mv-b" aria-hidden="true"><i class="' + (x < 0 ? 'dn' : 'up') + '" style="width:' + w.toFixed(1) + '%"></i></span>' +
      '<span class="tp-mv-n ' + dir(x) + '">' + esc(text || ((x > 0 ? '+' : '') + Number(x).toFixed(1) + '%')) + '</span></span>';
  }
  // On a phone the deep sections start folded. Open the fold around a card before the page scrolls to it.
  function reveal(el) {
    var run = el.closest('.asf-pf-body:not(.asf-pf-open)'), box = el.closest('.asf-pf-closed[data-asf-pf="box"]'), h = run;
    while (h && !(h.getAttribute('data-asf-pf') === 'run')) h = h.previousElementSibling;
    if (h && h.classList.contains('asf-pf-closed')) h.click();
    if (box) { var head = box.querySelector('.asf-pf-head'); if (head) head.click(); }
  }
  // A canvas chart cannot read a CSS variable, so give it the value for the theme that is on now.
  function css(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }
  function keyHtml(prices) {
    return '<div class="tp-key"><b>How loud is the reporting?</b>' +
      ['normal', 'elevated', 'high', 'surge'].map(function (v) { return tag(v); }).join('') +
      (prices ? '<b>Price</b><span class="tp-dir tp-up">▲ up</span><span class="tp-dir tp-down">▼ down</span>' : '') + '</div>';
  }
  // The key goes once, above the first graphics, as soon as the plain-language read is on the page.
  function addKey() {
    var at = document.querySelector('#tvCard .tv-glance-k');
    if (!at || document.querySelector('.tp-key')) return !!at;
    at.insertAdjacentHTML('afterend', keyHtml(!document.getElementById('theatreContainer')));   // Military shows no prices
    return true;
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (addKey() || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { if (addKey()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 90000);
  });
  window.AsifahLook = { step: step, word: word, blocks: blocks, tag: tag, color: color, dir: dir, move: move, reveal: reveal, css: css, keyHtml: keyHtml };
})();
