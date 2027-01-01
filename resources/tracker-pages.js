/* Asifah Analytics -- TRACKER PAGES  v1.0.0  (Jan 1 2027)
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
  // A canvas chart cannot read a CSS variable, so give it the value for the theme that is on now.
  function css(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }
  function keyHtml(what) {
    return '<div class="tp-key"><b>' + esc(what || 'How loud is the reporting?') + '</b>' +
      ['normal', 'elevated', 'high', 'surge'].map(function (v) { return tag(v); }).join('') +
      '<b>Price</b><span class="tp-dir tp-up">▲ up</span><span class="tp-dir tp-down">▼ down</span></div>';
  }
  // The key goes once, above the first graphics, as soon as the plain-language read is on the page.
  function addKey() {
    var at = document.querySelector('#tvCard .tv-glance-k');
    if (!at || document.querySelector('.tp-key')) return !!at;
    at.insertAdjacentHTML('afterend', keyHtml());
    return true;
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (addKey() || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { if (addKey()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 90000);
  });
  window.AsifahLook = { step: step, word: word, blocks: blocks, tag: tag, color: color, dir: dir, css: css, keyHtml: keyHtml };
})();
