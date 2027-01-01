/* Asifah Analytics -- PAGE FOLDS  v1.0.0  (Jan 1 2027)
 *
 * Keeps a long country page short. Each deep section is a fold: its title and one line with its CURRENT answer
 * always show, and the detail opens with a tap, Enter or Space. Folds are the browser's own <details>, so they
 * work on phones and by keyboard, and "find in page" opens them.
 *
 * On a page:
 *   <script src="resources/page-folds.js"></script>                       (in the head, no defer: it carries the styles)
 *   <div data-fold-bar></div>                                             (the "Open all" button; optional)
 *   <details class="af-fold" id="foldWords">
 *     <summary><span class="af-icon">🤐</span><span class="af-head"><h2 class="af-title">The Words and the Silence</h2>
 *       <span class="af-line">one line that is true before any data loads</span></span></summary>
 *     <div class="af-body"> ...the detail... </div>
 *   </details>
 *
 * From the page's script, each time data arrives:
 *   AsifahFolds.set('foldWords', { line: 'Managua is silent on Washington.' });
 *   AsifahFolds.set('foldLevel', { line: 'Crossed: a US strike.', badge: 'CROSSED', tone: 'red', open: true });
 * THE RULE: what is lit or crossed is never only inside a closed fold. Name it in the line, give it a badge,
 * and pass open: true. The fold then opens by itself, once; a reader who closes it keeps it closed.
 */
(function () {
  'use strict';
  if (window.AsifahFolds) return;
  var css =
    '.af-fold{background:var(--bg-card);border:1px solid var(--border-color);border-left:4px solid var(--border-strong,#64748b);border-radius:10px;margin:0 0 10px;overflow-wrap:anywhere}' +
    '.af-fold>summary{display:flex;align-items:flex-start;gap:12px;padding:13px 16px;min-height:44px;box-sizing:border-box;cursor:pointer;list-style:none;border-radius:8px}' +
    '.af-fold>summary::-webkit-details-marker{display:none}' +
    '.af-fold>summary:hover{background:rgba(56,189,248,.07)}' +
    '.af-fold summary:focus-visible,.af-all:focus-visible{outline:3px solid var(--accent-cyan,#38bdf8);outline-offset:2px}' +
    '.af-icon{font-size:1.25rem;line-height:1.3;flex-shrink:0}' +
    '.af-head{flex:1;min-width:0;display:block}' +
    '.af-title{display:inline;margin:0;font-size:.95rem;font-weight:700;letter-spacing:.6px;line-height:1.4;color:var(--text-primary)}' +
    '.af-line{display:block;margin-top:3px;font-size:.86rem;line-height:1.5;color:var(--text-secondary)}' +
    '.af-badge{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:4px;font-size:.64rem;font-weight:800;letter-spacing:1px;vertical-align:2px;background:#f97316;color:#1a0f05}' +
    '.af-badge[hidden]{display:none}' +
    '.af-fold[data-tone="red"]{border-left-color:#dc2626}.af-fold[data-tone="red"] .af-badge{background:#dc2626;color:#fff}' +
    '.af-fold[data-tone="orange"]{border-left-color:#f97316}' +
    '.af-fold[data-tone="green"]{border-left-color:#16a34a}.af-fold[data-tone="green"] .af-badge{background:#15803d;color:#fff}' +
    '.af-fold[data-tone] .af-line{color:var(--text-primary);font-weight:700}' +
    '.af-fold>summary::after{content:"";flex-shrink:0;width:9px;height:9px;margin:7px 4px 0 0;border-right:2px solid var(--accent-cyan,#38bdf8);border-bottom:2px solid var(--accent-cyan,#38bdf8);transform:rotate(45deg);transition:transform .15s}' +
    '.af-fold[open]>summary::after{transform:translateY(4px) rotate(-135deg)}' +
    '.af-body{padding:14px 16px 16px;border-top:1px solid var(--border-color)}' +
    '.af-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:20px 0 10px}' +
    '.af-bar-text{font-size:.86rem;color:var(--text-secondary)}' +
    '.af-all{min-height:44px;padding:8px 16px;font:inherit;font-size:.82rem;font-weight:700;color:var(--accent-cyan,#38bdf8);background:transparent;border:1px solid var(--accent-cyan,#38bdf8);border-radius:8px;cursor:pointer}' +
    '[data-theme="light"] .af-all{color:#0369a1;border-color:#0369a1}' +
    '[data-theme="light"] .af-fold>summary::after{border-color:#0369a1}' +
    '@media (prefers-reduced-motion:reduce){.af-fold>summary::after{transition:none}}' +
    '@media (max-width:600px){.af-fold>summary{padding:12px;gap:9px}.af-body{padding:12px}}';
  var st = document.createElement('style'); st.id = 'afFoldCss'; st.textContent = css;
  document.head.appendChild(st);

  var opened = {};
  function folds() { return Array.prototype.slice.call(document.querySelectorAll('details.af-fold')); }

  function set(id, o) {
    var f = document.getElementById(id); if (!f || !o) return;
    var line = f.querySelector('.af-line'), head = f.querySelector('.af-head'), badge = f.querySelector('.af-badge');
    if (line && o.line) line.textContent = o.line;
    if (o.badge && !badge && head) {
      badge = document.createElement('span'); badge.className = 'af-badge';
      head.insertBefore(badge, line);
    }
    if (badge) { badge.hidden = !o.badge; badge.textContent = o.badge || ''; }
    if (o.badge) f.setAttribute('data-tone', o.tone || 'orange'); else f.removeAttribute('data-tone');
    if (o.open && !opened[id]) { opened[id] = true; f.open = true; }
    if (!o.open) opened[id] = false;
  }

  function label(b) {
    var all = folds().every(function (f) { return f.open; });
    b.textContent = all ? 'Close all' : 'Open all';
    b.setAttribute('data-all', all ? '1' : '');
  }
  function bar() {
    var host = document.querySelector('[data-fold-bar]'); if (!host || !folds().length) return;
    host.className = 'af-bar';
    host.innerHTML = '<span class="af-bar-text">Each line below gives the current answer. Tap it for the detail and the sources.</span>';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'af-all';
    b.addEventListener('click', function () {
      var open = !b.getAttribute('data-all');
      folds().forEach(function (f) { f.open = open; }); label(b);
    });
    folds().forEach(function (f) { f.addEventListener('toggle', function () { label(b); }); });
    host.appendChild(b); label(b);
  }
  // A link to a place inside a closed fold opens that fold.
  function toHash() {
    var t = null; try { t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* bad address */ }
    for (var p = t; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    if (t) t.scrollIntoView();
  }
  function start() { bar(); if (location.hash) toHash(); }
  // Paper has no tap: print everything, then put the page back.
  var shut = [];
  window.addEventListener('beforeprint', function () { shut = folds().filter(function (f) { return !f.open; }); shut.forEach(function (f) { f.open = true; }); });
  window.addEventListener('afterprint', function () { shut.forEach(function (f) { f.open = false; }); shut = []; });
  window.addEventListener('hashchange', toHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.AsifahFolds = { set: set };
})();
