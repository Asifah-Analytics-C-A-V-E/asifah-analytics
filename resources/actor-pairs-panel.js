/* Asifah Analytics -- ACTOR PAIRS PANEL  v1.0.1  (Dec 27 2026: the regional panel opens short, see actor-matrix-fold.js)
 *
 * The Europe actor-matrix block, made shareable. One small script, set up by
 * attributes on its own <script> tag:
 *
 *   <script src="resources/actor-pairs-panel.js"
 *           data-endpoint="https://asifah-wha-backend.onrender.com/api/wha/actor-matrix"
 *           data-title="WHA Actor Matrix — is Washington pressing one front or several?"></script>
 *
 * It reads the backend's actor matrix (a reader over the trackers that already
 * run -- no scan is started from here) and shows:
 *   * a regional panel above the country cards (the So What lines, the fronts
 *     strip and every pair, grouped by kind), and
 *   * "Actor pairs touching this country" on every card a pair touches:
 *       closed card: the three highest pairs + "+N more"
 *       open card:   every pair, right under the Stability / Rhetoric links
 *
 * Gaps (unread / stale / not sensed / under-read) show as gaps, never as L0.
 * Every piece of text from the API is escaped before it reaches the page.
 * Display only; one fetch on load.
 */
(function () {
  'use strict';

  var me = document.currentScript;
  var cfg = window.ASIFAH_ACTOR_PAIRS || {};
  function attr(n) { return me ? me.getAttribute(n) : null; }
  var API = cfg.endpoint || attr('data-endpoint');
  if (!API) return;
  var TITLE = cfg.title || attr('data-title') || 'Actor Matrix — who is pressing whom';
  var CARD_TOP = parseInt(cfg.cardTop || attr('data-card-top') || '3', 10) || 3;

  var FALLBACK = {0: ['Monitoring', '#64748b'], 1: ['Rhetoric', '#3b82f6'], 2: ['Warning', '#ca8a04'],
                  3: ['Confrontation', '#f97316'], 4: ['Coercion', '#ef4444'], 5: ['Active Conflict', '#b91c1c'],
                  6: ['Red Line Breached', '#7f1d1d']};
  function rung(n) {
    try { if (window.AsifahLadder) { var r = window.AsifahLadder.get(n); if (r) return [r.label, r.color]; } } catch (e) {}
    return FALLBACK[n] || ['L' + n, '#64748b'];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    });
  }
  function lvl(c) { var n = parseInt(c && c.level, 10); return isNaN(n) ? 0 : Math.max(0, Math.min(6, n)); }
  function isRead(c) { return c && c.state === 'read'; }
  function kindCls(k) { return String(k || '').replace(/[^a-z_]/gi, ''); }

  var KICON = {pressure: '⚔️', space: '🌊', patron: '🤝', dyad: '⇄', response: '🛡️'};
  var KDEFAULT = {pressure: 'Who is pressing whom', patron: 'Who is backing whom', dyad: 'Rivalries (both directions)'};

  var css = '.amx-panel{background:var(--card-bg,#fff);border:2px solid rgba(167,139,250,.45);border-left:5px solid #a78bfa;border-radius:12px;padding:18px 20px;margin:0 0 4px;min-width:0}' +
    '[data-theme="dark"] .amx-panel{background:#1e293b}' +
    '.amx-title{font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#7c3aed}[data-theme="dark"] .amx-title{color:#a78bfa}' +
    '.amx-q{font-size:12.5px;font-style:italic;opacity:.75;margin:2px 0 10px}' +
    '.amx-lines{margin:6px 0 12px 18px;padding:0}.amx-lines li{font-size:13px;line-height:1.55;margin-bottom:4px}' +
    '.amx-fronts{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}' +
    '.amx-front{font-size:11px;font-weight:700;padding:4px 9px;border-radius:14px;border:1.5px solid;white-space:nowrap}' +
    '.amx-front.gap{border-style:dashed;opacity:.6}' +
    '.amx-kind{font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;opacity:.75;margin:12px 0 6px}' +
    '.amx-kind.patron{color:#b45309;opacity:1}[data-theme="dark"] .amx-kind.patron{color:#fbbf24}' +
    '.amx-kind.space{color:#0369a1;opacity:1}[data-theme="dark"] .amx-kind.space{color:#38bdf8}' +
    '.amx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:8px}' +
    '.amx-row{display:flex;align-items:center;gap:8px;border:1px solid rgba(148,163,184,.35);border-radius:8px;padding:8px 10px;min-width:0}' +
    '.amx-row.patron{border-color:rgba(245,158,11,.5)}.amx-row.space{border-color:rgba(3,105,161,.45)}' +
    '.amx-pair{flex:1;min-width:0;font-size:12.5px;line-height:1.35}' +
    '.amx-src{display:block;font-size:10.5px;opacity:.65;font-family:"Courier New",monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.amx-chip{flex:none;font-size:10.5px;font-weight:800;color:#fff;padding:3px 8px;border-radius:5px;white-space:nowrap}' +
    '.amx-gap{opacity:.55}.amx-gap .amx-chip{background:#94a3b8 !important}' +
    '.amx-thin{font-size:10px;font-weight:700;color:#b45309;margin-left:4px}[data-theme="dark"] .amx-thin{color:#fbbf24}' +
    '.amx-meta{font-size:10.5px;opacity:.6;font-style:italic;margin-top:10px}' +
    '.amx-card{margin:4px 0 18px;padding:12px 14px;border:1px dashed rgba(167,139,250,.55);border-radius:10px}' +
    '.amx-card .amx-title{font-size:11px}';
  if (!document.getElementById('amxPanelCss')) {
    var st = document.createElement('style'); st.id = 'amxPanelCss'; st.textContent = css; document.head.appendChild(st);
  }

  function kinds(d) {
    var k = (d && d.kinds && typeof d.kinds === 'object') ? d.kinds : KDEFAULT;
    return Object.keys(k).map(function (id) { return {id: id, label: (KICON[id] ? KICON[id] + ' ' : '') + k[id]}; });
  }
  function srcText(c) {
    var s = c.source || {};
    if (c.state === 'read') return 'read from ' + String(s.tracker || '').replace(/_/g, ' ') + ' tracker · ' + (s.detail || '') + (s.degraded_scan ? ' · degraded scan' : '');
    if (c.state === 'under_read') return 'sources degraded this cycle and nothing sensed -- blind, not calm';
    if (c.state === 'not_sensed') return 'tracker read; this field absent';
    if (c.state === 'stale') return 'last read older than 48h';
    return 'tracker not read this cycle';
  }
  function rowHtml(c) {
    var gap = !isRead(c), n = lvl(c), r = gap ? [c.word || 'Unread', '#94a3b8'] : rung(n), src = srcText(c);
    var dl = parseInt(c.delta, 10), delta = (dl && !isNaN(dl)) ? (dl > 0 ? ' ▲' : ' ▼') : '';
    return '<div class="amx-row ' + kindCls(c.kind) + (gap ? ' amx-gap' : '') + '"' + (c.note ? ' title="' + esc(c.note) + '"' : '') + '>' +
      '<div class="amx-pair">' + esc(c.actor_flag) + ' ' + esc(c.actor) + ' → ' + esc(c.target_flag) + ' ' + esc(c.target) +
      (isRead(c) && c.under_read ? '<span class="amx-thin">thin read</span>' : '') +
      '<span class="amx-src" title="' + esc(src) + '">' + esc(src) + '</span></div>' +
      '<span class="amx-chip" style="background:' + r[1] + ';">' + (gap ? esc(c.word || 'Unread') : 'L' + n + ' ' + esc(r[0])) + delta + '</span></div>';
  }
  function order(a, b) { return (isRead(b) - isRead(a)) || (lvl(b) - lvl(a)); }
  function grouped(pairs, d) {
    return kinds(d).map(function (k) {
      var ps = pairs.filter(function (c) { return c.kind === k.id; }).sort(order);
      return ps.length ? '<div class="amx-kind ' + kindCls(k.id) + '">' + esc(k.label) + '</div><div class="amx-grid">' + ps.map(rowHtml).join('') + '</div>' : '';
    }).join('');
  }
  function fronts(d) {
    var labels = d.front_labels;
    if (!labels || typeof labels !== 'object') return '';
    var byId = {}; (d.pairs || []).forEach(function (c) { byId[c.id] = c; });
    var html = Object.keys(labels).map(function (id) {
      var c = byId[id]; if (!c) return '';
      if (!isRead(c)) return '<span class="amx-front gap" style="border-color:#94a3b8">' + esc(labels[id]) + ' · ' + esc(c.word) + '</span>';
      var r = rung(lvl(c));
      return '<span class="amx-front" style="border-color:' + r[1] + ';color:' + r[1] + '">' + esc(labels[id]) + ' · L' + lvl(c) + '</span>';
    }).join('');
    return html ? '<div class="amx-kind">The fronts</div><div class="amx-fronts">' + html + '</div>' : '';
  }
  function linesHtml(ls, n) {
    ls = (Array.isArray(ls) ? ls : []).slice(0, n);
    return ls.length ? '<ul class="amx-lines">' + ls.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '';
  }
  function meta(d) {
    var deg = Array.isArray(d.trackers_degraded) ? d.trackers_degraded : [];
    var tr = Array.isArray(d.trackers_read) ? d.trackers_read : [];
    var gaps = ((d.coverage || {}).gaps);
    return '<div class="amx-meta">Built ' + (d.built_at ? esc(new Date(d.built_at).toLocaleString()) : '--') +
      ' · read from the ' + esc(tr.join(', ').replace(/_/g, ' ') || '--') + ' trackers' +
      (deg.length ? ' · degraded sources this cycle: ' + esc(deg.join(', ')) : '') +
      (Array.isArray(gaps) && gaps.length ? ' · ' + esc(gaps.join(' ')) : '') + ' · gaps are gaps, not L0.</div>';
  }
  function forCard(d, id) { return (d.pairs || []).filter(function (c) { return Array.isArray(c.keys) && c.keys.indexOf(id) >= 0; }); }

  function panel(ps, limit, d) {
    var read = ps.filter(isRead).sort(function (a, b) { return lvl(b) - lvl(a); });
    var top = read[0];
    var shown = ps;
    if (limit && ps.length > limit) shown = ps.slice().sort(order).slice(0, limit);
    var box = document.createElement('div'); box.className = 'amx-card';
    box.innerHTML = '<div class="amx-title">🧭 Actor pairs touching this country</div>' +
      '<div class="amx-q">' + (top ? 'Highest: ' + esc(top.actor) + ' → ' + esc(top.target) + ' · L' + lvl(top) + ' ' + esc(rung(lvl(top))[0]) : 'No pair read this cycle') + '</div>' +
      grouped(shown, d) +
      (shown.length < ps.length ? '<div class="amx-meta">+' + (ps.length - shown.length) + ' more when you expand the card</div>' : '');
    box.addEventListener('click', function (e) { e.stopPropagation(); });
    return box;
  }

  // Where the open card's list goes: under the pill row (Africa/Asia/Europe/ME),
  // or under the big Stability / Rhetoric buttons (WHA), else under the title.
  function expandedAnchor(exp) {
    var row = exp.querySelector('.card-link-row:not(.clt-clone)');
    if (row) {
      var sub = exp.querySelector('.card-link-sub');
      return (sub && row.parentNode.contains(sub)) ? row.parentNode : row;
    }
    var btns = Array.prototype.filter.call(
      exp.querySelectorAll('a.stability-live, a.rhetoric-live, a.country-stability-btn, a.protest-analytics-btn'),
      function (a) { return a.parentNode === exp; });
    if (btns.length) return btns[btns.length - 1];
    return exp.querySelector('h3, h2');
  }

  function cards(d) {
    Array.prototype.forEach.call(document.querySelectorAll('.target-card[id$="-card"]'), function (card) {
      var id = card.id.replace(/-card$/, ''); var ps = forCard(d, id);
      Array.prototype.forEach.call(card.querySelectorAll('.amx-card'), function (o) { o.remove(); });
      if (!ps.length) return;
      var col = card.querySelector('.card-collapsed-view');
      if (col) {
        var ca = col.querySelector('.clt-clone') || col.querySelector('.collapsed-header');
        var cb = panel(ps, CARD_TOP, d);
        if (ca) ca.insertAdjacentElement('afterend', cb); else col.insertBefore(cb, col.firstChild);
      }
      var exp = card.querySelector('.card-expanded-view') || card;
      var ea = expandedAnchor(exp);
      var eb = panel(ps, 0, d);
      if (ea && ea.parentNode) ea.insertAdjacentElement('afterend', eb); else exp.appendChild(eb);
    });
  }

  function host() {
    var h = document.getElementById('actorMatrixPanel');
    if (h) return h;
    var grid = document.getElementById('targetsGrid') || document.querySelector('.targets-grid');
    var first = grid && grid.querySelector('.target-card');
    if (!grid || !first) return null;
    h = document.createElement('section');
    h.id = 'actorMatrixPanel'; h.className = 'amx-panel'; h.style.gridColumn = '1 / -1';
    h.setAttribute('aria-label', 'Actor matrix');
    grid.insertBefore(h, first);
    return h;
  }

  function load() {
    var h = host();
    var head = '<div class="amx-title">🧭 ' + esc(TITLE) + '</div>';
    if (h) h.innerHTML = head + '<div class="amx-meta">Loading…</div>';
    fetch(API).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !Array.isArray(d.pairs) || !d.pairs.length) throw new Error('no pairs');
      var hd = d.headline;
      if (h) {
        h.innerHTML = head + (d.question ? '<div class="amx-q">' + esc(d.question) + '</div>' : '') +
          '<div class="amx-q">' + (hd ? 'Highest: ' + esc(hd.pair) + ' · L' + lvl(hd) + ' ' + esc(rung(lvl(hd))[0]) : 'No pair read this cycle') + '</div>' +
          linesHtml(d.lines, 6) + fronts(d) + grouped(d.pairs, d) + meta(d);
        if (window.AsifahMatrixFold) window.AsifahMatrixFold(h, d.pairs, rowHtml);
      }
      setTimeout(function () { cards(d); }, 0);
    }).catch(function () {
      if (h) h.innerHTML = head + '<div class="amx-meta">Could not reach the matrix just now -- unread, not quiet.</div>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
